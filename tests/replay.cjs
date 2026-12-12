// Run with Playwright and Chromium installed. CHROMIUM_PATH may select a local executable.
const assert = require('node:assert/strict')
const path = require('node:path')
const {chromium} = require('playwright')

const site = path.resolve(__dirname, '../site')
const base = 'https://knee.invalid/repository/'

async function check(browser, touch) {
  const page = await browser.newPage({
    viewport: touch ? {width: 360, height: 780} : {width: 1360, height: 930},
    hasTouch: touch
  })
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', message => {
    if (message.type() === 'error') errors.push(message.text())
  })
  await page.route('**/*', async route => {
    assert(route.request().url().startsWith(base))
    const relative = new URL(route.request().url()).pathname.slice('/repository/'.length)
    await route.fulfill({path: path.join(site, relative.endsWith('/') ? relative + 'index.html' : relative)})
  })
  if (touch) {
    await page.addInitScript(() => {
      const get = HTMLCanvasElement.prototype.getContext
      HTMLCanvasElement.prototype.getContext = function (kind, ...opts) {
        return kind === 'webgl2' ? null : get.call(this, kind, ...opts)
      }
    })
  }
  await page.goto(base + 'classroom/')
  await page.getByRole('link', {name: 'MRI walkthrough'}).click()
  await page.locator('#replayLoading').waitFor({state:'hidden'})
  assert.equal(await page.locator('#chapterList button').count(), 8)
  assert.equal(await page.locator('#chapterTitle').innerText(), 'Find the kneecap')
  assert(await page.evaluate(() => document.documentElement.scrollWidth === window.innerWidth))

  // Start just before the first transition. Only playing should advance the chapter.
  const timeline = page.locator('#replayTime')
  await timeline.fill('8')
  await page.getByRole('button', {name:'Play replay'}).click()
  await page.getByRole('heading', {name:'Patellar oedema and cartilage fissure'}).waitFor()
  await page.getByRole('button', {name:'Pause replay'}).click()
  assert.equal(await page.locator('#landmarks .landmark').count(), 1)

  await page.getByRole('button', {name:'Model section'}).click()
  await page.getByRole('button', {name:/Review from the front/}).click()
  assert.equal(await page.locator('#sectionView').getAttribute('data-plane'), 'Coronal')
  const section = page.locator('#replaySection')
  const firstCut = await section.evaluate(el => el.toDataURL())
  await page.locator('#sectionDepth').fill('36')
  assert.notEqual(await section.evaluate(el => el.toDataURL()), firstCut)
  await page.getByRole('button', {name:'Reset view'}).click()
  assert.equal(await section.evaluate(el => el.toDataURL()), firstCut)

  await page.getByRole('button', {name:'3D model'}).click()
  await page.getByRole('button', {name:/Why he called them kissing lesions/}).click()
  assert.equal(await timeline.inputValue(), '52')
  const model = page.locator('#replayModel')
  const straight = await model.screenshot()
  await page.locator('#replayBend').fill('50')
  assert.equal(await page.locator('#bendValue').innerText(), '50°')
  assert.notDeepEqual(await model.screenshot(), straight)
  await page.getByRole('button', {name:'Reset view'}).click()
  assert.equal(await page.locator('#bendValue').innerText(), '0°')
  assert.deepEqual(errors, [])
  await page.close()
}

async function main() {
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
  try {
    await check(browser, false)
    await check(browser, true)
  } finally {
    await browser.close()
  }
  console.log('MRI walkthrough passed in desktop WebGL and touch software mode.')
}
main().catch(error => { console.error(error); process.exitCode = 1 })
