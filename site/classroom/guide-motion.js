import {openClassroom, attachNavigation} from './view.js'
import {nearestVertex} from './findings.js'

// Landmarks are nearest mesh vertices on the educational atlas in millimetres.
// They move with the surface, including while the illustrative hinge is bending.
const marks = {
  patella: ['patella', [0, 27, 48]],
  femur: ['femur', [-7, 44, 18]],
  patellarEdge: ['kneecap', [-23, 16, 32]],
  trochlearEdge: ['femoral', [-20, 8, 29]],
  tibia: ['tibia', [5, -33, 23]],
  medial: ['medial', [-18, -11, -23]],
  lateral: ['lateral', [30, -9, -7]],
  acl: ['acl', [1, -4, -2]],
  pcl: ['pcl', [-5, -8, -24]]
}

const joint = ['patella','kneecap','femur','femoral','tibia','inner','outer','fibula','medial','lateral','acl','pcl']
const lowerJoint = ['tibia','inner','outer','fibula','medial','lateral','acl','pcl']
const openGroove = joint.filter(id => id !== 'patella' && id !== 'kneecap')
const patellarFace = ['patella','kneecap']

// Yaw and pitch are in degrees. An offset recentres the isolated patella.
const focus = {
  patella: {label:'Kneecap', marks:['patella'], visible:joint, yaw:-22, pitch:7, zoom:1.26},
  femur: {label:'Thighbone', marks:['femur'], visible:joint, yaw:-30, pitch:2, zoom:1.23},
  ridge: {label:'Ridge behind the kneecap', marks:['ridge'], visible:['patella'], yaw:167, pitch:5, zoom:1.94, offset:-.32},
  patellarCartilage: {label:'Patellar cartilage', marks:['cartilage'], visible:patellarFace, yaw:167, pitch:6, zoom:1.94, offset:-.32},
  trochlea: {label:'Inner side of the groove', marks:['groove'], visible:openGroove, yaw:16, pitch:10, zoom:1.43},
  condyle: {label:'Inner end of the thighbone', marks:['condyle'], visible:openGroove, yaw:68, pitch:1, zoom:1.41},
  contact: {label:'Kneecap–groove contact', marks:['patellarEdge','trochlearEdge'], visible:joint, yaw:85, pitch:0, zoom:1.34},
  tibia: {label:'Shinbone', marks:['tibia'], visible:lowerJoint, yaw:-18, pitch:23, zoom:1.43},
  medialMeniscus: {label:'Medial meniscus · posterior horn', marks:['medial'], visible:lowerJoint, yaw:159, pitch:45, zoom:1.59},
  lateralMeniscus: {label:'Lateral meniscus', marks:['lateral'], visible:lowerJoint, yaw:-87, pitch:42, zoom:1.59},
  acl: {label:'Anterior cruciate ligament', marks:['acl'], visible:lowerJoint, yaw:3, pitch:14, zoom:1.54},
  pcl: {label:'Posterior cruciate ligament', marks:['pcl'], visible:lowerJoint, yaw:165, pitch:18, zoom:1.54}
}

const clamp = (n, min, max) => Math.min(max, Math.max(min, n))
const mix = (a, b, t) => a + (b - a) * t
const radians = Math.PI / 180
function eased(t) {
  const bounded = clamp(t, 0, 1)
  return bounded * bounded * (3 - 2 * bounded)
}

function mountPointer(overlay) {
  const ns = 'http://www.w3.org/2000/svg'
  const svg = document.createElementNS(ns, 'svg')
  svg.setAttribute('class','guide-pointer-lines')
  const label = document.createElement('span')
  label.className = 'guide-pointer-label'
  const lines = [0,1].map(() => {
    const g = document.createElementNS(ns,'g')
    const path = document.createElementNS(ns,'path')
    const ring = document.createElementNS(ns,'circle')
    ring.setAttribute('r','5.5')
    g.append(path, ring)
    svg.append(g)
    return {g, path, ring}
  })
  overlay.replaceChildren(svg, label)

  return (points, text, emphasizeContact) => {
    const w = overlay.clientWidth, h = overlay.clientHeight
    if (!w || !h || !points.length) return
    const visible = points.filter(([x,y]) => x > .015 && x < .985 && y > .015 && y < .985)
    svg.style.visibility = label.style.visibility = visible.length ? 'visible' : 'hidden'
    if (!visible.length) return
    // A dashed leader identifies landmarks obscured after a manual rotation.
    const behind = visible.every(p => p[2])
    const caption = behind ? text + ' · far side' : text
    if (label.textContent !== caption) label.textContent = caption
    const px = visible.reduce((sum,p) => sum + p[0]*w, 0) / visible.length
    const py = visible.reduce((sum,p) => sum + p[1]*h, 0) / visible.length
    const lw = label.offsetWidth, lh = label.offsetHeight
    const right = px <= w / 2
    const labelX = clamp(right ? px + w * .16 : px - w * .16 - lw, 8, w - lw - 8)
    let labelY = clamp(py - h * .12 - lh / 2, 8, h - lh - 8)
    // If a long label has to extend over the landmark, keep it above or below.
    if (px > labelX - 20 && px < labelX + lw + 20) {
      labelY = py > h * .36 ? Math.max(8, py - lh - 32) : Math.min(h - lh - 8, py + 32)
    }
    label.style.transform = 'translate(' + labelX + 'px,' + labelY + 'px)'
    const endX = right ? labelX : labelX + lw, endY = labelY + lh / 2
    lines.forEach(({g,path,ring}, i) => {
      const point = visible[i]
      g.style.display = point ? '' : 'none'
      if (!point) return
      const x = point[0] * w, y = point[1] * h
      ring.setAttribute('cx', x)
      ring.setAttribute('cy', y)
      // The facing surfaces can hide one another during the bend. Keep both
      // contact pointers identifiable without painting through an occluder.
      if (emphasizeContact) ring.setAttribute('stroke', '#ff747a')
      else ring.removeAttribute('stroke')
      g.classList.toggle('far-side', !!point[2])
      const bendX = endX + (right ? -10 : 10)
      path.setAttribute('d', 'M' + x + ' ' + y + ' L' + bendX + ' ' + endY + ' L' + endX + ' ' + endY)
    })
  }
}

export async function createGuideMotion({canvas, background, overlay, onInspect}) {
  const drawPointer = mountPointer(overlay)
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let beat, previousBeat, progress = 0, inspecting = false, lastAngle = -1
  let active
  const viewer = await openClassroom(canvas, background, () => {
    if (!active) return
    const points = active.marks.map(key => {
      const [part, vertex] = anchors[key]
      return viewer.project(part, vertex, true)
    })
    drawPointer(points, active.label, state.findingsVisible && active === focus.contact)
  })
  const anchors = {...viewer.findingAnchors}
  for (const [key, [part, at]] of Object.entries(marks)) {
    anchors[key] = [part, nearestVertex(viewer.meshes[part].userData.original, at)]
  }
  const state = {hiddenLayers:new Set(), exploded:false, flexion:0, findingsVisible:true}
  let lastFrame = ''
  const manual = () => {
    if (inspecting) return
    inspecting = true
    onInspect?.()
  }

  function show(nextBeat, fraction = 0, previous = null) {
    const preset = focus[nextBeat.target]
    const changed = beat !== nextBeat
    if (changed) inspecting = false
    beat = nextBeat
    previousBeat = previous
    progress = clamp(fraction, 0, 1)
    if (inspecting) return
    const before = previous && focus[previous.target]
    const time = progress * beat.seconds
    const blend = !before || reduced.matches ? 1 : eased(time / .9)
    const turn = reduced.matches ? 0 : eased(time / 3.5)
    const sameTarget = before === preset
    const from = before || preset
    const turnDegrees = reduced.matches ? 0 : 5
    const fromYaw = from.yaw + (before ? turnDegrees : 0)
    const targetYaw = preset.yaw + turnDegrees * (sameTarget ? 1 : turn)
    // Interpolate across the shortest angle, including when crossing the rear view.
    const difference = ((targetYaw - fromYaw + 540) % 360) - 180
    const yaw = fromYaw + difference * blend
    const pitch = mix(from.pitch,preset.pitch,blend)
    const zoom = mix(from.zoom,preset.zoom,blend)
    const offset = mix(from.offset || 0,preset.offset || 0,blend)
    let bend = 0
    if (beat.target === 'contact') {
      bend = reduced.matches ? 28 : sameTarget ? 38 - 25 * eased(time / 4) : 38 * eased(time / 4)
    }
    const angle = Math.round(bend)
    if (changed || active !== preset) {
      active = preset
      state.showCondyleFinding = beat.target !== 'contact'
      overlay.dataset.target = beat.target
      const keep = new Set(preset.visible)
      state.hiddenParts = new Set(Object.keys(viewer.meshes).filter(id => !keep.has(id)))
      state.highlights = new Set(preset.marks.map(key => anchors[key][0]))
    }
    if (changed || lastAngle !== angle) {
      state.flexion = angle
      viewer.sync(state)
      lastAngle = angle
    }
    // After the presenter settles, the timeline can advance without redrawing.
    const frame = [yaw.toFixed(1),pitch.toFixed(1),zoom.toFixed(3),offset.toFixed(3)].join('/')
    if (changed || frame !== lastFrame) {
      viewer.setPresentation(yaw*radians, pitch*radians, zoom, offset)
      lastFrame = frame
    }
  }

  function reset() {
    if (!beat) return
    inspecting = false
    lastFrame = ''
    show(beat, progress, previousBeat)
  }
  function setFindingsVisible(enabled) {
    state.findingsVisible = !!enabled
    viewer.sync(state)
  }
  const navigation = {...viewer, changeZoom(factor) { manual(); viewer.changeZoom(factor) }}
  attachNavigation(canvas, navigation, () => {}, reset, manual)
  reduced.addEventListener('change', reset)
  return {show, reset, setFindingsVisible}
}
