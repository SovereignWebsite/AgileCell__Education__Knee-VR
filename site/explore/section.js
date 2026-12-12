import {parts, layers} from './anatomy.js'

const values={bones:143,ligaments:71,menisci:94,cartilage:204,tendons:62}
const mm=4

// Draw an anatomical section through the resting atlas mesh.
export function drawSection(scan,meshes,axis,position,highlights = null){
  const ctx=scan.getContext('2d')
  const x=axis===0?2:0, y=axis===1?2:1
  ctx.fillStyle='#03080e'
  ctx.fillRect(0,0,scan.width,scan.height)
  const tissues=new Set()
  const segments=[]
  for (const [id,m] of Object.entries(meshes)) {
    const g=m.geometry
    const lines=intersections(m.userData.original,g.index.array,axis,position,x,y,scan)
    if(!lines.length) continue
    const layer=parts[id][1]
    tissues.add(layers[layer][0])
    segments.push({lines,layer,highlighted:highlights?.has(id)})
  }
  // Draw the selected tissue last so its outline stays visible at shared borders.
  segments.sort((a,b)=>Number(!!a.highlighted)-Number(!!b.highlighted))
  for (const {lines,layer,highlighted} of segments) {
    const value=highlights?Math.round(values[layer]*.61):values[layer]
    const fill=highlighted?layers[layer][1]:`rgb(${value} ${value+4} ${value+10})`
    shade(scan,ctx,lines,fill,highlighted?'#fff6db':highlights?'#71848c':'#effaff')
  }
  return tissues
}

// Edges use a half-open interval so a vertex on the plane is counted once.
function intersections(p,indices,axis,cut,x,y,scan){
  const lines=[]
  for(let i=0;i<indices.length;i+=3){
    const a=indices[i]*3,b=indices[i+1]*3,c=indices[i+2]*3
    const ha=p[a+axis]>cut,hb=p[b+axis]>cut,hc=p[c+axis]>cut
    if(ha===hb && hb===hc) continue
    const line=[]
    function edge(u,v){
      const t=(cut-p[u+axis])/(p[v+axis]-p[u+axis])
      line.push(scan.width/2+mm*(p[u+x]+(p[v+x]-p[u+x])*t),
                scan.height/2-mm*(p[u+y]+(p[v+y]-p[u+y])*t))
    }
    if(ha!==hb)edge(a,b)
    if(hb!==hc)edge(b,c)
    if(ha!==hc)edge(a,c)
    lines.push(line)
  }
  return lines
}

// Even-odd scan conversion preserves gaps between separate loops.
function shade(scan,ctx,lines,fill,stroke){
  const rows=Array.from({length:scan.height},()=>[])
  ctx.beginPath()
  for(const [a,b,c,d] of lines){
    ctx.moveTo(a,b)
    ctx.lineTo(c,d)
    for(let j=Math.max(0,Math.ceil(Math.min(b,d)));j<Math.min(scan.height,Math.max(b,d));j++){
      rows[j].push(a+(j-b)*(c-a)/(d-b))
    }
  }
  ctx.fillStyle=fill
  rows.forEach((row,j)=>{
    row.sort((a,b)=>a-b)
    for(let k=1;k<row.length;k+=2)ctx.fillRect(row[k-1],j,row[k]-row[k-1],1)
  })
  ctx.strokeStyle=stroke
  ctx.lineWidth=2
  ctx.stroke()
}
