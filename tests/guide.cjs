// Interaction tests run against the checked-in website with Chromium and Playwright.
// Set CHROMIUM_PATH to select an existing browser executable.
const assert = require('node:assert/strict')
const fs = require('node:fs/promises')
const path = require('node:path')
const {chromium} = require('playwright')

const site = path.resolve(process.env.KNEE_GUIDE_SITE || path.join(__dirname, '../site'))
const origin = 'https://classroom.invalid'
const prefix = '/repository/'

function installSpeech(available) {
  if (!available) {
    Object.defineProperty(window, 'speechSynthesis', {configurable:true, value:undefined})
    Object.defineProperty(window, 'SpeechSynthesisUtterance', {configurable:true, value:undefined})
    return
  }

  class Utterance extends EventTarget {
    constructor(text = '') { super(); this.text = text }
    fire(type, extra = {}) {
      const event = Object.assign(new Event(type), {utterance:this}, extra)
      this['on' + type]?.(event)
      this.dispatchEvent(event)
    }
  }

  const history = []
  const voices = [{voiceURI:'QA English', name:'QA English', lang:'en-GB', localService:true, default:true}]
  const synth = Object.assign(new EventTarget(), {
    speaking:false, paused:false, pending:false, cancellations:0,
    getVoices() { return voices },
    speak(utterance) {
      history.push(utterance)
      this.speaking = true
      this.paused = false
      queueMicrotask(() => utterance.fire('start'))
    },
    cancel() { this.cancellations++; this.speaking = false; this.paused = false },
    pause() { this.paused = true },
    resume() { this.paused = false }
  })
  window.guideSpeechTest = {
    count: () => history.length,
    latest: () => history.at(-1)?.text,
    end(index = history.length - 1) {
      if (index === history.length - 1) synth.speaking = false
      history[index].fire('end')
    },
    fail() { synth.speaking = false; history.at(-1).fire('error', {error:'synthesis-failed'}) }
  }
  Object.defineProperty(window, 'speechSynthesis', {configurable:true, value:synth})
  Object.defineProperty(window, 'SpeechSynthesisUtterance', {configurable:true, value:Utterance})
}

async function enter(browser, {touch = false, speech = true, denyMedia = false} = {}) {
  const page = await browser.newPage({
    viewport: touch ? {width: 390, height: 844} : {width: 1440, height: 960},
    hasTouch: touch,
    reducedMotion: touch ? 'reduce' : 'no-preference'
  })
  page.setDefaultTimeout(12000)
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()) })
  await page.route('**/*', async route => {
    const url = new URL(route.request().url())
    assert.equal(url.origin, origin)
    assert(url.pathname.startsWith(prefix))
    const name = decodeURIComponent(url.pathname.slice(prefix.length))
    const filename = path.resolve(site, name, name.endsWith('/') ? 'index.html' : '')
    assert(filename.startsWith(site + path.sep))
    const range = /^bytes=(\d+)-(\d*)$/.exec(route.request().headers().range || '')
    if (range && filename.endsWith('.mp3')) {
      const bytes = await fs.readFile(filename)
      const start = Number(range[1])
      const end = range[2] ? Math.min(Number(range[2]), bytes.length - 1) : bytes.length - 1
      assert(start <= end)
      await route.fulfill({
        status: 206,
        contentType: 'audio/mpeg',
        headers: {'Accept-Ranges': 'bytes', 'Content-Range': `bytes ${start}-${end}/${bytes.length}`},
        body: bytes.subarray(start, end + 1)
      })
      return
    }
    await route.fulfill({path:filename})
  })
  await page.addInitScript(installSpeech, speech)
  if (denyMedia) await page.addInitScript(() => {
    HTMLMediaElement.prototype.play = () => Promise.reject(new DOMException('Test device has no decoder', 'NotSupportedError'))
  })
  if (touch) await page.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (type, ...opts) {
      return type === 'webgl2' ? null : getContext.call(this, type, ...opts)
    }
  })
  await page.goto(origin + prefix + 'classroom/guide.html')
  await page.locator('#guideLoading').waitFor({state:'hidden'})
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), touch ? 390 : 1440)
  return {page, errors}
}

async function assertPlayback(page, isPlaying) {
  const label = isPlaying ? /pause/i : /play|replay|resume/i
  assert.match(await page.locator('#guidePlay').evaluate(e => e.getAttribute('aria-label') || e.textContent), label)
}

async function screenshotModel(page) {
  // Compare the rendered anatomy without changes caused solely by pointer labels.
  const canvas = page.locator('#guideCanvas')
  return canvas.screenshot({style:'#guidePointer { visibility: hidden !important; }'})
}

async function checkFindings(page) {
  const toggle = page.getByRole('checkbox', {name: /findings.*red/i})
  const seek = page.locator('#guideSeek')
  assert(await toggle.isChecked())
  const times = await page.evaluate(async () => {
    const {scenes} = await import('./guide-script.js')
    const times = {}
    let start = 0
    for (const {beats} of scenes) {
      for (const beat of beats) {
        times[beat.target] ??= start + Math.min(4, beat.seconds / 2)
        start += beat.seconds
      }
    }
    return times
  })
  const marked = ['ridge', 'patellarCartilage', 'trochlea', 'condyle']
  const healthy = ['medialMeniscus', 'lateralMeniscus', 'acl', 'pcl']
  for (const target of [...marked, ...healthy]) {
    await toggle.uncheck()
    await seek.fill(String(times[target]))
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(resolve)))
    assert.equal(await toggle.isChecked(), false, 'Seeking should preserve the chosen highlight setting')
    const ring = page.locator('#guidePointer g:visible circle').first()
    const point = () => ring.evaluate(node => [node.cx.baseVal.value, node.cy.baseVal.value])
    const anchor = await point()
    const plain = await screenshotModel(page)
    await toggle.check()
    const highlighted = await screenshotModel(page)
    assert.equal(Number(await seek.inputValue()), times[target])
    assert.deepEqual(await point(), anchor, 'Toggling a finding should preserve the pose and pointer')
    // Check around the pointer for a finding and across the entire canvas in healthy views.
    const expected = marked.includes(target)
    const redGain = await page.evaluate(async ({plain, highlighted, anchor, expected}) => {
      async function redPixels(encoded) {
        const image = new Image()
        image.src = 'data:image/png;base64,' + encoded
        await image.decode()
        const canvas = document.createElement('canvas')
        canvas.width = expected ? 64 : image.width
        canvas.height = expected ? 64 : image.height
        const ctx = canvas.getContext('2d')
        ctx.drawImage(image, expected ? 32 - anchor[0] : 0, expected ? 32 - anchor[1] : 0)
        const rgba = ctx.getImageData(0, 0, canvas.width, canvas.height).data
        let red = 0
        for (let i = 0; i < rgba.length; i += 4) {
          if (rgba[i] > rgba[i + 1] + 48 && rgba[i] > rgba[i + 2] + 48) red++
        }
        return red
      }
      return await redPixels(highlighted) - await redPixels(plain)
    }, {plain: plain.toString('base64'), highlighted: highlighted.toString('base64'), anchor, expected})
    if (expected) assert(redGain > 16, target + ' should gain a visible red area near its landmark (gained ' + redGain + ' pixels)')
    else assert(Math.abs(redGain) <= 2, target + ' should stay unmarked (gained ' + redGain + ' red pixels)')
  }
  await assertPlayback(page, false)
  await seek.fill('0')
}

async function desktop(browser) {
  const {page, errors} = await enter(browser)
  assert(await page.locator('#guideCanvas').evaluate(canvas => !!canvas.getContext('webgl2')))
  await checkFindings(page)
  const chapters = page.locator('#guideChapters')
  const caption = page.locator('#guideCaption')
  const stage = page.locator('#guideCanvas')
  const title = page.locator('#guideChapter')
  const seek = page.locator('#guideSeek')
  const play = page.locator('#guidePlay')
  const pointer = page.locator('#guidePointer')
  const labels = await chapters.locator('option').allTextContents()
  assert(labels.length >= 5)
  const left = await caption.boundingBox(), right = await stage.boundingBox()
  assert(left.x + left.width <= right.x + 2, 'Explanation should be left of the interactive model')
  assert.equal(await page.evaluate(() => window.guideSpeechTest.count()), 0)
  const initialTitle = await title.innerText()
  const initialTime = await seek.inputValue()
  const initialTarget = await pointer.getAttribute('data-target')
  const initialModel = await screenshotModel(page)
  await assertPlayback(page, false)

  await play.click()
  await page.waitForFunction(() => window.guideSpeechTest.count() > 0)
  await assertPlayback(page, true)
  const firstCaption = await caption.innerText()
  const firstWords = await page.evaluate(() => window.guideSpeechTest.latest())
  assert(firstWords.trim().length > 5)
  await page.evaluate(() => window.guideSpeechTest.end())
  await page.waitForFunction(() => window.guideSpeechTest.count() === 2)
  assert.notEqual(await caption.innerText(), firstCaption)
  assert.notEqual(await page.evaluate(() => window.guideSpeechTest.latest()), firstWords)

  const meniscusIndex = labels.findIndex(label => /menisc/i.test(label))
  assert(meniscusIndex > 0, 'Lesson should identify the meniscus')
  await chapters.selectOption({index:meniscusIndex})
  await assertPlayback(page, false)
  const selectedTime = Number(await seek.inputValue())
  assert(selectedTime > Number(initialTime))
  const selectedCaption = await caption.innerText()
  // A cancelled utterance may still deliver its end event after a seek.
  await page.evaluate(() => window.guideSpeechTest.end(1))
  assert.equal(await caption.innerText(), selectedCaption)
  assert.equal(Number(await seek.inputValue()), selectedTime)
  assert.equal(await page.evaluate(() => window.guideSpeechTest.count()), 2)
  const meniscusTarget = await pointer.getAttribute('data-target')
  assert(meniscusTarget)
  assert.notEqual(meniscusTarget, initialTarget)
  assert.notDeepEqual(await screenshotModel(page), initialModel)
  assert.notEqual(await title.innerText(), initialTitle)

  const selectedTitle = await title.innerText()
  await page.locator('#guideNext').click()
  assert.notEqual(await title.innerText(), selectedTitle)
  await page.locator('#guidePrevious').click()
  assert.equal(await title.innerText(), selectedTitle)
  await seek.fill(initialTime)
  assert.equal(await title.innerText(), initialTitle)
  await seek.fill(String(selectedTime))
  assert.equal(await title.innerText(), selectedTitle)
  await play.click()
  await page.waitForFunction(() => window.guideSpeechTest.count() === 3)
  await seek.fill(initialTime)
  await assertPlayback(page, false)
  assert(await page.evaluate(() => speechSynthesis.cancellations > 0))

  // Scrubbing within the flexion explanation should move both the mesh and its anchors.
  const contactStart = await page.evaluate(async () => {
    const {scenes} = await import('./guide-script.js')
    let elapsed = 0
    for (const {beats} of scenes) {
      for (const beat of beats) {
        if (beat.target === 'contact') return elapsed
        elapsed += beat.seconds
      }
    }
  })
  assert(Number.isFinite(contactStart))
  await seek.fill(String(contactStart))
  const straight = await screenshotModel(page)
  const circles = pointer.locator('g:visible circle')
  assert.equal(await circles.count(), 2)
  const anchor = await circles.first().getAttribute('cy')
  await seek.fill(String(contactStart + 4))
  assert.notDeepEqual(await screenshotModel(page), straight)
  assert.notEqual(await circles.first().getAttribute('cy'), anchor)
  await play.click()
  await stage.press('ArrowLeft')
  await assertPlayback(page, false)
  await page.locator('#guideReset').click()

  // If the device voice fails mid-sentence, the audio fallback should resume at
  // the matching point in the current MP3, not replay words from its beginning.
  await seek.fill('0')
  await play.click()
  await page.waitForFunction(() => Number(document.querySelector('#guideSeek').value) >= 2.5)
  const offset = Number(await seek.inputValue())
  await page.evaluate(() => window.guideSpeechTest.fail())
  const firstCueLength = await page.evaluate(async () => (await import('./guide-script.js')).scenes[0].beats[0].seconds)
  await page.waitForFunction(minimum => {
    const audio = document.getElementById('guideAudio')
    return !audio.paused && Number.isFinite(audio.duration) && !audio.seeking &&
      audio.currentTime / audio.duration >= minimum
  }, offset / firstCueLength - .04, {timeout: 1250})
  await play.click()

  const glossary = page.locator('#guideGlossary')
  const details = glossary.locator('xpath=ancestor::details[1]')
  if (!await glossary.isVisible()) await details.locator('summary').click()
  assert.match(await glossary.innerText(), /oedema|edema/i)
  assert.match(await glossary.innerText(), /menisc/i)
  assert.match(await glossary.innerText(), /fissure/i)
  assert.deepEqual(errors, [])
  await page.close()
}


async function touchFallback(browser) {
  const {page, errors} = await enter(browser, {touch:true, speech:false, denyMedia:true})
  await checkFindings(page)
  const time = page.locator('#guideSeek')
  const before = Number(await time.inputValue())
  await page.locator('#guidePlay').tap()
  await page.waitForFunction(value => Number(document.querySelector('#guideSeek').value) > value, before)
  await page.locator('#guidePlay').tap()
  await assertPlayback(page, false)
  const paused = await time.inputValue()
  await page.waitForTimeout(350)
  assert.equal(await time.inputValue(), paused)
  assert.equal(await page.locator('#guideCanvas').evaluate(e => !!e.getContext('2d')), true)
  const title = await page.locator('#guideChapter').innerText()
  await page.locator('#guideNext').tap()
  assert.notEqual(await page.locator('#guideChapter').innerText(), title)
  await page.locator('#guidePrevious').tap()
  assert.equal(await page.locator('#guideChapter').innerText(), title)
  assert.deepEqual(errors, [])
  await page.close()
}


async function recordedAudio(browser) {
  const {page, errors} = await enter(browser, {speech:false})
  await page.locator('#guidePlay').click()
  await page.waitForFunction(() => {
    const audio = document.querySelector('#guideAudio')
    return !audio.paused && audio.currentTime > .08 && audio.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA
  })
  const clip = await page.locator('#guideAudio').evaluate(el => el.currentSrc)
  assert(new URL(clip).pathname.endsWith('.mp3'))
  // Decode the same asset the browser actually played and check it has audible samples.
  const decoded = await page.evaluate(async url => {
    const audio = new OfflineAudioContext(1, 4096, 22050)
    const response = await fetch(url)
    const data = await audio.decodeAudioData(await response.arrayBuffer())
    const signal = data.getChannelData(0)
    let energy = 0
    for (let i = 0; i < signal.length; i++) energy += signal[i] ** 2
    return {duration:data.duration, rms:Math.sqrt(energy / signal.length)}
  }, clip)
  assert(decoded.duration > .2)
  assert(decoded.rms > .001, 'The played MP3 should contain a non-silent audio signal')
  // Let Chromium fire a real ended event at the end of the current clip.
  await page.locator('#guideAudio').evaluate(el => { el.currentTime = el.duration - .15 })
  await page.waitForFunction(url => {
    const audio = document.querySelector('#guideAudio')
    return audio.currentSrc !== url && !audio.paused && audio.currentTime > .05
  }, clip)
  await page.locator('#guidePlay').click()
  await page.waitForFunction(() => document.querySelector('#guideAudio').paused)
  await page.locator('#guideVoice').uncheck()
  const stoppedAt = await page.locator('#guideSeek').inputValue()
  await page.locator('#guidePlay').click()
  await page.waitForFunction(value => Number(document.querySelector('#guideSeek').value) > Number(value), stoppedAt)
  assert(await page.locator('#guideAudio').evaluate(el => el.paused))
  assert.deepEqual(errors, [])
  await page.close()
}

async function main() {
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
  try {
    await desktop(browser)
    await recordedAudio(browser)
    await touchFallback(browser)
  } finally {
    await browser.close()
  }
  console.log('Guided lesson passed desktop and touch playback, scrubbing and model checks.')
}
main().catch(error => { console.error(error); process.exitCode=1 })
