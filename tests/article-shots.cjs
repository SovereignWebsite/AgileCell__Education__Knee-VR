// Remake the articles' screenshots (site/assets/tour/*.jpg and site/assets/shots/*.jpg) from today's site, and score
// each one against the image the articles show now, so a change to an app shows up as a changed score.
// Run from the repository root:  node tests/article-shots.cjs  [name ...]
// It serves site/ itself (not _site), so the images carry no build version bar, under a GitHub Pages-like sub-path.
// Writes tests/out/article-shots/<name>.jpg and tests/out/article-shots/report.json; it never writes to site/.
// To publish new images, the owner of site/ copies them across after looking at them. Score: mean difference per pixel
// on a 160x100 thumbnail, 0 (same) to 255. Above about 10 the layout has moved; a small new control can score under 3,
// so look at the images too (tests/out/article-shots/), not only the scores.
// CHROMIUM_PATH is optional. Kept by cl-8.knee-vr.qa@dinis.
const path = require('node:path')
const fs = require('node:fs')
const {chromium} = require('playwright')

const site = path.resolve(__dirname, '../site')
const out = path.join(__dirname, 'out', 'article-shots')
const base = 'https://knee.invalid/AgileCell__Education__Knee-VR/'
const desktop = {viewport: {width: 1280, height: 800}, deviceScaleFactor: 1}
const phone = {viewport: {width: 390, height: 664}, deviceScaleFactor: 3, hasTouch: true, isMobile: true}

const classroomReady = async p => { await p.locator('#loading').waitFor({state: 'hidden', timeout: 60000}) }
const exploreReady = async p => { await p.locator('.tag:visible').first().waitFor({timeout: 60000}) }
const replayReady = async p => { await p.locator('#replayLoading').waitFor({state: 'hidden', timeout: 60000}) }
const setRange = (p, sel, v) => p.locator(sel).evaluate((e, v) => { e.value = v; e.dispatchEvent(new Event('input', {bubbles: true})); e.dispatchEvent(new Event('change', {bubbles: true})) }, String(v))
const chapter = (p, i) => p.locator('#chapterList button').nth(i).click()
// A chapter click scrolls the page by itself; wait for that to settle, then set the scroll the article image shows.
const settle = p => p.waitForTimeout(1500)
const toWalkthrough = async p => { await settle(p); await p.locator('#showModel').evaluate(e => scrollBy({top: e.getBoundingClientRect().top - 28, behavior: 'instant'})) }
const toTop = async p => { await settle(p); await p.evaluate(() => scrollTo({top: 0, behavior: 'instant'})) }

// Each image: the file it remakes, the page, the device and the steps to reach the state shown in the articles.
const shots = [
  {name: 'class-room', file: 'tour/class-room.jpg', page: 'classroom/', device: desktop, ready: classroomReady},
  {name: 'class-exploded', file: 'tour/class-exploded.jpg', page: 'classroom/', device: desktop, ready: classroomReady, steps: p => p.click('#exploded')},
  {name: 'class-flexion', file: 'tour/class-flexion.jpg', page: 'classroom/', device: desktop, ready: classroomReady, steps: p => setRange(p, '#flexion', 70)},
  {name: 'class-help', file: 'tour/class-help.jpg', page: 'classroom/', device: desktop, ready: classroomReady, steps: p => p.click('#help')},
  {name: 'class-layers', file: 'tour/class-layers.jpg', page: 'classroom/', device: desktop, ready: classroomReady, steps: p => p.click('#layersButton')},
  {name: 'class-part', file: 'tour/class-part.jpg', page: 'classroom/', device: desktop, ready: classroomReady, steps: async p => {
    await p.click('#layersButton')
    const value = await p.locator('#partSelect option').evaluateAll(o => (o.find(x => /medial meniscus/i.test(x.textContent)) || {}).value)
    await p.selectOption('#partSelect', value)
    if (await p.locator('#layersPanel').isVisible()) await p.click('#closeLayers')
  }},
  {name: 'class-posterior', file: 'tour/class-posterior.jpg', page: 'classroom/', device: desktop, ready: classroomReady, steps: p => p.selectOption('#roomView', 'posterior')},
  {name: 'class-vr', file: 'tour/class-vr.jpg', page: 'classroom/', device: desktop, ready: classroomReady, steps: async p => { await p.selectOption('#roomView', 'posterior'); await p.waitForTimeout(1200); await p.click('#vr') }},
  {name: 'exp-explore', file: 'tour/exp-explore.jpg', page: 'explore/', device: desktop, ready: exploreReady},
  {name: 'exp-exploded', file: 'tour/exp-exploded.jpg', page: 'explore/', device: desktop, ready: exploreReady, steps: p => p.click('#spread')},
  {name: 'exp-tour', file: 'tour/exp-tour.jpg', page: 'explore/', device: desktop, ready: exploreReady, steps: p => p.click('[data-mode=tour]')},
  {name: 'exp-slice', file: 'tour/exp-slice.jpg', page: 'explore/', device: desktop, ready: exploreReady, steps: async p => { await p.click('[data-mode=slice]'); await p.selectOption('#plane', '1') }},
  {name: 'exp-slice2', file: 'tour/exp-slice2.jpg', page: 'explore/', device: desktop, ready: exploreReady, steps: async p => { await p.click('[data-mode=slice]'); await p.selectOption('#plane', '0') }},
  {name: 'mri-start', file: 'tour/mri-start.jpg', page: 'classroom/replay.html', device: desktop, ready: replayReady},
  {name: 'mri-ch2', file: 'tour/mri-ch2.jpg', page: 'classroom/replay.html', device: desktop, ready: replayReady, steps: async p => { await chapter(p, 1); await toTop(p) }},
  {name: 'mri-section', file: 'tour/mri-section.jpg', page: 'classroom/replay.html', device: desktop, ready: replayReady, steps: async p => { await chapter(p, 1); await p.click('#showSection'); await toTop(p) }},
  {name: 'mri-kissing', file: 'tour/mri-kissing.jpg', page: 'classroom/replay.html', device: desktop, ready: replayReady, steps: async p => { await chapter(p, 5); await toWalkthrough(p) }},
  {name: 'mri-coronal', file: 'tour/mri-coronal.jpg', page: 'classroom/replay.html', device: desktop, ready: replayReady, steps: async p => { await chapter(p, 7); await toWalkthrough(p) }},
  {name: 'phone-explore', file: 'tour/phone-explore.jpg', page: 'explore/', device: phone, ready: exploreReady},
  {name: 'phone-classroom', file: 'tour/phone-classroom.jpg', page: 'classroom/', device: phone, ready: classroomReady},
  {name: 'shot-classroom', file: 'shots/classroom.jpg', page: 'classroom/', device: desktop, ready: classroomReady},
  {name: 'shot-explore', file: 'shots/explore.jpg', page: 'explore/', device: desktop, ready: exploreReady},
  {name: 'shot-replay', file: 'shots/replay.jpg', page: 'classroom/replay.html', device: desktop, ready: replayReady, steps: async p => { await chapter(p, 4); await toTop(p) }}
]

async function score(browser, a, b) {
  const page = await browser.newPage()
  const result = await page.evaluate(async ([a, b]) => {
    const load = src => new Promise((done, fail) => { const i = new Image(); i.onload = () => done(i); i.onerror = fail; i.src = src })
    const [x, y] = await Promise.all([load(a), load(b)])
    const pixels = img => { const c = document.createElement('canvas'); c.width = 160; c.height = 100; const g = c.getContext('2d'); g.drawImage(img, 0, 0, 160, 100); return g.getImageData(0, 0, 160, 100).data }
    const p = pixels(x), q = pixels(y)
    let sum = 0
    for (let i = 0; i < p.length; i += 4) sum += (Math.abs(p[i] - q[i]) + Math.abs(p[i + 1] - q[i + 1]) + Math.abs(p[i + 2] - q[i + 2])) / 3
    return {score: Math.round(sum / (p.length / 4) * 10) / 10, sameSize: x.naturalWidth === y.naturalWidth && x.naturalHeight === y.naturalHeight, committed: [x.naturalWidth, x.naturalHeight], remade: [y.naturalWidth, y.naturalHeight]}
  }, [a, b])
  await page.close()
  return result
}

async function main() {
  const only = process.argv.slice(2)
  fs.mkdirSync(out, {recursive: true})
  const browser = await chromium.launch(process.env.CHROMIUM_PATH ? {executablePath: process.env.CHROMIUM_PATH} : {})
  const report = []
  for (const shot of shots.filter(s => !only.length || only.includes(s.name))) {
    const context = await browser.newContext({...shot.device, reducedMotion: 'reduce'})
    await context.route('**/*', async route => {
      const url = new URL(route.request().url())
      if (url.host !== 'knee.invalid' || !url.pathname.startsWith(new URL(base).pathname)) return route.abort()
      let file = path.join(site, decodeURIComponent(url.pathname.slice(new URL(base).pathname.length)))
      if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html')
      if (!file.startsWith(site) || !fs.existsSync(file)) return route.fulfill({status: 404, body: ''})
      await route.fulfill({path: file})
    })
    const page = await context.newPage()
    const errors = []
    page.on('pageerror', e => errors.push(e.message))
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
    let failed = null
    try {
      await page.goto(base + shot.page, {waitUntil: 'load'})
      await shot.ready(page)
      await page.waitForTimeout(800)
      if (shot.steps) await shot.steps(page)
      await page.waitForTimeout(1500)
      await page.screenshot({path: path.join(out, shot.name + '.jpg'), type: 'jpeg', quality: 86})
    } catch (e) { failed = e.message.split('\n')[0] }
    await context.close()
    const row = {name: shot.name, file: 'site/assets/' + shot.file, errors, failed}
    if (!failed) {
      const committed = 'data:image/jpeg;base64,' + fs.readFileSync(path.join(site, 'assets', shot.file)).toString('base64')
      const remade = 'data:image/jpeg;base64,' + fs.readFileSync(path.join(out, shot.name + '.jpg')).toString('base64')
      Object.assign(row, await score(browser, committed, remade))
    }
    report.push(row)
    console.log(`${shot.name.padEnd(18)} ${failed ? 'FAILED: ' + failed : 'score ' + String(row.score).padStart(5) + (row.sameSize ? '' : ' (size differs ' + row.committed + ' vs ' + row.remade + ')')}${errors.length ? '; ' + errors.length + ' console errors' : ''}`)
  }
  await browser.close()
  fs.writeFileSync(path.join(out, 'report.json'), JSON.stringify(report, null, 1) + '\n')
  if (report.some(r => r.failed || r.errors.length)) process.exitCode = 1
}
main().catch(e => { console.error(e); process.exit(1) })
