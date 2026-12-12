// Site-wide checks: every page reachable from the home page loads under the GitHub Pages sub-path, every internal link
// and asset resolves, no console errors, no sideways scroll at phone widths, and load time and transfer size per page.
// Run from the repository root:
//   node .github/ci/build.mjs && node tests/site.cjs                 (the local build, _site, served under the sub-path)
//   SITE_URL=https://sovereignwebsite.github.io/AgileCell__Education__Knee-VR/ node tests/site.cjs   (the live site)
// Writes a JSON report to tests/out/site-report.json (git-ignored by tests/out/.gitignore). CHROMIUM_PATH is optional.
// Kept by cl-8.knee-vr.qa@dinis. External links are listed, not fetched.
const assert = require('node:assert/strict')
const path = require('node:path')
const fs = require('node:fs')
const {chromium} = require('playwright')

const live = process.env.SITE_URL
const base = live ? (live.endsWith('/') ? live : live + '/') : 'https://knee.invalid/AgileCell__Education__Knee-VR/'
const root = path.resolve(__dirname, '../_site')
const prefix = new URL(base).pathname
const phoneWidths = [320, 360, 390]

if (!live) assert(fs.existsSync(path.join(root, 'index.html')), 'no _site: run node .github/ci/build.mjs first')

function localFile(url) {
  let p = decodeURIComponent(url.pathname)
  if (!p.startsWith(prefix)) return null
  p = p.slice(prefix.length)
  let file = path.join(root, p)
  if (!file.startsWith(root)) return null
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html')
  return fs.existsSync(file) ? file : null
}

async function serve(context) {
  if (live) return
  await context.route('**/*', async route => {
    const url = new URL(route.request().url())
    if (url.host !== 'knee.invalid') return route.abort()
    const file = localFile(url)
    if (!file) return route.fulfill({status: 404, body: 'not found'})
    await route.fulfill({path: file})
  })
}

function inside(u) {
  return u.startsWith(base) || u === base.slice(0, -1)
}

function pageKey(u) {
  const x = new URL(u)
  x.hash = ''
  x.search = ''
  return x.href
}

async function main() {
  const browser = await chromium.launch(process.env.CHROMIUM_PATH ? {executablePath: process.env.CHROMIUM_PATH} : {})
  const context = await browser.newContext({viewport: {width: 1280, height: 800}})
  await serve(context)
  // Seed with the home page and every page in site/, so a page no other page links to is still checked (and reported).
  const all = []
  const walk = d => { for (const f of fs.readdirSync(d, {withFileTypes: true})) { const q = path.join(d, f.name); if (f.isDirectory()) walk(q); else if (f.name.endsWith('.html')) all.push(path.relative(path.resolve(__dirname, '../site'), q).split(path.sep).join('/').replace(/(^|\/)index\.html$/, '$1')) } }
  walk(path.resolve(__dirname, '../site'))
  const queue = [base, ...all.map(p => base + p)]
  const seen = new Set()
  const pages = []
  const links = new Map() // target -> Set of pages linking to it
  const external = new Map()
  while (queue.length) {
    const url = queue.shift()
    if (seen.has(url)) continue
    seen.add(url)
    const page = await context.newPage()
    const errors = []
    const failed = []
    let bytes = 0
    page.on('pageerror', e => errors.push('pageerror: ' + e.message))
    page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()) })
    page.on('requestfailed', r => failed.push(r.url() + ' ' + (r.failure() || {}).errorText))
    page.on('response', async r => {
      if (r.status() >= 400) failed.push(r.url() + ' ' + r.status())
      try { const h = await r.headerValue('content-length'); if (h) bytes += Number(h); else bytes += (await r.body()).length } catch {}
    })
    const t0 = Date.now()
    const res = await page.goto(url, {waitUntil: 'load', timeout: 60000}).catch(e => ({status: () => 0, err: e.message}))
    const loadMs = Date.now() - t0
    await page.waitForTimeout(1500)
    const status = res.status()
    const ctype = res.headers ? (res.headers()['content-type'] || '') : ''
    const entry = {url, status, loadMs, bytes, errors, failed, title: '', overflow: {}}
    if (status === 200 && ctype.includes('html')) {
      entry.title = await page.title()
      const found = await page.$$eval('a[href], link[href], script[src], img[src], source[src], video[src], iframe[src]', els =>
        els.map(e => e.href || e.src).filter(Boolean))
      for (const raw of found) {
        let u
        try { u = new URL(raw, url) } catch { continue }
        if (!/^https?:$/.test(u.protocol)) continue
        if (inside(u.href)) {
          const k = pageKey(u.href)
          if (!links.has(k)) links.set(k, new Set())
          links.get(k).add(url)
          if (/\/$|\.html$/.test(new URL(k).pathname) && !seen.has(k)) queue.push(k)
        } else if (u.host === new URL(base).host) {
          // same host, outside the sub-path: breaks on GitHub Pages
          if (!external.has('OUTSIDE-SUBPATH ' + u.href)) external.set('OUTSIDE-SUBPATH ' + u.href, new Set())
          external.get('OUTSIDE-SUBPATH ' + u.href).add(url)
        } else {
          if (!external.has(u.href)) external.set(u.href, new Set())
          external.get(u.href).add(url)
        }
      }
      for (const w of phoneWidths) {
        await page.setViewportSize({width: w, height: 800})
        await page.waitForTimeout(400)
        const o = await page.evaluate(() => {
          const d = document.documentElement
          const wide = [...document.querySelectorAll('body *')].filter(e => {
            const r = e.getBoundingClientRect()
            return r.width > 0 && r.right > d.clientWidth + 1 && getComputedStyle(e).position !== 'fixed'
          }).slice(0, 3).map(e => e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (e.className && typeof e.className === 'string' ? '.' + e.className.trim().split(/\s+/).join('.') : ''))
          return {scrollWidth: d.scrollWidth, clientWidth: d.clientWidth, wide}
        })
        if (o.scrollWidth > o.clientWidth) entry.overflow[w] = o
      }
    }
    pages.push(entry)
    await page.close()
  }
  // Every internal target that was not crawled as a page: fetch it and check the status.
  const req = context.request
  const broken = []
  for (const [target, from] of links) {
    if (seen.has(target)) {
      const p = pages.find(x => x.url === target)
      if (p && p.status !== 200) broken.push({target, status: p.status, from: [...from]})
      continue
    }
    let status
    if (live) status = (await req.get(target).catch(() => ({status: () => 0}))).status()
    else status = localFile(new URL(target)) ? 200 : 404
    if (status !== 200) broken.push({target, status, from: [...from]})
  }
  await browser.close()
  const report = {
    base, built: new Date().toISOString(),
    pages: pages.length,
    pageList: pages.map(p => ({url: p.url.slice(base.length) || '/', status: p.status, loadMs: p.loadMs, kB: Math.round(p.bytes / 1024), errors: p.errors, failed: p.failed, overflow: p.overflow})),
    broken,
    orphans: all.map(p => base + p).filter(u => u !== base && ![...(links.get(u) || [])].some(f => pageKey(f) !== u)).map(u => u.slice(base.length)),
    outsideSubpath: [...external].filter(([k]) => k.startsWith('OUTSIDE-SUBPATH')).map(([k, v]) => ({target: k.slice(16), from: [...v]})),
    external: [...external].filter(([k]) => !k.startsWith('OUTSIDE-SUBPATH')).map(([k, v]) => ({target: k, from: [...v].map(x => x.slice(base.length) || '/')}))
  }
  fs.mkdirSync(path.join(__dirname, 'out'), {recursive: true})
  fs.writeFileSync(path.join(__dirname, 'out/site-report.json'), JSON.stringify(report, null, 1) + '\n')
  for (const p of report.pageList) {
    const flags = [p.status !== 200 && 'status ' + p.status, p.errors.length && p.errors.length + ' console errors', p.failed.length && p.failed.length + ' failed requests', Object.keys(p.overflow).length && 'sideways scroll at ' + Object.keys(p.overflow).join(',')].filter(Boolean)
    console.log(`${p.url.padEnd(40)} ${String(p.loadMs).padStart(6)} ms ${String(p.kB).padStart(6)} kB ${flags.join('; ')}`)
  }
  console.log(`${report.pages} pages; ${report.broken.length} broken internal links; ${report.outsideSubpath.length} links outside the sub-path; ${report.orphans.length} pages no other page links to (${report.orphans.join(', ')}); ${report.external.length} external links (not fetched)`)
  const bad = report.pageList.filter(p => p.status !== 200 || p.errors.length || p.failed.length || Object.keys(p.overflow).length)
  if (bad.length || report.broken.length || report.outsideSubpath.length) { console.log('FAIL: see tests/out/site-report.json'); process.exitCode = 1 }
  else console.log('Site checks passed.')
}
main().catch(e => { console.error(e); process.exit(1) })
