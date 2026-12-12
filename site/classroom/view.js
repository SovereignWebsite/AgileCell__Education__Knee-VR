import * as THREE from '../explore/vendor/three-0.180.0.js'
import { makeRoom } from './room.js'
import { loadModel, pose } from '../explore/model.js'
import { softwareRenderer } from '../explore/software.js'
import { parts } from '../explore/anatomy.js'
import { createFindings } from './findings.js'
import { createFindingMarkers } from './finding-markers.js'

const radians = Math.PI / 180
const limit = THREE.MathUtils.clamp
const homeYaw = -36 * radians
const roomAngles = [-36, -24, -12, 0, 12, 24, 36]
const backdrops = roomAngles.map(angle => './background/room-' + (angle + 36) + '.webp')

// Projection is shared with the images of the room used by the software renderer.
export function positionCamera(camera, angle) {
  camera.position.set(3.3 * Math.sin(angle), 1.77, 3.3 * Math.cos(angle))
  camera.lookAt(0, 1.44, 0)
  camera.updateMatrixWorld()
}

export async function openClassroom(canvas, background, onDraw, markerLayer) {
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(35, 1, .04, 40)
  const context = canvas.getContext('webgl2', { antialias: true, alpha: true })
  const renderer = context ? new THREE.WebGLRenderer({ canvas, context, antialias: true, alpha: true }) : null
  let software
  if (renderer) {
    scene.background = new THREE.Color('#12232d')
    scene.add(makeRoom(THREE))
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.65))
  } else {
    software = softwareRenderer(canvas)
    background.hidden = false
  }

  const knee = new THREE.Group()
  scene.add(knee)
  const meshes = await loadModel(knee)
  const findings = createFindings(meshes)
  const drawMarkers = markerLayer && createFindingMarkers(markerLayer, meshes, findings.anchors, project)
  const ray = new THREE.Raycaster()
  const pointer = new THREE.Vector2()
  const projected = new THREE.Vector3()
  const restSize = .0076
  let yaw = homeYaw
  let pitch = 0
  let orbit = 0
  let zoom = 1
  let frame = 0
  let paused = false
  let backdrop = -1
  let verticalOffset = 0
  let width = 0
  let height = 0

  function draw() {
    if (frame || paused) return
    frame = requestAnimationFrame(() => {
      frame = 0
      if (paused) return
      ;(renderer || software).render(scene, camera)
      drawMarkers?.()
      onDraw?.()
    })
  }
  function layout() {
    if (paused) return
    const w = canvas.clientWidth, h = canvas.clientHeight
    if (!w || !h) return
    if (w !== width || h !== height) {
      width = w
      height = h
      ;(renderer || software).setSize(w, h, false)
    }
    camera.aspect = w / h
    const mobileFit = Math.min(1, camera.aspect / .60)
    camera.zoom = zoom * mobileFit
    let cameraAngle = orbit
    if (software) {
      const index = limit(Math.round(orbit / radians / 12) + 3, 0, roomAngles.length - 1)
      cameraAngle = roomAngles[index] * radians
      if (backdrop !== index) {
        background.style.backgroundImage = 'url("' + backdrops[index] + '")'
        backdrop = index
      }
      background.style.backgroundSize = 'auto ' + camera.zoom * (Math.tan(28 * radians) / Math.tan(17.5 * radians)) * 100 + '%'
    }
    positionCamera(camera, cameraAngle)
    camera.updateProjectionMatrix()
    draw()
  }
  function orient() {
    knee.rotation.set(pitch, yaw, 0, 'XYZ')
    knee.updateMatrixWorld(true)
    draw()
  }
  function changeZoom(factor) {
    zoom = limit(zoom * factor, .9, 2)
    layout()
  }
  function moveAround(delta) {
    orbit = limit(orbit + delta, -36 * radians, 36 * radians)
    layout()
  }
  function rotate(dx, dy = 0) {
    yaw = (yaw + dx) % (2 * Math.PI)
    pitch = limit(pitch + dy, -1.15, 1.15)
    orient()
  }
  function setView(name) {
    const modelAngles = { room: homeYaw, front: 0, lateral: -Math.PI / 2, medial: Math.PI / 2,
      posterior: Math.PI, 'room-left': homeYaw, 'room-right': homeYaw }
    orbit = name === 'room-left' ? -36 * radians : name === 'room-right' ? 36 * radians : 0
    yaw = modelAngles[name] ?? homeYaw
    pitch = 0
    zoom = ['front', 'lateral', 'medial', 'posterior'].includes(name) ? 1.2 : 1
    layout()
    orient()
  }
  function hit(clientX, clientY) {
    const bounds = canvas.getBoundingClientRect()
    pointer.set(2 * (clientX - bounds.left) / bounds.width - 1, 1 - 2 * (clientY - bounds.top) / bounds.height)
    scene.updateMatrixWorld()
    ray.setFromCamera(pointer, camera)
    const visible = Object.values(meshes).filter(mesh => mesh.visible)
    return ray.intersectObjects(visible, false)[0]?.object.name || null
  }
  function setPresentation(yawRadians, pitchRadians, magnification, offset) {
    knee.position.y += offset - verticalOffset
    verticalOffset = offset
    const reframe = zoom !== magnification || orbit !== 0
    yaw = yawRadians
    pitch = pitchRadians
    orbit = 0
    zoom = magnification
    if (reframe) layout()
    orient()
  }
  function project(id, vertex, checkDepth = false) {
    const mesh = meshes[id]
    projected.fromBufferAttribute(mesh.geometry.attributes.position, vertex)
    mesh.localToWorld(projected)
    const distance = projected.distanceTo(camera.position)
    projected.project(camera)
    const position = [(projected.x + 1) / 2, (1 - projected.y) / 2]
    if (checkDepth) {
      pointer.set(projected.x, projected.y)
      ray.setFromCamera(pointer, camera)
      // Four atlas millimetres allow for neighbouring cartilage and small surface irregularities.
      ray.far = Math.max(0, distance - 4 * knee.scale.x)
      const covered = Object.values(meshes).some(m => m.visible && ray.intersectObject(m, false).length > 0)
      ray.far = Infinity
      position.push(covered)
    }
    return position
  }
  function sync(state) {
    const spread = Number(state.exploded)
    pose(meshes, state.flexion, spread)
    findings.setVisible(!!state.findingsVisible, state.showCondyleFinding !== false)
    if (markerLayer) markerLayer.hidden = !state.findingsVisible
    knee.scale.setScalar(restSize * (1 - .055 * spread))
    knee.position.y = 1.66 + spread * .14 + verticalOffset
    for (const [id, mesh] of Object.entries(meshes)) {
      mesh.visible = !state.hiddenLayers.has(parts[id][1]) && !state.hiddenParts?.has(id)
      const u = mesh.material.uniforms
      const focused = state.selected === id || state.highlights?.has(id)
      u.focus.value = Number(!!focused)
      u.shade.value = state.highlights?.size && !focused ? .45 : state.selected && !focused ? .74 : 1
      u.reveal.value = Number(state.exploded || state.hiddenLayers.size > 0 || !!state.hiddenParts?.size)
    }
    knee.updateMatrixWorld(true)
    draw()
  }
  function suspend() {
    paused = true
    cancelAnimationFrame(frame)
    frame = 0
  }
  function resume() {
    paused = false
    layout()
  }
  new ResizeObserver(layout).observe(canvas)
  setView('room')
  return { scene, renderer, knee, meshes, findingAnchors:findings.anchors,
    rotate, moveAround, changeZoom, setView, setPresentation, hit, project, sync, suspend, resume }
}

// A drag starting on the specimen rotates it. A drag starting elsewhere
// moves around the table. A second touch always starts a pinch gesture.
export function attachNavigation(canvas, viewer, select, reset, customView) {
  const pointers = new Map()
  let previousDistance = 0
  function distance() {
    const [a,b] = pointers.values()
    return Math.hypot(a.x - b.x, a.y - b.y)
  }
  canvas.addEventListener('pointerdown', event => {
    if (event.button !== 0) return
    canvas.setPointerCapture(event.pointerId)
    const point = { x: event.clientX, y: event.clientY, part: viewer.hit(event.clientX, event.clientY), movement: 0 }
    pointers.set(event.pointerId, point)
    if (pointers.size === 2) {
      previousDistance = distance()
      for (const finger of pointers.values()) finger.movement = 10
    }
  })
  canvas.addEventListener('pointermove', event => {
    const point = pointers.get(event.pointerId)
    if (!point) return
    const dx = event.clientX - point.x, dy = event.clientY - point.y
    point.movement += Math.hypot(dx,dy)
    point.x = event.clientX
    point.y = event.clientY
    if (pointers.size === 2) {
      const next = distance()
      if (next > 0 && previousDistance > 0) viewer.changeZoom(next / previousDistance)
      previousDistance = next
    } else if (point.movement > 4) {
      customView()
      if (point.part) viewer.rotate(dx * .008, dy * .007)
      else viewer.moveAround(-dx * .004)
    }
  })
  canvas.addEventListener('pointerup', event => {
    const point = pointers.get(event.pointerId)
    if (point && pointers.size === 1 && point.movement <= 4) select(point.part)
    pointers.delete(event.pointerId)
  })
  for (const event of ['pointercancel', 'lostpointercapture']) {
    canvas.addEventListener(event, e => pointers.delete(e.pointerId))
  }
  canvas.addEventListener('wheel', event => {
    event.preventDefault()
    viewer.changeZoom(Math.exp(-limit(event.deltaY, -120, 120) * .00165))
  }, {passive:false})
  canvas.addEventListener('keydown', event => {
    const {key, shiftKey} = event
    if (key === 'Home') reset()
    else if (key === '+' || key === '=') viewer.changeZoom(1.15)
    else if (key === '-') viewer.changeZoom(1 / 1.15)
    else if (['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(key)) {
      const sign = key === 'ArrowLeft' || key === 'ArrowUp' ? -1 : 1
      customView()
      if (key === 'ArrowUp' || key === 'ArrowDown') viewer.rotate(0, sign * .16)
      else if (shiftKey) viewer.moveAround(sign * 12 * radians)
      else viewer.rotate(sign * .22)
    } else return
    event.preventDefault()
  })
}
