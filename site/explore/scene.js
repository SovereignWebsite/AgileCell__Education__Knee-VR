import {anchors, softwareRenderer} from './software.js'
import * as T from './vendor/three-0.180.0.js'
import {parts, layers, views} from './anatomy.js'
import {loadModel, pose} from './model.js'

const degrees = Math.PI/180
const clamp = (v, min, max) => Math.min(max, Math.max(min, v))
const stage = document.querySelector('#stage')
const canvas = document.querySelector('#model')
const labels = document.querySelector('#labels')
const scene = new T.Scene(), root = new T.Group(), camera = new T.PerspectiveCamera(27,1,.05,3000)
const hit = new T.Raycaster()
scene.add(root)
let renderer, meshes, width, height, scale, zoom=1, yaw, pitch, selection, spread=0, angle=0
let showLabels=true, isolated=false, expanded=false, frame=0
const initialLabels = ['femur','patella','lateral','patellar','tibia','fibula']
const buttons = new Map()
const guides = document.createElementNS('http://www.w3.org/2000/svg','svg')
guides.setAttribute('aria-hidden','true')
labels.append(guides)

export async function initialise(select, updateView) {
  const context=canvas.getContext('webgl2',{antialias:true,alpha:true})
  if (context) renderer=new T.WebGLRenderer({canvas,context,alpha:true,antialias:true})
  else renderer=softwareRenderer(canvas)
  meshes=await loadModel(root)
  for (const id in meshes) {
    const btn=document.createElement('button')
    btn.type='button'
    btn.className='tag'
    btn.textContent=parts[id][0]
    btn.onclick=()=>select(id)
    buttons.set(id,btn)
    labels.append(btn)
  }
  makeThumbnails()
  bindNavigation(select,updateView)
  setView('Oblique')
  new ResizeObserver(resize).observe(stage)
  resize()
  return {scene,root,meshes,renderer,camera,draw,canvas,resize}
}

function makeThumbnails() {
  const small = new T.Scene(), cam = new T.PerspectiveCamera(32,1,.1,1000)
  renderer.setSize(112,112,false)
  for (const [key,layer] of Object.entries(layers)) {
    const id=key==="tendons"?"popliteus":layer[2], clone=meshes[id].clone(), g=clone.geometry
    g.computeBoundingSphere()
    const {center,radius}=g.boundingSphere
    const pivot=new T.Group()
    clone.position.copy(center).negate()
    pivot.add(clone)
    pivot.rotation.set(key==='menisci'?.96:.33,-.45,key==='ligaments'?.75:-.4)
    small.add(pivot)
    cam.position.z=radius*3.32
    clone.material.uniforms.shade.value=1.45
    renderer.render(small,cam)
    const c=document.querySelector('#thumb-'+key)
    c.getContext('2d').drawImage(canvas,0,0,c.width,c.height)
    small.remove(pivot)
  }
}

function resize() {
  width=stage.clientWidth
  height=stage.clientHeight
  if (!height || renderer.xr?.isPresenting) return
  renderer.setPixelRatio(Math.min(devicePixelRatio,2))
  renderer.setSize(width,height,false)
  camera.aspect=width/height
  camera.updateProjectionMatrix()
  draw()
}

export function setView(key, resetZoom=true) {
  yaw=views[key][0]
  pitch=views[key][1]
  if (resetZoom) zoom=1
  draw()
}
export function magnify(factor) {
  zoom=clamp(zoom*factor,.54,3.25)
  draw()
}
export function update({hidden,selected,labels,explode,flexion,solo}) {
  selection=selected
  isolated=solo
  showLabels=labels
  expanded=explode
  angle=flexion
  for (const [id,mesh] of Object.entries(meshes)) {
    mesh.visible=!hidden.has(id) && (!solo || selected===id)
    const uniforms=mesh.material.uniforms
    uniforms.focus.value=+(selection===id)
    uniforms.shade.value=selection && selection!==id ? .73 : 1
    uniforms.reveal.value=+(solo || explode || hidden.size>0)
  }
  spread=expanded?1:0
  pose(meshes,angle,spread)
  draw()
}
export function draw() {
  if (!frame) frame=requestAnimationFrame(render)
}
function render() {
  frame=0
  if (!width || !meshes || renderer.xr?.isPresenting) return
  const narrow=width<=850 && window.innerWidth<=850
  const top=narrow?63:12, bottom=height<450?54:height<680?102:125
  const available=Math.max(155,height-top-bottom)
  const fitWidth=narrow ? width-64 : width-202
  scale=Math.min(available/143,fitWidth/122) * zoom/(1+.38*spread)
  root.rotation.set(pitch*degrees,yaw*degrees,0,'XYZ')
  const centre=new T.Vector3()
  if(isolated && selection){
    const m=meshes[selection]
    const sphere=m.geometry.boundingSphere
    scale*=Math.min(3,52/sphere.radius)
    centre.copy(sphere.center).add(m.position).applyQuaternion(root.quaternion)
  }
  root.position.set(0,(bottom-top)/2/scale,0).sub(centre)
  root.scale.setScalar(1)
  camera.position.set(0,0,height/(2*scale*Math.tan(camera.fov*degrees/2)))
  camera.updateMatrixWorld()
  scene.updateMatrixWorld()
  renderer.render(scene,camera)
  updateLabels(narrow)
}
function updateLabels(narrow) {
  const spots=showLabels?anchors(scene,camera,width,height):{}
  const ids=selection ? [selection] : initialLabels.filter(id=>spots[id])
  if (!selection && ids.length<3) {
    for (const id in meshes) if (spots[id] && !ids.includes(id) && ids.length<4) ids.push(id)
  }
  const sides=[[],[]]
  const cx=width/2
  let lines=''
  for (const [id,b] of buttons) {
    b.hidden=true
    if (!showLabels || !ids.includes(id) || !meshes[id].visible) continue
    if (!selection && narrow && ['patellar','fibula'].includes(id)) continue
    const point=spots[id]
    if (!point) continue
    if (point.x<4 || point.x>width-4 || point.y<12 || point.y>height-65) continue
    sides[+(id==="tibia" && !selection ? point.x>cx+scale*18 : point.x>cx)].push({id,point,b})
  }
  sides.forEach((items,right)=>{
    items.sort((a,b)=>a.point.y-b.point.y)
    const spacing=narrow?35:51
    const min=narrow?80:30
    const max=height-(height<450?63:narrow?104:120)
    let prev=min-spacing
    items.forEach(({id,b,point:{x,y}},idx)=>{
      const dy=(narrow&&id==='femur')?-51:narrow&&id==='lateral'?-32:idx===0?-23:idx===items.length-1?24:0
      const ty=clamp(y+dy,prev+spacing,max-(items.length-1-idx)*spacing)
      if (ty>max || ty<min) return
      b.hidden=false
      b.setAttribute('aria-pressed',selection===id)
      const dir=right?1:-1
      const limit=right?width-b.offsetWidth-(narrow?(ty>height-286?62:10):84):b.offsetWidth+(narrow?10:100)
      const edge=cx+dir*Math.max(Math.abs(x-cx)+37,Math.min(width*.33,scale*(62+spread*25)+22))
      const tx=right?Math.min(edge,limit):Math.max(edge,limit)
      if (narrow && right && ty>height-276 && b.offsetWidth>95 && !selection){b.hidden=true;return}
      b.style.left=Math.round(tx-(right?0:b.offsetWidth))+'px'
      b.style.top=Math.round(ty-b.offsetHeight/2)+'px'
      const bend=x+(tx-x)*.42
      const colour=layers[parts[id][1]][1]
      lines+=`<path d="M${x} ${y}L${bend} ${ty}H${tx}" stroke="#aec7d9" stroke-opacity=".78" stroke-width="1.1" fill="none"/><circle cx="${x}" cy="${y}" r="7" fill="#0b192c99" stroke="${colour}" stroke-opacity=".7"/><circle cx="${x}" cy="${y}" r="3.4" fill="${colour}"/>`
      prev=ty
    })
  })
  guides.innerHTML=lines
}

function bindNavigation(select, updateView) {
  const points=new Map()
  let travel=0,pinch=0
  function rotate(dx,dy) {
    yaw=(yaw+dx)%360
    pitch=clamp(pitch+dy,-89,89)
    updateView()
    draw()
  }
  canvas.onpointerdown=e=>{
    if(e.button!==0) return
    canvas.setPointerCapture(e.pointerId)
    points.set(e.pointerId,e)
    if(points.size===1)travel=0
    else travel=20
  }
  canvas.onpointermove=e=>{
    const prev=points.get(e.pointerId)
    if(!prev)return
    const dx=e.clientX-prev.clientX,dy=e.clientY-prev.clientY
    points.set(e.pointerId,e)
    travel+=Math.hypot(dx,dy)
    if(points.size===1&&travel<4)return
    if(points.size===1)rotate(dx*.39,dy*.39)
    else {
      const [a,b]=points.values()
      const d=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)
      if(pinch)magnify(d/pinch)
      pinch=d
    }
  }
  canvas.onpointerup=e=>{
    if(!points.has(e.pointerId))return
    points.delete(e.pointerId)
    pinch=0
    if(travel>=5 || points.size) return
    const r=canvas.getBoundingClientRect()
    hit.setFromCamera(new T.Vector2((e.clientX-r.left)/width*2-1,1-(e.clientY-r.top)/height*2),camera)
    const [pick]=hit.intersectObjects(Object.values(meshes).filter(m=>m.visible),false)
    select(pick?.object.name||null)
  }
  canvas.onlostpointercapture=canvas.onpointercancel=e=>{points.delete(e.pointerId);pinch=0}
  canvas.addEventListener('wheel',e=>{
    e.preventDefault()
    magnify(Math.exp(-clamp(e.deltaY,-100,100)*.0016))
  },{passive:false})
  canvas.onkeydown=e=>{
    const arrows={ArrowUp:[0,-8],ArrowDown:[0,8],ArrowLeft:[-10,0],ArrowRight:[10,0]}
    if (arrows[e.key]) rotate(...arrows[e.key])
    else if (['+','=','-'].includes(e.key)) magnify(e.key==='-'?1/1.16:1.16)
    else if(e.key==='Home') document.querySelector('#reset').click()
    else return
    e.preventDefault()
  }
}
