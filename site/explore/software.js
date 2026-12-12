import {Matrix4,Matrix3} from './vendor/three-0.180.0.js'

// Depth buffer for surface labels. When WebGL 2 is missing, the same pass
// can also paint a shaded view of the actual triangles on a 2D canvas.
function raster(scene,camera,w,h,pixels) {
  scene.updateMatrixWorld()
  camera.updateMatrixWorld()
  const pv=new Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
  const depth=new Float32Array(w*h), ids=new Uint8Array(w*h), names=['']
  const meshes=[]
  scene.traverseVisible(m=>{if(m.isMesh)meshes.push(m)})
  meshes.sort((a,b)=>Number(a.material.transparent)-Number(b.material.transparent))
  for(const mesh of meshes) {
    const {geometry:g,material}=mesh
    const overlay=material.transparent
    if(overlay && !pixels)continue
    const id=names.push(mesh.name)-1
    const index=g.index.array, p=g.attributes.position.array
    const matrix=new Matrix4().multiplyMatrices(pv,mesh.matrixWorld).elements
    const count=p.length/3,screen=new Float32Array(p.length)
    const light=pixels?new Float32Array(p.length):null
    const n=g.attributes.normal.array, ao=g.attributes.color
    const normal=new Matrix3().getNormalMatrix(new Matrix4().multiplyMatrices(camera.matrixWorldInverse,mesh.matrixWorld)).elements
    const u=material.uniforms
    const region=pixels && !overlay && u.findingOpacity?.value ? g.attributes.findingWeight.array : null
    for(let j=0;j<count;j++){
      const i=j*3,x=p[i],y=p[i+1],z=p[i+2],m=matrix
      const d=1/(m[3]*x+m[7]*y+m[11]*z+m[15])
      screen[i]=w*.5*(1+(m[0]*x+m[4]*y+m[8]*z+m[12])*d)
      screen[i+1]=h*.5*(1-(m[1]*x+m[5]*y+m[9]*z+m[13])*d)
      screen[i+2]=d
      if(pixels&&!overlay){
        const a=n[i],b=n[i+1],c=n[i+2],r=normal
        const vx=r[0]*a+r[3]*b+r[6]*c,vy=r[1]*a+r[4]*b+r[7]*c,vz=r[2]*a+r[5]*b+r[8]*c
        const length=Math.hypot(vx,vy,vz)||1
        const nx=vx/length,ny=vy/length,nz=vz/length
        const key=Math.max(0,-.51*nx+.68*ny+.53*nz)
        const rim=Math.max(0,.83*nx+.37*ny-.4*nz)
        const gloss=Math.max(0,-.29*nx+.39*ny+.87*nz)**28
        const brightness=(.3+.7*ao.getX(j)**.76)*u.shade.value*255
        const spec=.44*rim**2+.26*gloss
        const base=.40+.71*key+.21*Math.max(0,.72*nx-.28*ny+.64*nz)
        const tint=u.tint.value
        light[i]=brightness*(tint.r*base+spec)
        light[i+1]=brightness*(tint.g*base+spec+.23*u.focus.value)
        light[i+2]=brightness*(tint.b*(base+.064)+spec+.23*u.focus.value)
        if(region && region[j]){
          const weight=region[j]*u.findingOpacity.value
          const red=u.findingTint.value, illumination=255*(.74+.26*key)
          light[i]+=(red.x*illumination-light[i])*weight
          light[i+1]+=(red.y*illumination-light[i+1])*weight
          light[i+2]+=(red.z*illumination-light[i+2])*weight
        }
      }
    }
    for(let i=0;i<index.length;i+=3){
      const a=index[i]*3,b=index[i+1]*3,c=index[i+2]*3
      const ax=screen[a],ay=screen[a+1],bx=screen[b],by=screen[b+1],cx=screen[c],cy=screen[c+1]
      const det=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy)
      if((!overlay && det>=0)||det===0)continue
      const x0=Math.max(0,Math.ceil(Math.min(ax,bx,cx))),x1=Math.min(w-1,Math.floor(Math.max(ax,bx,cx)))
      const y0=Math.max(0,Math.ceil(Math.min(ay,by,cy))),y1=Math.min(h-1,Math.floor(Math.max(ay,by,cy)))
      for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
        const l=((by-cy)*(x-cx)+(cx-bx)*(y-cy))/det
        const m=((cy-ay)*(x-cx)+(ax-cx)*(y-cy))/det
        const r=1-l-m
        if(l<0||m<0||r<0)continue
        const z=l*screen[a+2]+m*screen[b+2]+r*screen[c+2],idx=y*w+x
        if(z<=depth[idx])continue
        depth[idx]=z
        ids[idx]=id
        if(!pixels)continue
        const k=idx*4
        if(overlay){
          const alpha=pixels[k+3]/255
          pixels[k]=pixels[k]*.78*alpha+19
          pixels[k+1]=pixels[k+1]*.78*alpha+56
          pixels[k+2]=pixels[k+2]*.78*alpha+53
          pixels[k+3]=alpha?255:185
        }else{
          for(let t=0;t<3;t++)pixels[k+t]=l*light[a+t]+m*light[b+t]+r*light[c+t]
          pixels[k+3]=255
        }
      }
    }
  }
  return {ids,names}
}

// Choose an interior pixel near the visible centroid. C-shaped menisci
// and overlapping bones make the geometric centre unreliable.
export function anchors(scene,camera,width,height){
  const w=Math.round(width/4),h=Math.round(height/4)
  const {ids,names}=raster(scene,camera,w,h)
  const centres=names.map(()=>({x:0,y:0,n:0,best:-Infinity}))
  for(let i=0;i<ids.length;i++)if(ids[i]){
    const item=centres[ids[i]]
    item.x+=i%w
    item.y+=Math.floor(i/w)
    item.n++
  }
  const out={}
  for(let i=0;i<ids.length;i++){
    const id=ids[i],item=centres[id]
    if(!id||item.n<6)continue
    const x=i%w,y=Math.floor(i/w)
    const targetY=item.y/item.n-(names[id]==='femur'?Math.sqrt(item.n)*.32:0)
    const dist=(item.x/item.n-x)**2+(targetY-y)**2
    let radius=0
    for(let t=1;t<=6;t++){
      if(ids[i-t]!==id||ids[i+t]!==id||ids[i-t*w]!==id||ids[i+t*w]!==id)break
      radius=t
    }
    const score=radius*14-dist
    if(score>item.best){
      item.best=score
      out[names[id]]={x:x*width/w,y:y*height/h}
    }
  }
  return out
}

export function softwareRenderer(canvas) {
  const ctx=canvas.getContext('2d')
  return {
    setPixelRatio(){},
    setSize(w,h){
      const ratio=Math.min(1.5,1250/Math.max(w,h))
      canvas.width=w*ratio
      canvas.height=h*ratio
    },
    render(scene,camera){
      const {width:w,height:h}=canvas
      const frame=ctx.createImageData(w,h)
      raster(scene,camera,w,h,frame.data)
      ctx.putImageData(frame,0,0)
    }
  }
}
