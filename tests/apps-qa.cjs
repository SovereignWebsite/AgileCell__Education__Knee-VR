// QA checks of the four apps (explorer, classroom, MRI walkthrough, narrated lesson) that the cell's own tests do not cover:
// time until each app is ready on a fast and a slow network, keyboard focus on every control, the VR button with and
// without a WebXR device, the 2D fallback without WebGL 2, and fresh screenshots to compare with the articles' images.
// Run from the repository root (needs network access to the live site; local runs need _site from .github/ci/build.mjs):
//   SITE_URL=https://sovereignwebsite.github.io/AgileCell__Education__Knee-VR/ node tests/apps-qa.cjs
//   node tests/apps-qa.cjs            (the local _site under the same sub-path, no throttling)
// Writes tests/out/apps-report.json and tests/out/shots/*.png. CHROMIUM_PATH is optional. Kept by cl-8.knee-vr.qa@dinis.
const assert = require('node:assert/strict')
const path = require('node:path')
const fs = require('node:fs')
const {chromium} = require('playwright')

const live = process.env.SITE_URL
const base = live ? (live.endsWith('/') ? live : live + '/') : 'https://knee.invalid/AgileCell__Education__Knee-VR/'
const root = path.resolve(__dirname, '../_site')
const out = path.join(__dirname, 'out')
fs.mkdirSync(path.join(out, 'shots'), {recursive: true})

const apps = [
  {name: 'explore', path: 'explore/', ready: async p => { await p.locator('.tag:visible').first().waitFor({timeout: 90000}) }},
  {name: 'classroom', path: 'classroom/', ready: async p => { await p.locator('#loading').waitFor({state: 'hidden', timeout: 90000}) }},
  {name: 'replay', path: 'classroom/replay.html', ready: async p => { await p.locator('#replayLoading').waitFor({state: 'hidden', timeout: 90000}) }},
  {name: 'guide', path: 'classroom/guide.html', ready: async p => { await p.locator('#guideLoading').waitFor({state: 'hidden', timeout: 90000}) }}
]

// The narrated lesson: every cue's clip loads from narration/ under the sub-path and is no longer than its cue.
async function narration(page) {
  return page.evaluate(async () => {
    const {scenes} = await import('./guide-script.js')
    const two = i => String(i + 1).padStart(2, '0')
    const rows = []
    for (const [si, scene] of scenes.entries()) for (const [bi, beat] of scene.beats.entries()) {
      const file = 'narration/' + two(si) + '-' + two(bi) + '.mp3'
      const a = new Audio(file)
      const seconds = await new Promise(done => { a.onloadedmetadata = () => done(a.duration); a.onerror = () => done(null); setTimeout(() => done(null), 20000) })
      rows.push({file, cue: beat.seconds, clip: seconds === null ? null : Math.round(seconds * 10) / 10})
    }
    return rows
  })
}

async function serve(context) {
  if (live) return
  const prefix = new URL(base).pathname
  await context.route('**/*', async route => {
    const url = new URL(route.request().url())
    if (url.host !== 'knee.invalid') return route.abort()
    let p = decodeURIComponent(url.pathname)
    if (!p.startsWith(prefix)) return route.fulfill({status: 404, body: ''})
    let file = path.join(root, p.slice(prefix.length))
    if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html')
    if (!file.startsWith(root) || !fs.existsSync(file)) return route.fulfill({status: 404, body: ''})
    await route.fulfill({path: file})
  })
}

async function open(browser, app, opts = {}) {
  const context = await browser.newContext({
    viewport: opts.phone ? {width: 390, height: 844} : {width: 1280, height: 800},
    deviceScaleFactor: 1, hasTouch: !!opts.phone, isMobile: !!opts.phone, reducedMotion: 'reduce'
  })
  await serve(context)
  if (opts.noWebGL2) await context.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (kind, ...rest) { return kind === 'webgl2' ? null : get.call(this, kind, ...rest) }
  })
  if (opts.xr === true) await context.addInitScript(() => {
    const xr = new EventTarget()
    xr.isSessionSupported = async mode => mode === 'immersive-vr'
    window.__xrRequests = []
    xr.requestSession = async (mode, init) => { window.__xrRequests.push({mode, init: init ? Object.keys(init) : []}); throw new DOMException('fake device: no session in this test', 'NotSupportedError') }
    Object.defineProperty(navigator, 'xr', {value: xr, configurable: true})
  })
  if (opts.xr === false) await context.addInitScript(() => { Object.defineProperty(navigator, 'xr', {value: undefined, configurable: true}) })
  const page = await context.newPage()
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
  if (opts.slow) {
    const cdp = await context.newCDPSession(page)
    await cdp.send('Network.enable')
    // About a slow 4G link: 1.6 Mbit/s down, 150 ms latency.
    await cdp.send('Network.emulateNetworkConditions', {offline: false, latency: 150, downloadThroughput: 1.6e6 / 8, uploadThroughput: 0.75e6 / 8})
  }
  const t0 = Date.now()
  await page.goto(base + app.path, {waitUntil: 'domcontentloaded', timeout: 90000})
  const dcl = Date.now() - t0
  await app.ready(page)
  const ready = Date.now() - t0
  return {context, page, errors, dcl, ready}
}

// Tab through the page; for each focus stop record whether it has an accessible name and a visible focus style.
async function tabWalk(page, max = 60) {
  await page.evaluate(() => document.activeElement && document.activeElement.blur())
  const stops = []
  for (let i = 0; i < max; i++) {
    await page.keyboard.press('Tab')
    const s = await page.evaluate(() => {
      const e = document.activeElement
      if (!e || e === document.body) return null
      const cs = getComputedStyle(e)
      const outline = cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) > 0
      const ring = cs.boxShadow && cs.boxShadow !== 'none'
      const r = e.getBoundingClientRect()
      const name = (e.getAttribute('aria-label') || e.getAttribute('title') || e.innerText || e.value || (e.labels && e.labels[0] && e.labels[0].innerText) || (e.getAttribute('aria-labelledby') && document.getElementById(e.getAttribute('aria-labelledby'))?.innerText) || '').trim().slice(0, 50)
      return {tag: e.tagName.toLowerCase(), id: e.id, name, visibleFocus: outline || ring, onScreen: r.width > 0 && r.height > 0 && r.bottom > 0 && r.right > 0 && r.top < innerHeight && r.left < innerWidth}
    })
    if (!s) continue
    const key = s.tag + '#' + s.id + ':' + s.name
    if (stops.length && stops[0].key === key) break
    stops.push({key, ...s})
  }
  return stops
}

async function main() {
  const browser = await chromium.launch(process.env.CHROMIUM_PATH ? {executablePath: process.env.CHROMIUM_PATH} : {})
  const report = {base, run: new Date().toISOString(), apps: {}}
  for (const app of apps) {
    const r = report.apps[app.name] = {}
    // 1. Fast network, desktop: timing, screenshot, keyboard walk.
    let s = await open(browser, app)
    r.desktop = {domContentLoadedMs: s.dcl, readyMs: s.ready}
    await s.page.waitForTimeout(1500)
    await s.page.screenshot({path: path.join(out, 'shots', `${app.name}-desktop.png`)})
    const stops = await tabWalk(s.page)
    r.keyboard = {stops: stops.length, noName: stops.filter(x => !x.name).map(x => x.key), noVisibleFocus: stops.filter(x => !x.visibleFocus).map(x => x.key), offScreen: stops.filter(x => !x.onScreen).map(x => x.key)}
    r.desktop.errors = s.errors
    if (app.name === 'guide') {
      const rows = await narration(s.page)
      r.narration = {clips: rows.length, missing: rows.filter(x => x.clip === null).map(x => x.file), longerThanCue: rows.filter(x => x.clip !== null && x.clip > x.cue).map(x => `${x.file} ${x.clip}s > ${x.cue}s`)}
    }
    await s.context.close()
    // 2. Phone width with touch: timing, screenshot, sideways scroll.
    s = await open(browser, app, {phone: true})
    await s.page.waitForTimeout(1500)
    r.phone = {readyMs: s.ready, sideways: await s.page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth), errors: s.errors}
    await s.page.screenshot({path: path.join(out, 'shots', `${app.name}-phone.png`)})
    await s.context.close()
    // 3. No WebGL 2: the 2D fallback renders without errors.
    s = await open(browser, app, {noWebGL2: true})
    await s.page.waitForTimeout(2000)
    await s.page.screenshot({path: path.join(out, 'shots', `${app.name}-nowebgl2.png`)})
    r.noWebGL2 = {readyMs: s.ready, errors: s.errors}
    await s.context.close()
    // 4. VR button: no WebXR, and a fake device that supports immersive-vr.
    if (app.name === 'explore' || app.name === 'classroom') {
      const sel = app.name === 'explore' ? '#vr span' : '#vrLabel'
      s = await open(browser, app, {xr: false}); await s.page.waitForTimeout(800)
      const without = await s.page.innerText(sel); await s.context.close()
      s = await open(browser, app, {xr: true}); await s.page.waitForTimeout(800)
      const withDevice = await s.page.innerText(sel)
      // Select Enter VR: the app must ask for an immersive-vr session, and survive the device refusing it.
      await s.page.click(app.name === 'explore' ? '#vr' : '#vr')
      await s.page.waitForTimeout(1500)
      const requests = await s.page.evaluate(() => window.__xrRequests)
      const afterRefusal = await s.page.innerText(sel)
      const dialogOpen = await s.page.evaluate(() => [...document.querySelectorAll('dialog[open]')].map(d => d.id))
      r.xr = {withoutWebXR: without, withDevice, requests, afterRefusal, dialogOpen, errors: s.errors}
      await s.context.close()
      // Native: in a secure context does this Chromium expose navigator.xr, and does it report a device?
      s = await open(browser, app); await s.page.waitForTimeout(500)
      r.xr.native = await s.page.evaluate(async () => ({secure: isSecureContext, hasXR: 'xr' in navigator && !!navigator.xr, immersiveVR: navigator.xr ? await navigator.xr.isSessionSupported('immersive-vr').catch(e => 'error: ' + e.name) : null}))
      r.xr.nativeLabel = await s.page.innerText(sel)
      await s.context.close()
    }
    // 5. Slow network, cold cache, live only.
    if (live) {
      s = await open(browser, app, {slow: true})
      r.slow4g = {domContentLoadedMs: s.dcl, readyMs: s.ready}
      await s.context.close()
    }
  }
  await browser.close()
  fs.writeFileSync(path.join(out, 'apps-report.json'), JSON.stringify(report, null, 1) + '\n')
  console.log(JSON.stringify(report, null, 1))
}
main().catch(e => { console.error(e); process.exit(1) })
