import * as T from './vendor/three-0.180.0.js'
import {drawSection} from './section.js'

const scan=document.getElementById('scan')
const plane=new T.Mesh(new T.PlaneGeometry(145,135),new T.MeshBasicMaterial({
  side:T.DoubleSide, color:0x54fff0, transparent:true, opacity:.21, depthWrite:false
}))
export function clearSlice(){ plane.removeFromParent() }
export function sliceAt({root,meshes},axis,position){
  if (!plane.parent) root.add(plane)
  plane.rotation.set(axis===1?Math.PI/2:0,axis===0?-Math.PI/2:0,0)
  plane.position.set(0,0,0).setComponent(axis,position)
  const tissues=drawSection(scan,meshes,axis,position)
  document.getElementById('sectionNames').textContent=tissues.size?[...tissues].join(' · '):'Outside the model'
}
