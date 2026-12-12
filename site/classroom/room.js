import { atlasPlates } from './plates.js'

const TAU = Math.PI * 2

// Architectural finishes are generated locally and shared by all instances.
function drawing(width, height, paint) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  paint(canvas.getContext('2d'), width, height)
  return canvas
}

function randomSequence(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
}

function walnut() {
  return drawing(256, 512, (ctx, width, height) => {
    const rand = randomSequence(71)
    ctx.fillStyle = '#795344'
    ctx.fillRect(0, 0, width, height)
    for (let i = 0; i < 1350; i++) {
      const x = rand() * width
      const phase = rand() * TAU
      ctx.beginPath()
      ctx.moveTo(x, 0)
      for (let y = 0; y <= height; y += 16) {
        ctx.lineTo(x + Math.sin(phase + y * .014) + .6 * Math.sin(y * .006), y)
      }
      ctx.strokeStyle = rand() < .53 ? 'rgba(35,22,22,.105)' : 'rgba(212,152,107,.12)'
      ctx.lineWidth = rand() * 1.3 + .2
      ctx.stroke()
    }
  })
}

function terrazzo() {
  return drawing(384, 384, (ctx, width, height) => {
    ctx.fillStyle = '#334248'
    ctx.fillRect(0, 0, width, height)
    const rand = randomSequence(812)
    for (let i = 0; i < 8000; i++) {
      const x = rand() * width, y = rand() * height, size = rand() * 1.25
      ctx.fillStyle = rand() < .52 ? 'rgba(203,208,191,.16)' : 'rgba(15,31,36,.48)'
      ctx.fillRect(x, y, size, size * 1.65)
    }
    ctx.fillStyle = '#24353a'
    ctx.fillRect(0, 0, 1.5, height)
    ctx.fillRect(0, 0, width, 1.5)
  })
}

function teachingPlate(index) {
  return drawing(640, 512, (ctx, w, h) => {
    const upper = index === 0
    const surface = ctx.createLinearGradient(0, 0, w, h)
    surface.addColorStop(0, '#284645')
    surface.addColorStop(1, '#162e33')
    ctx.fillStyle = surface
    ctx.fillRect(0, 0, w, h)

    ctx.strokeStyle = '#86b6b11c'
    ctx.lineWidth = 1
    for (let x = 30; x < w - 30; x += 22) {
      ctx.beginPath(); ctx.moveTo(x, 101); ctx.lineTo(x, h - 34); ctx.stroke()
    }
    for (let y = 102; y < h - 33; y += 22) {
      ctx.beginPath(); ctx.moveTo(29, y); ctx.lineTo(w - 30, y); ctx.stroke()
    }
    ctx.fillStyle = '#b4d4cb'
    ctx.font = '500 19px sans-serif'
    ctx.fillText('KNEE   /   SURFACE ANATOMY', 34, 47)
    ctx.font = '400 26px sans-serif'
    ctx.fillStyle = '#e0ece6'
    ctx.fillText(upper ? 'Anterior view' : 'Tibial plateau', 33, 83)
    ctx.fillStyle = '#72918b'
    ctx.fillRect(32, 99, 575, 1)

    ctx.save()
    ctx.translate(upper ? 94 : 47, upper ? 96 : 64)
    ctx.scale(upper ? 1.62 : 1.94, upper ? 1.62 : 1.94)
    for (const [name, path] of atlasPlates[index]) {
      const outline = new Path2D(path)
      const soft = !['femur', 'tibia', 'fibula', 'patella'].includes(name)
      ctx.fillStyle = soft ? '#44666a' : '#365250'
      ctx.strokeStyle = soft ? '#7fbab3' : '#c2d4ba'
      ctx.lineWidth = soft ? .85 : 1.2
      ctx.fill(outline)
      ctx.stroke(outline)
    }
    ctx.restore()
    ctx.strokeStyle = '#9bb1a2'
    ctx.lineWidth = 1.6
    const points = upper ? [[281,204,229,186],[292,291,223,299],[347,365,430,381]] :
      [[246,281,170,258],[365,301,454,292]]
    for (const [x,y,ex,ey] of points) {
      ctx.beginPath()
      ctx.moveTo(x,y); ctx.lineTo(ex,ey); ctx.lineTo(ex + (ex < x ? -40 : 40),ey)
      ctx.stroke()
      ctx.fillStyle = '#c2d4ba'
      ctx.beginPath(); ctx.arc(x,y,2.5,0,TAU); ctx.fill()
    }
    ctx.fillStyle = '#aac1b8'
    ctx.font = '14px monospace'
    ctx.fillText('SPL KNEE ATLAS', 34, h - 17)
  })
}

function chalkboard() {
  return drawing(1280, 784, (ctx,w,h) => {
    const light = ctx.createRadialGradient(w*.47,h*.23,18,w*.53,h*.35,w*.65)
    light.addColorStop(0,'#3f6264')
    light.addColorStop(.58,'#2f4c4f')
    light.addColorStop(1,'#213a41')
    ctx.fillStyle=light
    ctx.fillRect(0,0,w,h)
    const rand=randomSequence(1519)
    for(let i=0;i<3900;i++){
      ctx.fillStyle=rand()<.54?'rgba(184,218,205,.04)':'rgba(5,20,27,.08)'
      const length=1+rand()**5*39
      ctx.fillRect(rand()*w,rand()*h,length,rand()*1.45+.3)
    }
    // Painted above the boards, as it would be in a teaching theatre.
    ctx.font='600 29px sans-serif'
    const sign='ANATOMY LAB'
    let advance=0
    for(const letter of sign) advance+=ctx.measureText(letter).width+5
    let x=(w-advance)/2
    ctx.fillStyle='#a1bdb7'
    for(const letter of sign){
      ctx.fillText(letter,x,91)
      x+=ctx.measureText(letter).width+5
    }
  })
}

function projectionSurface() {
  return drawing(768, 768, (ctx,w,h) => {
    const centre = w / 2
    const disk = ctx.createRadialGradient(centre,centre,0,centre,centre,centre)
    disk.addColorStop(0,'#345259')
    disk.addColorStop(.32,'#30494f')
    disk.addColorStop(.83,'#26383e')
    disk.addColorStop(1,'#3c5054')
    ctx.fillStyle = disk
    ctx.fillRect(0,0,w,h)
    for (const [radius,opacity] of [[134,.15],[234,.17],[312,.32],[342,.46],[363,.27]]) {
      ctx.strokeStyle = 'rgba(150,198,191,' + opacity + ')'
      ctx.lineWidth = 2
      ctx.beginPath(); ctx.arc(centre,centre,radius,0,TAU); ctx.stroke()
    }
    ctx.save()
    ctx.translate(centre,centre)
    for (let i=0;i<160;i++) {
      const major = i%10===0
      ctx.strokeStyle = major ? '#99bbb6' : '#507579'
      ctx.lineWidth = major ? 2.2 : 1.3
      ctx.beginPath();ctx.moveTo(0, 325);ctx.lineTo(0,major?340:332);ctx.stroke()
      ctx.rotate(TAU / 160)
    }
    ctx.restore()
  })
}

function materialTexture(T, canvas, repeat) {
  const texture = new T.CanvasTexture(canvas)
  texture.colorSpace = T.SRGBColorSpace
  texture.anisotropy = 4
  if (repeat) {
    texture.wrapS = T.RepeatWrapping
    texture.wrapT = T.RepeatWrapping
    texture.repeat.set(...repeat)
  }
  return texture
}

// Room furniture, trim and walls are fixed. Batch by finish so that the room
// costs a few dozen draws even with two eyes and numerous acoustic slats.
function architecture(T, parent) {
  const batches = new Map()
  const transform = new T.Object3D()
  const vector = new T.Vector3()
  const normals = new T.Matrix3()
  const cube = new T.BoxGeometry()
  function add(geometry, material, position, scale=[1,1,1], rotation=[0,0,0]) {
    let batch = batches.get(material)
    if (!batch) {
      batch = {position:[],normal:[],uv:[]}
      batches.set(material,batch)
    }
    transform.position.fromArray(position)
    transform.scale.fromArray(scale)
    transform.rotation.set(...rotation)
    transform.updateMatrix()
    normals.getNormalMatrix(transform.matrix)
    const p=geometry.attributes.position, n=geometry.attributes.normal, uv=geometry.attributes.uv
    const index=geometry.index
    const length=index?index.count:p.count
    for(let i=0;i<length;i++) {
      const j=index?index.getX(i):i
      vector.fromBufferAttribute(p,j).applyMatrix4(transform.matrix)
      batch.position.push(vector.x,vector.y,vector.z)
      vector.fromBufferAttribute(n,j).applyNormalMatrix(normals)
      batch.normal.push(vector.x,vector.y,vector.z)
      batch.uv.push(uv.getX(j),uv.getY(j))
    }
  }
  function box(material,x,y,z,w,h,d,rotation) { add(cube,material,[x,y,z],[w,h,d],rotation) }
  function cylinder(material,upper,lower,height,x,y,z,segments=72) {
    const geometry=new T.CylinderGeometry(upper,lower,height,segments)
    add(geometry,material,[x,y,z]); geometry.dispose()
  }
  function finish() {
    for (const [material,arrays] of batches) {
      const geometry = new T.BufferGeometry()
      for (const [name,list] of Object.entries(arrays)) {
        geometry.setAttribute(name,new T.Float32BufferAttribute(list,name==='uv'?2:3))
      }
      geometry.computeBoundingSphere()
      const mesh = new T.Mesh(geometry,material)
      parent.add(mesh)
    }
    cube.dispose()
  }
  return {add,box,cylinder,finish}
}

export function makeRoom(T) {
  const room = new T.Group()
  room.name = 'Anatomy classroom'
  const {box,cylinder,add,finish} = architecture(T,room)
  const finishMat = (color,roughness=.8,metalness=.04,extra={}) =>
    new T.MeshStandardMaterial({color,roughness,metalness,...extra})
  const luminous = color => new T.MeshBasicMaterial({color})
  const petrol = finishMat('#22363b')
  const plaster = finishMat('#52666b')
  const wall = finishMat('#33484b')
  const dark = finishMat('#22343e',.55,.1)
  const nickel = finishMat('#6d7d7e',.48,.37)
  const steel = finishMat('#526974',.43,.21)
  const cushion = finishMat('#446169',.86)
  const wood = finishMat('#fff8ef',.57,.03,{map:materialTexture(T,walnut())})
  const cyan = luminous('#82e6d8')
  const dimCyan = luminous('#3b7d7c')
  const warm = luminous('#ffe3ad')

  const rearZ = -3.9, ceiling = 3.65
  const floorMat = finishMat('#d5e0e1',.85,.055,{map:materialTexture(T,terrazzo(),[10,12])})
  add(new T.PlaneGeometry(8.8,10.2),floorMat,[0,0,.43],[1,1,1],[-Math.PI/2,0,0])
  box(wall,0,ceiling/2,rearZ,8.8,ceiling,.12)
  box(wall,-4.35,ceiling/2,.5,.13,ceiling,9)
  box(wall,4.35,ceiling/2,.5,.13,ceiling,9)
  box(plaster,0,ceiling,.55,8.8,.09,9)
  box(petrol,0,1.82,5.,8.8,3.65,.1)

  // Low skirting and deep head rails connect the walls in the headset view.
  for(const y of [.17,3.38]) {
    box(dark,0,y,rearZ+.085,8.7,y<1?.33:.23,.07)
    for(const side of [-1,1]) box(dark,side*4.25,y,.5,.1,y<1?.33:.23,8.6)
  }
  box(dark,0,1.73,rearZ+.08,4.15,2.78,.08)
  box(petrol,0,1.77,rearZ+.14,4.04,2.63,.06)
  const slate = finishMat('#f3fffe',.94,.01,{map:materialTexture(T,chalkboard())})
  add(new T.PlaneGeometry(4.02,2.6),slate,[0,1.77,rearZ+.173])
  // The rear chalk rail stays legible beyond the specimen.
  box(steel,0,.71,rearZ+.23,3.96,.035,.15)
  box(dark,0,.54,rearZ+.14,4.02,.26,.08)

  for(const side of [-1,1]) {
    const centre=side*3.18
    box(dark,centre,1.78,rearZ+.09,2.02,3.15,.14)
    for(let i=0;i<33;i++){
      box(wood,centre+(i-16)*.062,1.78,rearZ+.17,.039,3.15,.07)
    }
    const sconceX=side*2.22
    box(dark,sconceX,1.88,rearZ+.24,.14,2.36,.12)
    box(nickel,sconceX,1.88,rearZ+.314,.053,2.1,.024)
    box(warm,sconceX,1.88,rearZ+.331,.022,2.02,.012)
    const lamp=new T.PointLight('#ffbd86',2.35,2.4,1.7)
    lamp.position.set(sconceX,1.94,rearZ+.53)
    room.add(lamp)

    // Wall-mounted atlas plates with readable outlines and printed captions.
    const boardX=side*1.48
    const panelHeight=1.15,panelWidth=1.44,boardY=1.95
    box(dark,boardX,boardY,rearZ+.22,panelWidth+.075,panelHeight+.075,.085)
    box(nickel,boardX,boardY,rearZ+.263,panelWidth+.028,panelHeight+.028,.016)
    const plate = materialTexture(T,teachingPlate(side<0?0:1))
    const surface = new T.MeshBasicMaterial({map:plate})
    add(new T.PlaneGeometry(panelWidth,panelHeight),surface,[boardX,boardY,rearZ+.278])

    // Translucent high side windows sit above the cabinets.
    for(let i=0;i<6;i++){
      const z=-3.19+i*1.31
      box(dark,side*4.23,2.54,z,.13,1.42,1.19)
      box(plaster,side*4.154,2.52,z,.035,1.26,1.07)
      box(steel,side*4.12,2.86,z,.046,.025,1.08)
      box(dark,side*4.14,.61,z,.29,.88,1.18)
      box(wood,side*3.985,.64,z,.037,.73,1.12)
      box(nickel,side*3.951,.78,z,.029,.023,.18)
    }
    box(steel,side*4.02,1.085,.12,.6,.045,8.1)
  }

  // Suspension and blades under the ceiling give the room its scale at eye level.
  for (const z of [-3.15,-1.66,.02,1.76,3.54]) {
    box(petrol,0,3.49,z,8.52,.19,.105)
    for (const side of [-1,1]) {
      box(dark,side*2.78,3.383,z,.85,.034,.13)
      box(warm,side*2.78,3.363,z,.74,.012,.067)
    }
  }

  // A rounded seat shell formed from a pressed plywood blank. Geometry is
  // created once per shape and then merged with the bench's other finishes.
  function roundedBlock(w,h,d,radius) {
    const shape = new T.Shape()
    const left=-w/2, right=w/2, top=-d/2, bottom=d/2, r=radius
    shape.moveTo(left+r,top)
    shape.lineTo(right-r,top)
    shape.quadraticCurveTo(right,top,right,top+r)
    shape.lineTo(right,bottom-r)
    shape.quadraticCurveTo(right,bottom,right-r,bottom)
    shape.lineTo(left+r,bottom)
    shape.quadraticCurveTo(left,bottom,left,bottom-r)
    shape.lineTo(left,top+r)
    shape.quadraticCurveTo(left,top,left+r,top)
    const mesh = new T.ExtrudeGeometry(shape,{
      depth:h*.65,bevelEnabled:true,bevelSize:h*.16,bevelThickness:h*.16,
      bevelSegments:2,curveSegments:4
    })
    mesh.translate(0,0,-h*.325)
    mesh.rotateX(-Math.PI/2)
    return mesh
  }
  const chairSeat = roundedBlock(.466,.062,.375,.063)
  const seatPad = roundedBlock(.456,.049,.364,.059)
  const chairBack = roundedBlock(.479,.023,.261,.061)
  const backPad = roundedBlock(.466,.025,.248,.054)
  const desk = roundedBlock(1.87,.06,.32,.055)

  // Two short tiers of writing benches face the stage from either side.
  function seating(side, back) {
    const angle=side*(back?.22:.52)
    const cx=side*(back?2.10:2.45), cz=back?-2.46:-.84
    const rise=back?.26:0
    function relative(material,dx,y,dz,w,h,d,tilt=0) {
      const x=cx+dx*Math.cos(angle)+dz*Math.sin(angle)
      const z=cz-dx*Math.sin(angle)+dz*Math.cos(angle)
      box(material,x,y+rise,z,w,h,d,[tilt,angle,0])
    }
    function curved(material,geometry,dx,y,dz,pitch=0) {
      const displaced=[cx+dx*Math.cos(angle)+dz*Math.sin(angle),y+rise,cz-dx*Math.sin(angle)+dz*Math.cos(angle)]
      const rotation=new T.Euler(pitch,angle,0,'YXZ')
      // Use a fixed XYZ transform for the batching function.
      rotation.reorder('XYZ')
      add(geometry,material,displaced,[1,1,1],[rotation.x,rotation.y,rotation.z])
    }
    if(back) relative(petrol,0,-.14,-.06,2.05,.28,1.28)
    curved(wood,desk,0,.858,.29)
    relative(steel,0,.811,.28,1.81,.028,.29)
    relative(dark,0,.65,.18,1.72,.3,.046)
    for(const x of [-.68,.68])relative(steel,x,.4,.23,.042,.80,.082)
    for(const x of [-.61,0,.61]){
      relative(steel,x,.25,-.29,.055,.47,.055)
      relative(dark,x,.034,-.26,.31,.04,.32)
      curved(wood,chairSeat,x,.49,-.30)
      curved(cushion,seatPad,x,.532,-.29)
      for(const dx of [-.154,.154])relative(steel,x+dx,.68,-.502,.024,.38,.025)
      curved(wood,chairBack,x,.833,-.505,Math.PI/2-.13)
      curved(cushion,backPad,x,.833,-.481,Math.PI/2-.13)
    }
  }
  for(const side of [-1,1]) {
    seating(side,true)
    seating(side,false)
  }

  // Machined specimen table. Thin illuminated seams reveal its concentric tiers.
  cylinder(dark,.506,.565,.065,0,.044,0)
  cylinder(steel,.477,.501,.085,0,.119,0)
  cylinder(petrol,.395,.45,.51,0,.402,0)
  for(let i=0;i<64;i++){
    const theta=i*TAU/64
    box(dark,.423*Math.sin(theta),.398,.423*Math.cos(theta),.012,.45,.042,[0,theta,0])
  }
  cylinder(nickel,.435,.399,.04,0,.675,0)
  cylinder(dark,.667,.438,.17,0,.78,0)
  cylinder(steel,.711,.665,.03,0,.882,0)
  cylinder(dark,.718,.71,.055,0,.924,0)
  cylinder(cyan,.719,.719,.009,0,.956,0)
  cylinder(steel,.728,.719,.047,0,.984,0)
  cylinder(dark,.711,.728,.035,0,1.025,0)
  const surface = materialTexture(T,projectionSurface())
  const dial = finishMat('#eafbf9',.51,.22,{map:surface})
  add(new T.CircleGeometry(.706,96),dial,[0,1.044,0],[1,1,1],[-Math.PI/2,0,0])

  const ring=new T.TorusGeometry(.632,.0028,5,112)
  add(ring,dimCyan,[0,1.047,0],[1,1,1],[-Math.PI/2,0,0])
  for(let i=0;i<4;i++){
    const angle=TAU*i/4+.30
    const scaleMark=new T.TorusGeometry(.642,.004,5,14,.33)
    add(scaleMark,cyan,[0,1.048,0],[1,1,1],[-Math.PI/2,0,angle])
    scaleMark.dispose()
  }
  finish()

  // Diffuse contact shadows and a soft pool of colour under the specimen
  // give a soft elevation cue while avoiding realtime shadow-map passes.
  function shadow(x,y,z,width,depth,opacity,colour='#000') {
    const texture=materialTexture(T,drawing(128,128,(ctx)=>{
      const gradient=ctx.createRadialGradient(64,64,1,64,64,62)
      gradient.addColorStop(0,colour)
      gradient.addColorStop(.45,colour)
      gradient.addColorStop(1,'rgba(0,0,0,0)')
      ctx.fillStyle=gradient;ctx.fillRect(0,0,128,128)
    }))
    const mesh=new T.Mesh(new T.PlaneGeometry(width,depth),new T.MeshBasicMaterial({
      map:texture,transparent:true,opacity,depthWrite:false
    }))
    mesh.rotation.x=-Math.PI/2
    mesh.position.set(x,y,z)
    room.add(mesh)
  }
  shadow(0,.009,0,2.07,1.8,.65)
  shadow(0,1.047,0,.79,.57,.51)
  for (const side of [-1,1]) shadow(side*2.32,.007,-.81,2.52,1.25,.51)

  room.add(new T.HemisphereLight('#d3e2ee','#718083',1.17))
  const key = new T.DirectionalLight('#ffe3ca',1.26)
  key.position.set(-2.6,4.7,1.7)
  room.add(key)
  const rim = new T.DirectionalLight('#91c0c7',1.1)
  rim.position.set(2.1,2.5,-2.2)
  room.add(rim)
  const pool = new T.PointLight('#b6dbec',6.0,5.5,1.9)
  pool.position.set(-.34,2.71,.91)
  room.add(pool)
  return room
}
