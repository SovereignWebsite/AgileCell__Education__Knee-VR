import {openClassroom, attachNavigation} from './view.js'
import {drawSection} from '../explore/section.js'
import {duration, steps} from './replay-steps.js'

const byId = id => document.getElementById(id)
const canvas = byId('replayModel')
const section = byId('replaySection')
const landmarks = byId('landmarks')
const timeline = byId('replayTime')
const depth = byId('sectionDepth')
const bend = byId('replayBend')
const play = byId('playReplay')
const sectionViews = {
  Axial: {axis: 1, range: [-62, 58], direction: 'Looking up from the foot'},
  Sagittal: {axis: 0, range: [-42, 45], direction: 'Side section · Front at left'},
  Coronal: {axis: 2, range: [-33, 46], direction: 'Front section · Head at top'}
}
const state = {flexion: 0, exploded: false, hiddenLayers: new Set()}

function timestamp(seconds) {
  const whole = Math.floor(seconds)
  return Math.floor(whole / 60) + ':' + String(whole % 60).padStart(2, '0')
}

function nearestVertex(positions, [x, y, z]) {
  let index = 0
  let shortest = Infinity
  for (let offset = 0; offset < positions.length; offset += 3) {
    const distance = (positions[offset] - x) ** 2 + (positions[offset + 1] - y) ** 2 + (positions[offset + 2] - z) ** 2
    if (distance < shortest) {
      shortest = distance
      index = offset / 3
    }
  }
  return index
}

async function openReplay() {
  let chapter = -1
  let time = 0
  let playing = false
  let origin = 0
  let frame = 0
  let sectional = false
  let pins = []

  const viewer = await openClassroom(canvas, byId('roomFallback'), positionPins)
  const buttons = steps.map((step, index) => {
    const button = document.createElement('button')
    const stamp = document.createElement('span')
    const title = document.createElement('span')
    button.type = 'button'
    stamp.className = 'chapter-time'
    stamp.textContent = timestamp(step.start)
    title.textContent = step.title
    button.append(stamp, title)
    button.onclick = () => { pause(); seek(steps[index].start) }
    byId('chapterList').append(button)
    return button
  })

  function positionPins() {
    for (const {pin, part, vertex, index} of pins) {
      const [x, y] = viewer.project(part, vertex)
      pin.hidden = x < .06 || x > .94 || y < .08 || y > .89
      const splitLabels = pins.length > 1 && x > .32 && x < .68
      pin.classList.toggle('align-left', splitLabels ? index % 2 === 0 : x > .64)
      pin.style.left = 100 * x + '%'
      pin.style.top = 100 * y + '%'
    }
  }

  function showPins(markers) {
    landmarks.replaceChildren()
    pins = markers.map(({part, at, label}, index) => {
      const pin = document.createElement('span')
      const name = document.createElement('span')
      pin.className = 'landmark'
      pin.style.setProperty('--callout', ((index % 2 ? -1 : 1) * (18 + index * 5)) + 'px')
      name.textContent = label
      pin.append(name)
      landmarks.append(pin)
      return {pin, part, index, vertex: nearestVertex(viewer.meshes[part].userData.original, at)}
    })
  }

  function drawCut() {
    const step = steps[chapter]
    drawSection(section, viewer.meshes, sectionViews[step.plane].axis, depth.valueAsNumber, state.highlights)
  }

  function showMode(showCut) {
    sectional = showCut
    const step = steps[chapter]
    byId('modelView').hidden = sectional
    byId('sectionView').hidden = !sectional
    byId('sectionControl').hidden = !sectional
    byId('bendControl').hidden = sectional || !step.bend
    byId('showSection').setAttribute('aria-pressed', sectional)
    byId('showModel').setAttribute('aria-pressed', !sectional)
    byId('viewLabel').textContent = sectional ? step.plane + ' model section · Left knee atlas' : 'Left knee atlas · Illustrative landmarks'
    if (sectional) drawCut()
  }

  function setBend(angle) {
    state.flexion = angle
    bend.value = angle
    byId('bendValue').value = angle + '°'
    viewer.sync(state)
  }

  function setChapter(index) {
    chapter = index
    const step = steps[index]
    const {range, direction} = sectionViews[step.plane]
    for (const [i, button] of buttons.entries()) {
      if (i === index) button.setAttribute('aria-current', 'step')
      else button.removeAttribute('aria-current')
    }
    byId('chapterPlane').textContent = step.plane + ' view'
    byId('chapterTitle').textContent = step.title
    byId('chapterExplanation').textContent = step.explanation
    byId('chapterLook').textContent = step.look
    byId('sectionDirection').textContent = direction
    byId('sectionView').dataset.plane = step.plane
    section.setAttribute('aria-label', step.plane + ' atlas cross-section for ' + step.title)
    depth.min = range[0]
    depth.max = range[1]
    depth.value = step.cut
    state.highlights = new Set(step.parts)
    state.hiddenParts = new Set(step.hide)
    viewer.setView(step.view)
    setBend(0)
    showPins(step.markers)
    showMode(sectional)
  }

  function seek(next) {
    time = Math.min(Math.max(next, 0), duration)
    let index = steps.length - 1
    while (time < steps[index].start) index--
    if (index !== chapter) setChapter(index)
    const seconds = Math.floor(time)
    timeline.value = seconds
    timeline.setAttribute('aria-valuetext', timestamp(seconds) + ' of ' + timestamp(duration))
    byId('timeLabel').textContent = timestamp(seconds) + ' / ' + timestamp(duration)
  }

  function pause() {
    cancelAnimationFrame(frame)
    playing = false
    play.setAttribute('aria-label', 'Play replay')
    play.textContent = '▶ Play'
  }

  function tick(now) {
    seek((now - origin) / 1000)
    if (time >= duration) pause()
    else frame = requestAnimationFrame(tick)
  }

  play.onclick = () => {
    if (playing) { pause(); return }
    if (time >= duration) seek(0)
    playing = true
    play.setAttribute('aria-label', 'Pause replay')
    play.textContent = 'Ⅱ Pause'
    origin = performance.now() - time * 1000
    frame = requestAnimationFrame(tick)
  }
  timeline.oninput = () => { pause(); seek(timeline.valueAsNumber) }
  depth.oninput = drawCut
  bend.oninput = () => { pause(); setBend(bend.valueAsNumber) }
  byId('showModel').onclick = () => showMode(false)
  byId('showSection').onclick = () => showMode(true)
  const reset = () => {
    const step = steps[chapter]
    if (sectional) {
      depth.value = step.cut
      drawCut()
    } else {
      viewer.setView(step.view)
      setBend(0)
    }
  }
  byId('resetModel').onclick = reset
  attachNavigation(canvas, viewer, () => {}, reset, () => {})
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause() })
  seek(0)
  byId('replayLoading').hidden = true
}

openReplay().catch(error => {
  byId('replayLoading').textContent = 'The knee atlas could not load. Reload this page to try again.'
  console.error(error)
})
