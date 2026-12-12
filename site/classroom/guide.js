import {scenes, glossary, sources} from './guide-script.js'
import {createGuideMotion} from './guide-motion.js'

const get = id => document.getElementById(id)
const seek = get('guideSeek')
const play = get('guidePlay')
const chapters = get('guideChapters')
const voice = get('guideVoice')
const findings = get('guideFindings')
const audio = get('guideAudio')
const synth = window.speechSynthesis
const cues = []
const sceneStarts = []
let duration = 0
for (const [sceneIndex, scene] of scenes.entries()) {
  sceneStarts.push(duration)
  chapters.add(new Option(scene.title, sceneIndex))
  for (const [beatIndex, beat] of scene.beats.entries()) {
    const number = index => String(index + 1).padStart(2, '0')
    const file = 'narration/' + number(sceneIndex) + '-' + number(beatIndex) + '.mp3'
    cues.push({sceneIndex, beat, start: duration, file})
    duration += beat.seconds
  }
}
seek.max = duration
seek.step = '.1'

function showTerms(list, ids) {
  list.replaceChildren()
  for (const id of ids) {
    const term = document.createElement('dt')
    const meaning = document.createElement('dd')
    term.textContent = glossary[id].term
    meaning.textContent = glossary[id].meaning
    list.append(term, meaning)
  }
}
showTerms(get('guideGlossary'), Object.keys(glossary).sort((a, b) => glossary[a].term.localeCompare(glossary[b].term)))
for (const {title, url} of sources) {
  const link = document.createElement('a')
  link.textContent = title
  link.href = url
  get('guideSources').append(link)
}

function stamp(seconds) {
  const s = Math.floor(seconds)
  return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0')
}
function deviceVoice() {
  const available = synth?.getVoices().filter(v => /^en(?:-|_|$)/i.test(v.lang) && v.localService !== false) || []
  return available.find(v => v.default) || available.find(v => v.lang === 'en-GB') || available[0]
}
function status(message) {
  const node = get('guideVoiceStatus')
  if (node.textContent !== message) node.textContent = message
}

let motion
let current = -1
let time = 0
let playing = false
let mode = 'captions'
let frame = 0
let watchdog = 0
let token = 0
let startedAt = 0
let startedFrom = 0
let prior = null
let utterance = null

// One clock controls captions, the seek bar and the pose. Audio events may arrive
// after a seek, so every playback attempt has its own token.
function display(nextTime, blend = false) {
  time = Math.min(duration, Math.max(0, nextTime))
  const index = cues.findLastIndex(cue => time >= cue.start)
  const cue = cues[index]
  if (index !== current) {
    prior = blend ? cues[current]?.beat : null
    if (cue.sceneIndex !== cues[current]?.sceneIndex) {
      const scene = scenes[cue.sceneIndex]
      chapters.value = cue.sceneIndex
      get('guideChapter').textContent = scene.title
      const badge = get('guideStatus')
      badge.textContent = scene.status
      badge.dataset.kind = scene.status === 'Described as fine' ? 'reassuring' :
        scene.status === 'Finding' || scene.status === 'Doctor’s interpretation' ? 'finding' : 'orientation'
      get('guideClinical').textContent = scene.clinical
      get('guideSourceTime').textContent = 'Recording ' + scene.sourceTime
      showTerms(get('guideTerms'), scene.terms)
      get('guidePrevious').disabled = cue.sceneIndex === 0
      get('guideNext').disabled = cue.sceneIndex === scenes.length - 1
    }
    current = index
    get('guideCaption').textContent = cue.beat.text
  }
  const progress = (time - cue.start) / cue.beat.seconds
  motion?.show(cue.beat, progress, prior)
  const value = (Math.floor(time * 10) / 10).toFixed(1)
  if (Number(seek.value) !== Number(value)) seek.value = value
  const text = stamp(time) + ' / ' + stamp(duration)
  if (get('guideTime').textContent !== text) {
    get('guideTime').textContent = text
    seek.setAttribute('aria-valuetext', text)
  }
}

function stopMedia() {
  token++
  clearTimeout(watchdog)
  cancelAnimationFrame(frame)
  if (utterance) { utterance = null; synth.cancel() }
  audio.onloadedmetadata = audio.onended = audio.onerror = null
  audio.pause()
}
function setPlaying(on) {
  playing = on
  play.textContent = on ? 'Pause lesson' : 'Play lesson'
  play.setAttribute('aria-pressed', String(on))
}
function pause() {
  stopMedia()
  setPlaying(false)
}
function advance() {
  const next = cues[current + 1]
  stopMedia()
  if (!next) {
    display(duration)
    setPlaying(false)
    play.textContent = 'Replay lesson'
    return
  }
  display(next.start, true)
  startCue()
}
function tick(now) {
  if (!playing) return
  const {beat, start} = cues[current]
  const end = start + beat.seconds
  let next = startedFrom + (now - startedAt) / 1000
  if (mode === 'audio') {
    next = Number.isFinite(audio.duration) && audio.duration > 0 ?
      start + beat.seconds * audio.currentTime / audio.duration : time
  }
  if (mode === 'captions' && next >= end) { advance(); return }
  // A fast or slow device voice controls the cue boundary with its end event.
  display(Math.max(time, Math.min(next, end - .015)))
  frame = requestAnimationFrame(tick)
}

function startCue() {
  const id = ++token
  const valid = () => playing && id === token
  const {beat, start, file} = cues[current]
  const fraction = Math.min(.995, (time - start) / beat.seconds)
  startedFrom = time
  startedAt = performance.now()
  mode = 'captions'

  function silent() {
    if (!valid()) return
    clearTimeout(watchdog)
    audio.onerror = audio.onended = audio.onloadedmetadata = null
    audio.pause()
    mode = 'captions'
    startedFrom = time
    startedAt = performance.now()
    status('Playing with captions.')
  }
  function recorded() {
    if (!valid()) return
    clearTimeout(watchdog)
    if (utterance) {
      utterance.onend = utterance.onerror = utterance.onstart = null
      utterance = null
      synth.cancel()
    }
    const audioOffset = Math.min(.995, (time - start) / beat.seconds)
    mode = 'audio'
    status('Using the recorded teaching voice.')
    audio.onloadedmetadata = () => {
      if (valid() && audioOffset > 0 && Number.isFinite(audio.duration)) audio.currentTime = audioOffset * audio.duration
    }
    audio.onended = () => { if (valid()) advance() }
    audio.onerror = silent
    audio.src = file
    // Some browsers keep a media load pending indefinitely when offline.
    watchdog = setTimeout(() => { if (valid() && audio.readyState < 2) silent() }, 6500)
    audio.play().catch(silent)
  }

  const selected = voice.checked && window.SpeechSynthesisUtterance && deviceVoice()
  if (selected) {
    mode = 'speech'
    const words = beat.text.split(/\s+/)
    const skip = Math.min(words.length - 1, Math.floor(fraction * words.length))
    utterance = new SpeechSynthesisUtterance(words.slice(skip).join(' '))
    utterance.voice = selected
    utterance.lang = selected.lang
    utterance.rate = .97
    utterance.onend = () => { if (valid()) advance() }
    utterance.onerror = recorded
    utterance.onstart = () => {
      if (!valid()) return
      clearTimeout(watchdog)
      startedAt = performance.now()
      watchdog = setTimeout(recorded, Math.max(8000, beat.seconds * (1 - fraction) * 2300 + 4000))
    }
    status('Using your browser’s English voice.')
    watchdog = setTimeout(recorded, 1800)
    try { synth.speak(utterance) } catch { recorded() }
  } else if (voice.checked) recorded()
  else status('Playing with captions.')
  frame = requestAnimationFrame(tick)
}

function move(to) {
  pause()
  prior = null
  display(to)
  motion?.reset()
  if (time === duration) play.textContent = 'Replay lesson'
}
play.onclick = () => {
  if (playing) { pause(); return }
  if (time >= duration) move(0)
  motion?.reset()
  setPlaying(true)
  startCue()
}
chapters.onchange = () => move(sceneStarts[Number(chapters.value)])
get('guidePrevious').onclick = () => move(sceneStarts[Math.max(0, cues[current].sceneIndex - 1)])
get('guideNext').onclick = () => move(sceneStarts[Math.min(scenes.length - 1, cues[current].sceneIndex + 1)])
seek.oninput = () => move(seek.valueAsNumber)
voice.onchange = () => {
  if (playing) { stopMedia(); startCue() }
  else status(voice.checked ? 'Voice ready. Press Play to hear the explanation.' : 'Voice off. Captions stay on.')
}
get('guideReset').onclick = () => motion?.reset()
findings.onchange = () => motion?.setFindingsVisible(findings.checked)
window.addEventListener('pagehide', pause)
document.addEventListener('visibilitychange', () => { if (document.hidden) pause() })
display(0)
setPlaying(false)
status('Press Play to hear the explanation.')

createGuideMotion({
  canvas: get('guideCanvas'), background: get('guideBackdrop'), overlay: get('guidePointer'), onInspect: pause
}).then(view => {
  motion = view
  motion.setFindingsVisible(findings.checked)
  display(time)
  get('guideLoading').hidden = true
}).catch(error => {
  get('guideLoading').textContent = 'The model could not load. Reload to try again. The narration and glossary are available.'
  console.error(error)
})
