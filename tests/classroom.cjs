// Run with node tests/classroom.cjs in a checkout with Playwright and Chromium.
// CHROMIUM_PATH optionally selects an existing Chromium executable.
const assert = require('node:assert/strict')
const path = require('node:path')
const {chromium} = require('playwright')

const site = path.resolve(__dirname, '../site')
const origin = 'https://classroom.invalid'
const layerNames = ['bones', 'cartilage', 'menisci', 'ligaments', 'tendons']

async function openClassroom(browser, touch) {
  const page = await browser.newPage({
    viewport: touch ? {width: 390, height: 844} : {width: 1120, height: 760},
    hasTouch: touch,
    reducedMotion: 'reduce'
  })
  page.setDefaultTimeout(15000)
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', message => {
    if (message.type() === 'error') errors.push(message.text())
  })

  // Resolve real relative URLs under a repository prefix, as on GitHub Pages.
  const prefix = '/knee-vr/'
  await page.route('**/*', async route => {
    const url = new URL(route.request().url())
    if (url.origin !== origin || !url.pathname.startsWith(prefix)) {
      errors.push('Unexpected request for ' + url.href)
      await route.abort()
      return
    }
    const relativePath = decodeURIComponent(url.pathname.slice(prefix.length))
    const file = path.resolve(site, relativePath, relativePath.endsWith('/') ? 'index.html' : '')
    assert(file.startsWith(site + path.sep))
    try {
      await route.fulfill({path: file})
    } catch (error) {
      errors.push(error.message)
      await route.abort()
    }
  })
  await page.addInitScript(noWebGL => {
    Object.defineProperty(navigator, 'xr', {configurable: true, value: undefined})
    if (noWebGL) {
      const native = HTMLCanvasElement.prototype.getContext
      HTMLCanvasElement.prototype.getContext = function (kind, ...options) {
        if (kind === 'webgl2' || kind === 'webgl') return null
        return native.call(this, kind, ...options)
      }
    }
  }, touch)
  await page.goto(origin + prefix + 'classroom/')
  await page.locator('#roomCanvas').waitFor()
  await page.locator('#loading').waitFor({state: 'hidden'})
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
    'The classroom should fit the viewport without horizontal scrolling')
  return {page, errors}
}

async function waitForPaint(page) {
  await page.evaluate(() => new Promise(done => {
    requestAnimationFrame(() => requestAnimationFrame(() => done()))
  }))
}

// Sample the middle of the rendered scene, away from the controls. Quantising
// the comparison tolerates small differences in GPU drivers and antialiasing.
async function sceneSample(page) {
  await waitForPaint(page)
  const box = await page.locator('#roomCanvas').boundingBox()
  const region = {
    x: Math.round(box.x + box.width * 0.34),
    y: Math.round(box.y + box.height * 0.22),
    width: Math.round(box.width * 0.32),
    height: Math.round(box.height * 0.47)
  }
  const png = await page.screenshot({clip: region, caret: 'hide'})
  return page.evaluate(async encoded => {
    const image = new Image()
    image.src = 'data:image/png;base64,' + encoded
    await image.decode()
    const sample = document.createElement('canvas')
    sample.width = 48
    sample.height = 48
    const context = sample.getContext('2d')
    context.drawImage(image, 0, 0, sample.width, sample.height)
    return Array.from(context.getImageData(0, 0, sample.width, sample.height).data)
  }, png.toString('base64'))
}

function expectSceneChange(before, after, description) {
  let changed = 0
  for (let channel = 0; channel < before.length; channel += 4) {
    const difference = Math.max(...[0, 1, 2].map(offset =>
      Math.abs(before[channel + offset] - after[channel + offset])))
    if (difference > 18) changed++
  }
  assert(changed > before.length / 4 * 0.025, description)
}

// Isolate the canvas so red pins, labels and the explanation cannot satisfy a
// test intended for shading on the tissue itself.
async function redSurfacePixels(page) {
  await waitForPaint(page)
  const png = await page.locator('#roomCanvas').screenshot({
    style: '#roomCanvas ~ * { visibility: hidden !important; }'
  })
  return page.evaluate(async data => {
    const image = new Image()
    image.src = 'data:image/png;base64,' + data
    await image.decode()
    const canvas = document.createElement('canvas')
    canvas.width = image.width
    canvas.height = image.height
    const ctx = canvas.getContext('2d')
    ctx.drawImage(image, 0, 0)
    const rgba = ctx.getImageData(0, 0, canvas.width, canvas.height).data
    let count = 0
    for (let i = 0; i < rgba.length; i += 4) {
      if (rgba[i] > 135 && rgba[i] > rgba[i + 1] + 80 && rgba[i] > rgba[i + 2] + 80) count++
    }
    return count
  }, png.toString('base64'))
}

async function testFindings(page) {
  const toggle = page.getByRole('checkbox', {name: /MRI findings/i})
  const note = page.locator('#classFindingsNote')
  const markers = page.locator('#classFindingsMarkers')
  assert.equal(await toggle.isChecked(), false)
  assert(await note.isHidden())
  await toggle.check()
  assert(await note.isVisible())
  const explanation = await note.innerText()
  for (const area of [/kneecap/i, /groove/i, /thighbone/i]) assert.match(explanation, area)
  await waitForPaint(page)
  assert.equal(await markers.locator('g[data-finding]:visible').count(), 3)
  const anchor = id => markers.locator('[data-finding="' + id + '"] [data-anchor]')
    .evaluate(el => [el.cx.baseVal.value, el.cy.baseVal.value])
  const cap = await anchor('patella')
  await page.locator('#flexion').fill('45')
  await waitForPaint(page)
  assert.notDeepEqual(await anchor('patella'), cap, 'The kneecap marker should follow flexion')
  const condyle = await anchor('condyle')
  await page.locator('#roomCanvas').press('ArrowRight')
  await waitForPaint(page)
  assert.notDeepEqual(await anchor('condyle'), condyle, 'The thighbone marker should follow rotation')
  const play = page.locator('#play')
  await play.click()
  await toggle.uncheck()
  await toggle.check()
  assert.equal(await play.getAttribute('aria-pressed'), 'true', 'Toggling findings should preserve playback')
  await page.waitForFunction(() => document.querySelector('#flexion').valueAsNumber !== 45)
  await play.click()
  await page.locator('#flexion').fill('45')

  // Separate opposing surfaces and look across the joint to expose red tissue.
  await page.selectOption('#roomView', 'front')
  await page.locator('#exploded').click()
  // Keep the projection identical during the colour comparison. Opening the
  // explanation naturally reflows the classroom on smaller screens.
  const box = await page.locator('#roomCanvas').boundingBox()
  const fixedSize = await page.addStyleTag({content:
    '#roomCanvas, #roomFallback { width:' + box.width + 'px !important; height:' + box.height + 'px !important; }'
  })
  const shaded = await redSurfacePixels(page)
  await toggle.uncheck()
  assert(await note.isHidden())
  assert.equal(await markers.locator('g[data-finding]:visible').count(), 0)
  assert.equal(await page.inputValue('#flexion'), '45')
  assert.equal(await page.inputValue('#roomView'), 'front')
  assert.equal(await page.locator('#exploded').getAttribute('aria-pressed'), 'true')
  const unshaded = await redSurfacePixels(page)
  assert(shaded > unshaded + 12, 'The overlay should add red pixels to the actual knee')
  await toggle.check()
  assert.equal(await redSurfacePixels(page), shaded, 'Toggling should restore the same shaded pose')

  await page.locator('#layersButton').click()
  await page.locator('[data-layer="cartilage"]').uncheck()
  await waitForPaint(page)
  assert(await markers.locator('[data-finding="groove"]').isHidden())
  assert(await markers.locator('[data-finding="patella"]').isVisible())
  await page.locator('[data-layer="bones"]').uncheck()
  await page.locator('#closeLayers').click()
  await waitForPaint(page)
  assert.equal(await markers.locator('g[data-finding]:visible').count(), 0)
  const healthy = await redSurfacePixels(page)
  await toggle.uncheck()
  assert.equal(await redSurfacePixels(page), healthy, 'The remaining soft tissues should stay unmarked')
  await fixedSize.evaluate(style => style.remove())
}

async function testDesktop(page) {
  const click = selector => page.locator(selector).click()
  await click('#help')
  await page.locator('#helpDialog[open]').waitFor()
  await click('#closeHelp')
  assert(await page.locator('#helpDialog').isHidden())
  await click('#vr')
  await page.locator('#vrDialog[open]').waitFor()
  await click('#closeVR')
  assert(await page.locator('#vrDialog').isHidden())

  const canvas = page.locator('#roomCanvas')
  const bounds = await canvas.boundingBox()
  assert(await canvas.evaluate(element => !!element.getContext('webgl2')), 'Exercise the desktop WebGL renderer')
  const assembled = await sceneSample(page)
  const centreX = bounds.x + bounds.width / 2
  const centreY = bounds.y + bounds.height * 0.45
  await page.mouse.move(centreX, centreY)
  await page.mouse.down()
  await page.mouse.move(centreX + 84, centreY + 18, {steps: 4})
  await page.mouse.up()
  expectSceneChange(assembled, await sceneSample(page), 'Dragging must turn the specimen')
  await click('#resetView')
  await click('#exploded')
  assert.equal(await page.locator('#exploded').getAttribute('aria-pressed'), 'true')
  expectSceneChange(assembled, await sceneSample(page), 'Exploding the knee must separate visible structures')
  await click('#intact')
  assert.equal(await page.locator('#intact').getAttribute('aria-pressed'), 'true')

  for (const view of ['front', 'lateral', 'posterior', 'room']) {
    await page.selectOption('#roomView', view)
    assert.equal(await page.inputValue('#roomView'), view)
  }
  const roomView = await sceneSample(page)
  await canvas.press('Shift+ArrowLeft')
  assert.equal(await page.inputValue('#roomView'), 'custom')
  expectSceneChange(roomView, await sceneSample(page), 'Keyboard navigation must move the viewpoint around the room')
  await canvas.press('Home')
  assert.equal(await page.inputValue('#roomView'), 'room')
  const distant = await sceneSample(page)
  await click('#zoomIn')
  expectSceneChange(distant, await sceneSample(page), 'Zoom must change the rendered view')
  await click('#zoomOut')
  await click('#resetView')

  const slider = page.locator('#flexion')
  await slider.press('End')
  assert.equal(await slider.inputValue(), '90')
  assert.match(await page.innerText('#flexionValue'), /90/)
  expectSceneChange(assembled, await sceneSample(page), 'Full flexion must bend the visible knee')
  await slider.press('Home')
  await click('#play')
  await page.waitForFunction(() => document.querySelector('#flexion').valueAsNumber > 0)
  await click('#play')
  await slider.press('Home')

  await click('#layersButton')
  await page.locator('#layersPanel').waitFor()
  for (const layer of layerNames) {
    const checkbox = page.locator('[data-layer="' + layer + '"]')
    assert(await checkbox.isChecked())
    await checkbox.press('Space')
    assert.equal(await checkbox.isChecked(), false)
  }
  await click('#restoreLayers')
  assert.equal(await page.locator('[data-layer]:checked').count(), layerNames.length)
  await click('#closeLayers')
  await page.locator('#layersPanel').waitFor({state:'hidden'})

  // Verify clicking the actual model can identify a surface. Search the
  // specimen area instead of depending on a single reference screenshot.
  for (const y of [0.45, 0.36, 0.55, 0.29, 0.64]) {
    for (const x of [0.5, 0.56, 0.44, 0.6]) {
      await page.mouse.click(bounds.x + bounds.width*x, bounds.y + bounds.height*y)
      if (await page.locator('#partCard').isVisible()) break
    }
    if (await page.locator('#partCard').isVisible()) break
  }
  assert(await page.locator('#partCard').isVisible(), 'A click on the floating knee must inspect a structure')
  assert((await page.innerText('#partName')).trim().length > 0)
  await click('#closePart')
}

async function testTouch(page) {
  const tap = selector => page.locator(selector).tap()
  const assembled = await sceneSample(page)
  await tap('#exploded')
  expectSceneChange(assembled, await sceneSample(page),
    'The software viewer must render changes to the model on a touch device')
  await tap('#intact')
  const box = await page.locator('#roomCanvas').boundingBox()
  const x = box.x + box.width / 2
  const y = box.y + box.height * 0.43
  const input = await page.context().newCDPSession(page)
  // A two-finger gesture exercises the pointer events produced by Chromium.
  const pair = radius => [{x:x-radius, y, id:1}, {x:x+radius, y, id:2}]
  await input.send('Input.dispatchTouchEvent', {type:'touchStart', touchPoints:pair(30)})
  await input.send('Input.dispatchTouchEvent', {type:'touchMove', touchPoints:pair(52)})
  await input.send('Input.dispatchTouchEvent', {type:'touchEnd', touchPoints:[]})
  await input.detach()
  expectSceneChange(assembled, await sceneSample(page), 'Pinch must zoom the software-rendered classroom')
  await tap('#resetView')
  await tap('#layersButton')
  assert.equal(await page.locator('#partSelect option[value]:not([value=""])').count(), 17)
  await page.locator('#partSelect').selectOption('medial')
  assert.equal(await page.innerText('#partName'), 'Medial meniscus')
  if (await page.locator('#layersPanel').isVisible()) await tap('#closeLayers')
  await page.locator('#partCard').waitFor()
  await tap('#closePart')
  await page.locator('#partCard').waitFor({state:'hidden'})
}

async function main() {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || undefined,
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']
  })
  try {
    for (const touch of [false, true]) {
      const {page, errors} = await openClassroom(browser, touch)
      if (touch) await testTouch(page)
      else await testDesktop(page)
      await testFindings(page)
      assert.deepEqual(errors, [], 'The classroom should run without JS or resource errors')
      await page.context().close()
    }
  } finally {
    await browser.close()
  }
  console.log('Classroom browser checks passed for WebGL desktop and software-rendered touch.')
}
main().catch(error => { console.error(error); process.exitCode = 1 })
