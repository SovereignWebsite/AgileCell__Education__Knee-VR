import {parts} from './anatomy.js'
import * as T from './vendor/three-0.180.0.js'

export function setupVR(app,button,modal,prepare,select){
  const {renderer,scene,root,meshes,resize}=app
  let supported=false,active=false
  const check=async()=>{
    try{ supported=!!renderer.xr && !!await navigator.xr?.isSessionSupported('immersive-vr') }
    catch{ supported=false }
    button.querySelector('span').textContent=supported?'Enter VR':'VR setup'
  }
  navigator.xr?.addEventListener('devicechange',check)
  check()
  button.onclick=async()=>{
    if(!supported){
      modal('Using a headset',`<p>This browser has no immersive VR session available. You can explore the same 3D model here.</p>
      <ol><li>Open this HTTPS page directly in a WebXR headset browser, or connect a headset to a compatible browser.</li><li>Choose the layers you want, then select <strong>Enter VR</strong> when it appears.</li><li>Point and press the trigger to identify a part. Hold the grip and turn your controller to rotate the knee. Use the headset menu to exit.</li></ol>
      <button class="primary" type="button" id="checkVR">Check again</button>`)
      document.getElementById('checkVR').onclick=async()=>{
        await check()
        if(supported)document.getElementById('popup').close()
        else document.getElementById('checkVR').textContent='No headset detected. Retry'
      }
      return
    }
    if(active)return
    let session
    try {
      prepare()
      session=await navigator.xr.requestSession('immersive-vr')
      active=true
      const xrCamera=new T.PerspectiveCamera(60,1,.03,12)
      const savedRotation=root.quaternion.clone()
      const rig=new T.Group()
      scene.add(rig)
      renderer.xr.enabled=true
      renderer.xr.setReferenceSpaceType('local')
      root.position.set(0,0,-.87)
      root.scale.setScalar(.0038)
      scene.background=new T.Color('#101f2c')
      const sign=document.createElement('canvas')
      sign.width=1024
      sign.height=192
      const ctx=sign.getContext('2d'),map=new T.CanvasTexture(sign)
      map.colorSpace=T.SRGBColorSpace
      const card=new T.Mesh(new T.PlaneGeometry(.72,.135),new T.MeshBasicMaterial({map}))
      card.position.set(0,-.43,-.92)
      rig.add(card)
      function caption(title) {
        ctx.fillStyle='#071423'
        ctx.fillRect(0,0,1024,192)
        ctx.textAlign='center'
        ctx.fillStyle='#67eddb'
        ctx.font='bold 50px sans-serif'
        ctx.fillText(title,512,78)
        ctx.fillStyle='white'
        ctx.font='30px sans-serif'
        ctx.fillText('Trigger to identify   ·   Hold grip and turn to rotate',512,141)
        map.needsUpdate=true
      }
      caption('Left knee')
      let held=null
      const start=new T.Quaternion(),base=new T.Quaternion(),ray=new T.Raycaster()
      const disposers=[]
      session.addEventListener('end',()=>{
        renderer.setAnimationLoop(null)
        renderer.xr.enabled=false
        scene.background=null
        scene.remove(rig)
        disposers.forEach(f=>f())
        map.dispose()
        card.geometry.dispose()
        card.material.dispose()
        root.quaternion.copy(savedRotation)
        active=false
        queueMicrotask(resize)
      },{once:true})
      for(let i=0;i<2;i++){
        const controller=renderer.xr.getController(i)
        const line=new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(),new T.Vector3(0,0,-1.6)]),new T.LineBasicMaterial({color:0x65eedf}))
        controller.add(line)
        rig.add(controller)
        const listeners={
          squeezestart(){
            held=controller
            start.copy(held.quaternion).invert()
            base.copy(root.quaternion)
          },
          squeezeend(){if(held===controller)held=null},
          selectstart(){
            controller.updateWorldMatrix(true,false)
            ray.setFromXRController(controller)
            const [target]=ray.intersectObjects(Object.values(meshes).filter(m=>m.visible),false)
            const id=target?.object.name
            select(id||null)
            caption(id?parts[id][0]:'Left knee')
          }
        }
        for(const [event,f] of Object.entries(listeners))controller.addEventListener(event,f)
        disposers.push(()=>{
          for(const [event,f] of Object.entries(listeners))controller.removeEventListener(event,f)
          controller.remove(line)
          line.geometry.dispose()
          line.material.dispose()
        })
      }
      await renderer.xr.setSession(session)
      renderer.setAnimationLoop(()=>{
        if(held)root.quaternion.copy(held.quaternion).multiply(start).multiply(base)
        renderer.render(scene,xrCamera)
      })
    }catch{
      if(session)await session.end().catch(()=>{})
      active=false
      modal('VR session unavailable','<p>Check headset permissions and open the page directly in a WebXR browser. The desktop viewer remains available.</p>')
      check()
    }
  }
}
