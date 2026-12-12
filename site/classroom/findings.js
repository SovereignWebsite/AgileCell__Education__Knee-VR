import {markSurfaceRegion} from '../explore/model.js'

// Rest-pose atlas landmarks and illustrative feathered widths in millimetres.
// Two adjacent tissues represent the single region behind the kneecap.
const surfaces = {
  ridge: {part:'patella', at:[-2,22,28], radii:[9,10,5]},
  cartilage: {part:'kneecap', at:[-2,22,26], radii:[5.5,8.5,5]},
  groove: {part:'femoral', at:[-10,10,30], radii:[10,12,8]},
  condyle: {part:'femur', at:[-38,-5,7], radii:[8,11,12]}
}

export function nearestVertex(positions, [x, y, z]) {
  let minimum = Infinity
  let vertex = 0
  for (let i = 0; i < positions.length; i += 3) {
    const d = (positions[i] - x) ** 2 + (positions[i + 1] - y) ** 2 + (positions[i + 2] - z) ** 2
    if (d < minimum) {
      minimum = d
      vertex = i / 3
    }
  }
  return vertex
}

export function createFindings(meshes) {
  const anchors = {}
  for (const [key, {part, at}] of Object.entries(surfaces)) {
    anchors[key] = [part, nearestVertex(meshes[part].userData.original, at)]
  }
  let opacities
  function setVisible(visible, showCondyle) {
    if (!opacities) {
      if (!visible) return
      opacities = {}
      for (const [key, [part, vertex]] of Object.entries(anchors)) {
        opacities[key] = {value:0}
        markSurfaceRegion(meshes[part], vertex, surfaces[key].radii, opacities[key])
      }
    }
    for (const key of Object.keys(opacities)) {
      opacities[key].value = Number(visible && (key !== 'condyle' || showCondyle))
    }
  }
  return {anchors, setVisible}
}
