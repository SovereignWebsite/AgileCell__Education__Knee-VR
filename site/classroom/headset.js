import { layers, parts } from '../explore/anatomy.js'

const panelWidth = 900
const panelHeight = 660
const layerKeys = Object.keys(layers)
const headsetHelp = 'Open this classroom in a WebXR headset browser over HTTPS and choose Enter VR. The browser controls work with a mouse, touch or keyboard.'

// These rectangles are shared by the painted panel and its ray hit targets.
const controls = [
  { key: 'exit', label: 'Exit VR', x: 702, y: 26, w: 168, h: 65 },
  { key: 'less', label: '− 10°', x: 546, y: 205, w: 153, h: 70 },
  { key: 'more', label: '+ 10°', x: 717, y: 205, w: 153, h: 70 },
  { key: 'intact', label: 'Intact', x: 333, y: 295, w: 258, h: 70 },
  { key: 'exploded', label: 'Exploded', x: 610, y: 295, w: 260, h: 70 },
  ...layerKeys.map((key, index) => ({
    key, label: layers[key][0],
    x: 30 + (index % 3) * 285, y: 428 + Math.floor(index / 3) * 78, w: 270, h: 66
  })),
  { key: 'reset', label: 'Reset knee', x: 600, y: 506, w: 270, h: 66 }
]

function paintPanel(context, state, hoverKeys) {
  const foreground = '#f0f6f8'
  const secondary = '#c2d0d6'
  const mint = '#83ead4'

  function text(label, x, y, size, colour, weight = 500, align = 'left') {
    context.fillStyle = colour
    context.font = weight + ' ' + size + 'px system-ui, sans-serif'
    context.textBaseline = 'middle'
    context.textAlign = align
    context.fillText(label, x, y)
  }

  function rounded(x, y, w, h, radius, colour) {
    context.fillStyle = colour
    context.beginPath()
    context.roundRect(x, y, w, h, radius)
    context.fill()
  }

  context.clearRect(0, 0, panelWidth, panelHeight)
  rounded(0, 0, panelWidth, panelHeight, 22, '#548686')
  rounded(2, 2, panelWidth - 4, panelHeight - 4, 20, '#0b1d27')
  text('Knee controls', 30, 60, 44, foreground, 650)
  rounded(30, 112, 840, 72, 12, '#142d35')
  const selectedName = state.selected ? parts[state.selected]?.[0] : ''
  text(selectedName || 'Point at a structure and press the trigger', 53, 149, 30, mint)
  text('Flexion', 32, 240, 31, secondary)
  text(Math.round(state.flexion) + '°', 331, 240, 40, foreground, 650)
  text('Model', 32, 330, 31, secondary)
  text('Visible layers', 32, 398, 29, secondary)

  for (const control of controls) {
    const { key, x, y, w, h } = control
    const layer = layers[key]
    const enabled = layer ? !state.hiddenLayers.has(key)
      : (key === 'intact' && !state.exploded) || (key === 'exploded' && state.exploded)
    const hover = hoverKeys.includes(key)
    rounded(x, y, w, h, 12, hover ? '#f1fffb' : enabled ? '#4d948e' : '#39505a')
    rounded(x + 3, y + 3, w - 6, h - 6, 9, hover ? '#25555d' : enabled ? '#174048' : '#172b36')

    if (layer) {
      context.strokeStyle = layer[1]
      context.fillStyle = layer[1]
      context.lineWidth = 3
      context.beginPath()
      context.arc(x + 35, y + h / 2, 10, 0, Math.PI * 2)
      if (enabled) context.fill()
      else context.stroke()
      text(control.label, x + 60, y + h / 2, 30, enabled ? foreground : secondary)
    } else {
      text(control.label, x + w / 2, y + h / 2, 30, enabled || hover ? mint : foreground, 550, 'center')
    }
  }
  text('Trigger to select  ·  Hold grip and turn to rotate', 450, 613, 29, secondary, 450, 'center')
}

function createPanel(THREE) {
  const canvas = document.createElement('canvas')
  canvas.width = panelWidth
  canvas.height = panelHeight
  const context = canvas.getContext('2d')
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  const material = new THREE.MeshBasicMaterial({ map: texture, transparent: true, toneMapped: false })
  const geometry = new THREE.PlaneGeometry(0.92, 0.92 * panelHeight / panelWidth)
  const surface = new THREE.Mesh(geometry, material)
  surface.name = 'Classroom control panel'
  surface.position.set(0.73, 1.41, 0.27)
  surface.lookAt(0, 1.58, 2.1)
  let lastPaint = ''

  return {
    surface,
    refresh(state, hoverKeys) {
      const signature = [Math.round(state.flexion), state.selected, state.exploded, ...state.hiddenLayers, ...hoverKeys].join('|')
      if (signature === lastPaint) return
      lastPaint = signature
      paintPanel(context, state, hoverKeys)
      texture.needsUpdate = true
    },
    findControl(hit) {
      if (!hit?.uv) return null
      const x = hit.uv.x * panelWidth
      const y = (1 - hit.uv.y) * panelHeight
      return controls.find(control => x >= control.x && x <= control.x + control.w && y >= control.y && y <= control.y + control.h)?.key || null
    },
    dispose() {
      surface.removeFromParent()
      geometry.dispose()
      material.dispose()
      texture.dispose()
    }
  }
}

// The rig maps the first tracked head pose to the viewing point. Head and
// controller poses then move together in the classroom's metre coordinates.
function alignToTable(THREE, rig, pose) {
  const orientation = new THREE.Quaternion().copy(pose.transform.orientation)
  const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(orientation)
  rig.rotation.y = Math.atan2(forward.x, -forward.z)
  const initialHead = new THREE.Vector3().copy(pose.transform.position).applyQuaternion(rig.quaternion)
  rig.position.set(0, 1.62, 2.1).sub(initialHead)
  rig.updateMatrixWorld(true)
}

function controlAction(key, state, actions, session) {
  if (key === 'more') actions.flexion(Math.min(90, Math.round(state.flexion) + 10))
  else if (key === 'less') actions.flexion(Math.max(0, Math.round(state.flexion) - 10))
  else if (key === 'intact' || key === 'exploded') actions.explode(key === 'exploded')
  else if (layers[key]) actions.layer(key)
  else if (key === 'reset') actions.reset()
  else if (key === 'exit') session.end().catch(() => {})
}

function createHand(THREE, controller, rig, panel, meshes, select, press) {
  const geometry = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(), new THREE.Vector3(0, 0, -1)
  ])
  const material = new THREE.LineBasicMaterial({ color: 0x8ae6df, transparent: true, opacity: 0.78 })
  const pointer = new THREE.Line(geometry, material)
  const ray = new THREE.Raycaster()
  ray.far = 5
  const previousOrientation = new THREE.Quaternion()
  const orientationDelta = new THREE.Quaternion()
  let gripping = false
  rig.add(controller)
  controller.add(pointer)

  function aim() {
    controller.updateWorldMatrix(true, false)
    ray.setFromXRController(controller)
    panel.surface.updateWorldMatrix(true, false)
    return ray.intersectObject(panel.surface, false)[0]
  }

  function trigger() {
    const panelHit = aim()
    const visible = Object.values(meshes).filter(mesh => mesh.visible)
    const partHit = ray.intersectObjects(visible, false)[0]
    if (panelHit && (!partHit || panelHit.distance < partHit.distance)) {
      const key = panel.findControl(panelHit)
      if (key) press(key)
    } else if (partHit) {
      select(partHit.object.name)
    }
  }

  function gripStart() {
    gripping = true
    previousOrientation.copy(controller.quaternion)
  }

  function gripEnd() { gripping = false }

  controller.addEventListener('selectstart', trigger)
  controller.addEventListener('squeezestart', gripStart)
  controller.addEventListener('squeezeend', gripEnd)
  controller.addEventListener('disconnected', gripEnd)
  return {
    update(turn) {
      if (!controller.visible) return ''
      if (gripping) {
        orientationDelta.copy(previousOrientation).invert().premultiply(controller.quaternion)
        const angle = Math.atan2(orientationDelta.y, orientationDelta.w) * 2
        if (Math.abs(angle) > 0.0001) turn(Math.atan2(Math.sin(angle), Math.cos(angle)))
        previousOrientation.copy(controller.quaternion)
      }
      const hit = aim()
      const hover = panel.findControl(hit)
      pointer.scale.z = hit ? hit.distance : 2.8
      material.color.setHex(hover ? 0xffdc8a : 0x8ae6df)
      return hover || ''
    },
    dispose() {
      controller.removeEventListener('selectstart', trigger)
      controller.removeEventListener('squeezestart', gripStart)
      controller.removeEventListener('squeezeend', gripEnd)
      controller.removeEventListener('disconnected', gripEnd)
      pointer.removeFromParent()
      controller.removeFromParent()
      geometry.dispose()
      material.dispose()
    }
  }
}

export function setupHeadset({ THREE, renderer, scene, meshes, button, getState, actions, onPresent, onExit, onUnavailable }) {
  const label = button.querySelector('[data-vr-label], span') || button
  const availableMeshes = meshes instanceof Map ? Object.fromEntries(meshes) : meshes
  let supported = false
  let session = null
  let starting = false
  let disposed = false

  async function checkSupport() {
    try {
      supported = Boolean(renderer?.xr && await navigator.xr?.isSessionSupported('immersive-vr'))
    } catch { supported = false }
    if (!disposed && !session && !starting) label.textContent = supported ? 'Enter VR' : 'VR setup'
  }

  async function enter() {
    if (disposed || starting || session) return
    if (!supported) {
      onUnavailable(headsetHelp)
      return
    }
    starting = true
    let xrSession, rig, panel
    const hands = []
    let finished = false
    let desktopSuspended = false

    function finish() {
      if (finished) return
      finished = true
      if (desktopSuspended) renderer.xr.enabled = false
      for (const hand of hands) hand.dispose()
      rig?.removeFromParent()
      panel?.dispose()
      session = null
      starting = false
      label.textContent = supported ? 'Enter VR' : 'VR setup'
      if (desktopSuspended) queueMicrotask(() => {
        // Three restores the flat renderer in its own session end listener.
        // Stop its idle loop afterwards and let the browser viewer redraw.
        renderer.setAnimationLoop(null)
        onExit()
      })
    }

    try {
      // Request immediately while the button still has transient activation.
      xrSession = await navigator.xr.requestSession('immersive-vr')
      if (disposed) {
        await xrSession.end()
        return
      }
      session = xrSession
      session.addEventListener('end', finish, { once: true })
      desktopSuspended = true
      onPresent()
      renderer.xr.enabled = true
      renderer.xr.setReferenceSpaceType('local')
      const camera = new THREE.PerspectiveCamera(60, 1, 0.035, 35)
      rig = new THREE.Group()
      rig.add(camera)
      scene.add(rig)
      panel = createPanel(THREE)
      scene.add(panel.surface)
      const press = key => controlAction(key, getState(), actions, xrSession)
      for (let i = 0; i < 2; i++) {
        const controller = renderer.xr.getController(i)
        hands.push(createHand(THREE, controller, rig, panel, availableMeshes, actions.select, press))
      }
      panel.refresh(getState(), [])
      await renderer.xr.setSession(session)
      if (finished) return
      starting = false
      label.textContent = 'In VR'
      let aligned = false
      renderer.setAnimationLoop((_time, frame) => {
        if (!frame || finished) return
        if (!aligned) {
          const pose = frame.getViewerPose(renderer.xr.getReferenceSpace())
          if (!pose) return
          alignToTable(THREE, rig, pose)
          aligned = true
        }
        const hovered = hands.map(hand => hand.update(actions.turn))
        panel.refresh(getState(), hovered)
        renderer.render(scene, camera)
      })
    } catch {
      if (xrSession) await xrSession.end().catch(() => {})
      finish()
      if (!disposed) onUnavailable('The headset session could not start. Check headset permissions or use the browser controls to continue.')
    }
  }

  label.textContent = 'VR setup'
  button.addEventListener('click', enter)
  navigator.xr?.addEventListener('devicechange', checkSupport)
  checkSupport()
  return () => {
    disposed = true
    button.removeEventListener('click', enter)
    navigator.xr?.removeEventListener('devicechange', checkSupport)
    session?.end().catch(() => {})
  }
}
