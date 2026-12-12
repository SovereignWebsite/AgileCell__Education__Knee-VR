// Numbered locators correspond to the three entries in the classroom legend.
// The kneecap stays locatable when either its cartilage or its bone is isolated.
const locators = [
  {name:'patella', surfaces:['cartilage','ridge'], offset:[-26,-22]},
  {name:'groove', surfaces:['groove'], offset:[27,-18]},
  {name:'condyle', surfaces:['condyle'], offset:[-25,24]}
]

function svgElement(tag, attributes) {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag)
  for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value)
  return node
}

export function createFindingMarkers(layer, meshes, anchors, project) {
  const svg = svgElement('svg', {width:'100%', height:'100%', fill:'none'})
  layer.replaceChildren(svg)
  const pins = locators.map(({name}, i) => {
    const group = svgElement('g', {'data-finding':name})
    const leader = svgElement('line', {stroke:'#ffaaa4', 'stroke-width':1.5})
    const ring = svgElement('circle', {'data-anchor':'', r:5, stroke:'#ff938e', 'stroke-width':2})
    const badge = svgElement('circle', {r:10, fill:'#50212a', stroke:'#ffaba5', 'stroke-width':1.5})
    const number = svgElement('text', {fill:'white', 'font-family':'system-ui, sans-serif', 'font-size':12,
      'font-weight':650, 'text-anchor':'middle', dy:4})
    number.textContent = String(i + 1)
    group.append(leader, ring, badge, number)
    svg.append(group)
    return {group, leader, ring, badge, number}
  })
  return () => {
    if (layer.hidden) return
    const width = layer.clientWidth, height = layer.clientHeight
    if (!width || !height) return
    const points = locators.map(({surfaces}, i) => {
      const visible = surfaces.map(key => anchors[key]).find(([part]) => meshes[part].visible)
      if (visible) {
        const [x, y, covered] = project(...visible, true)
        if (x >= 0 && x <= 1 && y >= 0 && y <= 1) return {x:x * width, y:y * height, covered}
      }
      pins[i].group.setAttribute('display','none')
      return null
    })
    const placed = []
    points.forEach((point, i) => {
      if (!point) return
      const {x, y, covered} = point
      const {group, leader, ring, badge, number} = pins[i]
      group.removeAttribute('display')
      group.dataset.occluded = String(covered)
      const pattern = covered ? '3 2' : 'none'
      ring.setAttribute('stroke-dasharray', pattern)
      leader.setAttribute('stroke-dasharray', pattern)
      ring.setAttribute('cx', x)
      ring.setAttribute('cy', y)
      const [dx, dy] = locators[i].offset
      // Try nearby positions until the number clears the anchors and other numbers.
      const offsets = [[dx,dy],[-dx,dy],[dx,-dy],[-dx,-dy],[dx*1.8,0],[0,dy*2]]
      const choices = offsets.map(([ox,oy]) => ({
        x:Math.max(12, Math.min(width - 12, x + ox)),
        y:Math.max(12, Math.min(height - 12, y + oy))
      }))
      const label = choices.find(p => placed.every(q => Math.hypot(q.x-p.x, q.y-p.y) >= 24) &&
        points.every(q => !q || Math.hypot(q.x-p.x, q.y-p.y) >= 17)) || choices[0]
      placed.push(label)
      const length = Math.hypot(label.x - x, label.y - y) || 1
      leader.setAttribute('x1', x + 5 * (label.x - x) / length)
      leader.setAttribute('y1', y + 5 * (label.y - y) / length)
      leader.setAttribute('x2', label.x)
      leader.setAttribute('y2', label.y)
      badge.setAttribute('cx', label.x)
      badge.setAttribute('cy', label.y)
      number.setAttribute('x', label.x)
      number.setAttribute('y', label.y)
    })
  }
}
