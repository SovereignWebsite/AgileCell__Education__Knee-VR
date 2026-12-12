import * as T from './vendor/three-0.180.0.js'
import {layers, parts} from './anatomy.js'

const vertexShader = `
  attribute vec4 color;
  varying vec3 N, P, V;
  varying float exposure;
  #ifdef ATLAS_FINDING
    attribute float findingWeight;
    varying float finding;
  #endif
  void main(){
    N = normalize(normalMatrix * normal);
    P = position;
    V = -(modelViewMatrix * vec4(position,1.)).xyz;
    exposure = color.r;
    #ifdef ATLAS_FINDING
      finding = findingWeight;
    #endif
    gl_Position = projectionMatrix * vec4(-V,1.);
  }
`

// Studio lighting in camera space. The texture follows each surface as it rotates.
const fragmentShader = `
  varying vec3 N, P, V;
  varying float exposure;
  #ifdef ATLAS_FINDING
    varying float finding;
    uniform float findingOpacity;
    uniform vec3 findingTint;
  #endif
  uniform vec3 tint;
  uniform float bone, strand, focus, shade, reveal;
  float hash(vec3 p){
    p = fract(p * .1031);
    p += dot(p, p.yzx + 33.33);
    return fract((p.x + p.y) * p.z);
  }
  float noise(vec3 p){
    vec3 i=floor(p), f=fract(p);
    f=f*f*(3.-2.*f);
    vec2 e=vec2(0,1);
    return mix(mix(mix(hash(i),hash(i+e.yxx),f.x),
                   mix(hash(i+e.xyx),hash(i+e.yyx),f.x),f.y),
               mix(mix(hash(i+e.xxy),hash(i+e.yxy),f.x),
                   mix(hash(i+e.xyy),hash(i+e.yyy),f.x),f.y),f.z);
  }
  void main() {
    vec3 n=normalize(N), v=normalize(V);
    vec3 key=normalize(vec3(-.62,.83,.65));
    vec3 edge=normalize(vec3(.92,.42,-.45));
    vec3 fill=normalize(vec3(.73,-.28,.64));
    vec3 q=mix(P,vec3(P.x*2.5,P.y*.16,P.z*2.5),strand);
    float fine=noise(q*3.4)-.5;
    float grain=noise(q*1.34)-.5;
    float mottling=noise(q*.32)-.5;
    float bump=.028+.048*bone+.055*strand;
    n=normalize(n+bump*vec3(fine,grain,mottling));
    float lambert=max(0.,dot(n,key));
    float rim=pow(1.-max(0.,dot(n,v)),3.);
    float spec=pow(max(0.,dot(normalize(v+key),n)),mix(48.,17.,bone));
    float ao=mix(.27,1.,pow(max(.0,exposure),.76));
    ao=mix(ao,1.,reveal*.46);
    vec3 lit=tint*(vec3(.36,.36,.42)+vec3(.70,.68,.62)*lambert+
            vec3(.20,.245,.32)*max(0.,dot(n,fill)));
    lit+=vec3(.65,.88,1.)*(.58*pow(max(dot(edge,n),0.),2.)+.21*rim);
    lit+=vec3(1.,.99,.96)*spec*(.38-.235*bone-.12*strand);
    lit*=1.+(.15*fine+.11*grain+.10*mottling)*(.22+.78*bone+.52*strand);
    lit*=mix(vec3(.96,.90,.89),vec3(1.),ao)*ao;
    lit+=vec3(.12,.62,.60)*focus*(.4+rim);
    lit*=shade;
    #ifdef ATLAS_FINDING
      vec3 red=findingTint*(.74+.26*lambert);
      lit=mix(lit,red,finding*findingOpacity);
    #endif
    gl_FragColor=vec4(lit,1.);
  }
`

export function surface(id) {
  const layer = parts[id][1]
  const uniform = value => ({value})
  return new T.ShaderMaterial({vertexShader, fragmentShader, uniforms:{
    tint: uniform(new T.Color(layers[layer][1]).convertLinearToSRGB()),
    bone: uniform(+(layer === 'bones')),
    strand: uniform(+['ligaments','tendons'].includes(layer)),
    focus: uniform(0), shade: uniform(1), reveal: uniform(0)
  }})
}

// Store the teaching overlay in rest-pose vertex coordinates. It then bends
// with the tissue and participates in the surface's normal depth testing.
export function markSurfaceRegion(mesh, vertex, radii, opacity) {
  const positions = mesh.userData.original
  const centre = vertex * 3
  const weights = new Float32Array(positions.length / 3)
  for (let j = 0; j < weights.length; j++) {
    const i = j * 3
    const distance = Math.hypot((positions[i] - positions[centre]) / radii[0],
      (positions[i+1] - positions[centre+1]) / radii[1], (positions[i+2] - positions[centre+2]) / radii[2])
    const edge = Math.max(0, Math.min(1, (1 - distance) / .68))
    weights[j] = edge * edge * (3 - 2 * edge)
  }
  mesh.geometry.setAttribute('findingWeight', new T.BufferAttribute(weights, 1))
  mesh.material.defines.ATLAS_FINDING = 1
  mesh.material.uniforms.findingOpacity = opacity
  mesh.material.uniforms.findingTint = {value:new T.Vector3(.98,.115,.165)}
  mesh.material.needsUpdate = true
}

export async function loadModel(root) {
  const {scene} = await new T.GLTFLoader().loadAsync('../assets/models/knee.glb')
  const meshes = {}
  for (const id of Object.keys(parts)) {
    const mesh = scene.getObjectByName(id)
    mesh.geometry.scale(1000,1000,1000)
    mesh.geometry.computeVertexNormals()
    mesh.material = surface(id)
    mesh.userData.original = mesh.geometry.attributes.position.array.slice()
    root.add(mesh)
    meshes[id] = mesh
  }
  return meshes
}

// Illustrative hinge only. Weight connecting bands gradually from top to bottom.
// No force, contact, diagnostic measurement or patient-specific motion is simulated.
export function pose(meshes, angle, spread) {
  const a = angle * Math.PI/180
  const c=Math.cos(a), s=Math.sin(a)
  const pc=Math.cos(.65*a), ps=Math.sin(.65*a)
  const offsets = {femur:[0,27,0], patella:[0,9,30], kneecap:[0,9,21],
    tibia:[0,-28,0],fibula:[13,-28,0],patellar:[0,-8,25],femoral:[0,12,0],
    outer:[0,-12,0],inner:[0,-12,0],lateral:[9,0,0],medial:[-9,0,0],
    mcl:[-15,0,0],lcl:[14,0,0],biceps:[20,0,-8],popliteus:[12,0,-14]}
  for (const [id,mesh] of Object.entries(meshes)) {
    const {geometry:g,userData} = mesh
    const coords = g.attributes.position, rest = userData.original
    const [x,y,z] = offsets[id] || [0,0,0]
    const weighted = ['lcl','mcl','acl','pcl','biceps','popliteus','patellar'].includes(id)
    const kneecap = ['patella','kneecap'].includes(id)
    const lower = ['tibia','fibula','medial','lateral','inner','outer'].includes(id)
    mesh.position.set(x*spread,y*spread,z*spread)
    if (userData.angle === angle) continue
    userData.angle = angle
    if (!weighted && !lower && !kneecap) continue
    const bottom={acl:-14,pcl:-25,patellar:-48,biceps:-39}[id]??-33
    for (let i=0; i<rest.length; i+=3) {
      const h=rest[i+1], d=rest[i+2]
      const shinY=h*c-(d+18)*s, shinZ=h*s+(d+18)*c-18
      const capY=h*pc-d*ps+2*s, capZ=h*ps+d*pc-13*(1-c)
      let py=lower?shinY:capY, pz=lower?shinZ:capZ
      if (weighted) {
        // Blend relative to the attachment regions instead of bending
        // the middle of every band around the joint axis.
        const patellar=id==='patellar'
        const top=patellar?10:id==='biceps'?28:6
        const t=Math.max(0,Math.min(1,(top-h)/(top-bottom)))
        const dh=bottom*(c-1)-(d+18)*s
        const dd=bottom*s+(d+18)*(c-1)
        py=h+t*dh+(patellar?(1-t)*(top*(pc-1)-d*ps+2*s):0)
        pz=d+t*dd+(patellar?(1-t)*(top*ps+d*(pc-1)-13*(1-c)):0)
      }
      coords.array[i+1]=py
      coords.array[i+2]=pz
    }
    coords.needsUpdate=true
    g.computeVertexNormals()
    g.computeBoundingSphere()
    g.computeBoundingBox()
  }
}
