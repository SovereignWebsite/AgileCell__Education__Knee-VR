import * as THREE from '../explore/vendor/three-0.180.0.js'
import { layers, parts } from '../explore/anatomy.js'
import { openClassroom, attachNavigation } from './view.js'
import { setupHeadset } from './headset.js'

const byId = id => document.getElementById(id)
const state = { flexion: 0, exploded: false, hiddenLayers: new Set(), selected: null, findingsVisible: false }
const canvas = byId('roomCanvas')
const slider = byId('flexion')
const layerChecks = Array.from(document.querySelectorAll('input[data-layer]'))

function dialog(name, close) {
  const element = byId(name)
  byId(close).addEventListener('click', () => element.close())
  element.addEventListener('click', event => {
    if (event.target === element) {
      const bounds = element.getBoundingClientRect()
      if (event.clientX < bounds.left || event.clientX > bounds.right ||
          event.clientY < bounds.top || event.clientY > bounds.bottom) element.close()
    }
  })
  return element
}

async function enterClassroom() {
  const help = dialog('helpDialog', 'closeHelp')
  const vrHelp = dialog('vrDialog', 'closeVR')
  byId('help').onclick = () => help.showModal()
  const findings = byId('classFindings')
  findings.checked = false
  let viewer
  findings.onchange = () => {
    state.findingsVisible = findings.checked
    byId('classFindingsNote').hidden = !state.findingsVisible
    viewer?.sync(state)
  }
  viewer = await openClassroom(canvas, byId('roomFallback'), undefined, byId('classFindingsMarkers'))
  const layerPanel = byId('layersPanel')
  const layerButton = byId('layersButton')
  const selector = byId('partSelect')
  const viewPicker = byId('roomView')
  const playButton = byId('play')
  const poseButton = byId('exploded')
  const customOption = new Option('Custom view', 'custom')
  customOption.hidden = true
  viewPicker.add(customOption)
  let animation = 0
  let headsetActive = false

  for (const [layer, [name]] of Object.entries(layers)) {
    const group = document.createElement('optgroup')
    group.label = name
    for (const [id, [partName, partLayer]] of Object.entries(parts)) {
      if (partLayer === layer) group.append(new Option(partName, id))
    }
    selector.append(group)
  }

  function showLayers(open, focus = false) {
    layerPanel.hidden = !open
    layerButton.setAttribute('aria-expanded', String(open))
    if (open) byId('partCard').hidden = true
    else byId('partCard').hidden = !state.selected
    if (focus) (open ? byId('closeLayers') : layerButton).focus({ preventScroll: true })
  }
  function sync() {
    if (Number(slider.value) !== state.flexion) slider.value = state.flexion
    slider.style.setProperty('--fill', (state.flexion / 90 * 100) + '%')
    const degrees = state.flexion + '°'
    byId('flexionValue').textContent = degrees
    slider.setAttribute('aria-valuetext', degrees)
    byId('intact').setAttribute('aria-pressed', String(!state.exploded))
    poseButton.setAttribute('aria-pressed', String(state.exploded))
    for (const checkbox of layerChecks) checkbox.checked = !state.hiddenLayers.has(checkbox.dataset.layer)
    selector.value = state.selected || ''
    const card = byId('partCard')
    card.hidden = !state.selected || !layerPanel.hidden
    if (state.selected) {
      const [name, layer, description] = parts[state.selected]
      byId('partName').textContent = name
      byId('partLayer').textContent = layers[layer][0]
      byId('partDescription').textContent = description
      card.style.setProperty('--part-colour', layers[layer][1])
    }
    viewer.sync(state)
  }
  function stopPlayback() {
    if (animation) cancelAnimationFrame(animation)
    animation = 0
    playButton.setAttribute('aria-pressed', 'false')
    playButton.setAttribute('aria-label', 'Play flexion')
  }
  function flexion(value) {
    const numeric = Math.round(THREE.MathUtils.clamp(value, 0, 90))
    if (numeric !== state.flexion) {
      state.flexion = numeric
      sync()
    }
  }
  function togglePlayback() {
    if (animation) return stopPlayback()
    playButton.setAttribute('aria-pressed', 'true')
    playButton.setAttribute('aria-label', 'Pause flexion')
    let phase = state.flexion
    let previous = performance.now()
    function tick(time) {
      phase = (phase + Math.min(time - previous, 150) * .028) % 180
      previous = time
      flexion(phase <= 90 ? phase : 180 - phase)
      animation = requestAnimationFrame(tick)
    }
    animation = requestAnimationFrame(tick)
  }
  function explode(value) {
    state.exploded = value
    sync()
  }
  function layer(key) {
    if (state.hiddenLayers.has(key)) state.hiddenLayers.delete(key)
    else {
      state.hiddenLayers.add(key)
      if (state.selected && parts[state.selected][1] === key) state.selected = null
    }
    sync()
  }
  function select(id) {
    state.selected = id
    if (id) state.hiddenLayers.delete(parts[id][1])
    showLayers(false)
    sync()
  }
  function chooseView(name) {
    viewPicker.value = name
    viewer.setView(name)
  }
  function reset() {
    stopPlayback()
    state.flexion = 0
    state.exploded = false
    state.selected = null
    state.hiddenLayers.clear()
    chooseView('room')
    sync()
  }
  layerButton.onclick = () => showLayers(layerPanel.hidden, true)
  byId('closeLayers').onclick = () => showLayers(false, true)
  byId('restoreLayers').onclick = () => { state.hiddenLayers.clear(); sync() }
  byId('closePart').onclick = () => { select(null); canvas.focus({preventScroll:true}) }
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || document.querySelector('dialog[open]')) return
    if (!layerPanel.hidden) showLayers(false, true)
    else if (state.selected) { select(null); canvas.focus({preventScroll:true}) }
  })
  for (const checkbox of layerChecks) checkbox.onchange = () => layer(checkbox.dataset.layer)
  selector.onchange = () => {
    select(selector.value || null)
    if (state.selected) byId('closePart').focus({ preventScroll: true })
  }
  byId('intact').onclick = () => explode(false)
  poseButton.onclick = () => explode(true)
  slider.oninput = () => { stopPlayback(); flexion(slider.valueAsNumber) }
  playButton.onclick = togglePlayback
  byId('help').onclick = () => { stopPlayback(); help.showModal() }
  byId('zoomIn').onclick = () => viewer.changeZoom(1.18)
  byId('zoomOut').onclick = () => viewer.changeZoom(1 / 1.18)
  byId('resetView').onclick = () => chooseView('room')
  viewPicker.onchange = () => chooseView(viewPicker.value)
  attachNavigation(canvas, viewer, select, byId('resetView').onclick, () => { viewPicker.value = 'custom' })
  document.addEventListener('visibilitychange', () => { if (document.hidden) stopPlayback() })
  setupHeadset({
    THREE, ...viewer, button: byId('vr'), getState: () => state,
    actions: { flexion, explode, layer, select, reset, turn: viewer.rotate },
    onPresent() {
      stopPlayback()
      showLayers(false)
      viewer.suspend()
      headsetActive = true
    },
    onExit() {
      headsetActive = false
      viewer.resume()
    },
    onUnavailable(message) {
      if (headsetActive) return
      byId('vrMessage').textContent = message
      vrHelp.showModal()
    }
  })
  sync()
  byId('loading').hidden = true
}

enterClassroom().catch(error => {
  byId('loading').textContent = 'The classroom could not load. Reload the page to try again.'
  console.error(error)
})
