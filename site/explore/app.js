import {clearSlice,sliceAt} from './slice.js'
import {setupVR} from './xr.js'
import {icon} from './icons.js'
import {layers,parts,views,tour} from './anatomy.js'
import {initialise,setView,magnify,update,draw} from './scene.js'

const $=id=>document.getElementById(id)
const state={selected:null,solo:false,hidden:new Set(),labels:true,explode:false,flexion:0}
let mode='explore', animation=0, app, openLayer, direction=1

function groups() {
  $('groups').innerHTML=Object.entries(layers).map(([id,[name]])=>`
    <div class="layer"><button type="button" data-group="${id}" aria-expanded="false" aria-controls="list-${id}"><canvas aria-hidden="true" id="thumb-${id}" width="112" height="112"></canvas>${name}${icon('right')}</button>
      <button class="icon" type="button" data-eye="${id}" aria-label="Show ${name.toLowerCase()}"></button>
    </div>
    <div id="list-${id}" hidden>${members(id).map(key=>`
      <div class="part"><button type="button" data-select="${key}">${parts[key][0]}</button>
        <button class="icon" type="button" data-eye="${key}" aria-label="Show ${parts[key][0]}"></button>
      </div>`).join('')}</div>`).join('')
}
function members(id) {
  return id in parts?[id]:Object.keys(parts).filter(key=>parts[key][1]===id)
}
function refresh() {
  if(!app)return
  for (const button of document.querySelectorAll('[data-eye]')) {
    const group=members(button.dataset.eye)
    const visible=group.filter(key=>!state.hidden.has(key)).length
    button.setAttribute('aria-pressed',visible===group.length?'true':visible?'mixed':'false')
    button.innerHTML=icon(visible?'eye':'off')
    button.title=(visible?'Hide ':'Show ')+button.getAttribute('aria-label').slice(5)
  }
  $('labelToggle').setAttribute('aria-checked',state.labels)
  $('spread').setAttribute('aria-checked',state.explode)
  $('layers').hidden=mode!=='explore'||!!state.selected
  $('detail').hidden=mode!=='explore'||!state.selected
  $('tour').hidden=mode!=='tour'
  $('slice').hidden=mode!=='slice'
  $('drawer').querySelector('span').textContent=mode==='tour'?'Tour':mode==='slice'?'Slice':state.selected?'Details':'Layers'
  update(state)
}
function setDrawer(open) {
  document.querySelector('.rail').classList.toggle('open',open)
  $('drawer').setAttribute('aria-expanded',open)
  $('drawer').querySelector('svg').outerHTML=icon(open?'close':'layers')
}
function select(key) {
  if (mode!=='explore') return
  if (!key && !state.selected){setDrawer(false);return}
  state.solo=false
  state.selected=key
  setDrawer(!!key)
  if(key) {
    state.hidden.delete(key)
    const [name,layer,info]=parts[key]
    $('detail').innerHTML=`<div class="panelHead"><span class="kicker">${layers[layer][0]}</span><button class="icon" data-action="dismiss" type="button" aria-label="Back to layers">${icon('close')}</button></div>
    <h3>${name}</h3><p>${info}</p><div class="pair"><button type="button" class="primary" data-action="solo" aria-pressed="false">Isolate</button><button type="button" data-action="hide">${icon('off')}Hide</button></div>
    <button data-action="dismiss" type="button">Back to layers</button>`
  }
  refresh()
  if(key){
    $('cards').scrollTop=0
    $('detail').querySelector('button').focus({preventScroll:true})
  }
}
function view(key,reset=true) {
  if(key)setView(key,reset)
  $('view').querySelector('span').textContent=(key||'Custom')+' view'
  document.querySelectorAll('[data-view]').forEach(b=>{
    b.setAttribute('aria-pressed',b.dataset.view===key)
    b.innerHTML=b.dataset.view+(b.dataset.view===key?icon('check'):'')
  })
  $('views').hidden=true
  $('view').setAttribute('aria-expanded','false')
}
function bind() {
  $('drawer').onclick=()=>setDrawer($('drawer').getAttribute('aria-expanded')!=='true')
  $('views').innerHTML=Object.keys(views).map(k=>`<button type="button" data-view="${k}"></button>`).join('')
  view('Oblique')
  $('view').onclick=()=>{
    $('views').hidden=!$('views').hidden
    $('view').setAttribute('aria-expanded',!$('views').hidden)
  }
  document.addEventListener('click',e=>{
    const b=e.target.closest('button')
    if(!e.target.closest('.dropdown')) {
      $('views').hidden=true
      $('view').setAttribute('aria-expanded','false')
    }
    if(!b)return
    const d=b.dataset
    if (d.view) view(d.view,false)
    if (d.group) {
      const expand=openLayer!==d.group
      if(openLayer){
        $('list-'+openLayer).hidden=true
        document.querySelector('[data-group="'+openLayer+'"]').setAttribute('aria-expanded','false')
      }
      openLayer=expand?d.group:null
      b.setAttribute('aria-expanded',expand)
      $('list-'+d.group).hidden=!expand
      if (expand) $('list-'+d.group).scrollIntoView({block:'nearest'})
    }
    if (d.eye){
      const group=members(d.eye)
      const hide=group.some(key=>!state.hidden.has(key))
      group.forEach(key=>hide?state.hidden.add(key):state.hidden.delete(key))
      refresh()
    }
    if (d.select)select(d.select)
    if (d.action==='dismiss'){select(null);setDrawer(true);$('restore').focus({preventScroll:true})}
    if (d.action==='hide'){state.hidden.add(state.selected);select(null)}
    if (d.action==='solo'){
      state.solo=!state.solo
      b.setAttribute('aria-pressed',state.solo)
      b.textContent=state.solo?'Show all':'Isolate'
      refresh()
    }
  })
  $('spread').onclick=()=>{state.explode=!state.explode;refresh()}
  $('restore').onclick=()=>{state.hidden.clear();state.explode=false;state.labels=true;refresh()}
  $('labelToggle').onclick=()=>{state.labels=!state.labels;refresh()}
  $('zoomIn').onclick=()=>magnify(1.18)
  $('zoomOut').onclick=()=>magnify(1/1.18)
  $('reset').onclick=()=>view('Oblique')
}
async function start() {
  groups()
  app=await initialise(select,()=>view(null))
  $('status').hidden=true
  bind()
  controls()
  refresh()
}
start().catch(e=>{$('status').textContent='Could not start the model. '+e.message;console.error(e)})

function switchMode(next) {
  stop()
  clearSlice()
  mode=next
  playButton(false)
  Object.assign(state,{selected:null,hidden:new Set(),solo:false,labels:next!=='slice',explode:false,flexion:0})
  const slice=mode==='slice'
  document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===mode))
  document.querySelector('label[for=amount]').textContent=slice?'Slice position':'Flexion'
  $('amount').min=slice?-60:0
  $('amount').max=slice?60:90
  document.querySelector('.hints span:last-child').hidden=mode!=='explore'
  $('play').hidden=mode==='tour'
  document.querySelector('.timeline').hidden=mode==='tour'
  $('cards').scrollTop=0
  setDrawer(mode!=='explore')
  view('Oblique')
  refresh()
  changeAmount(slice?-16:0)
  if(mode==='tour')lesson(0)
}
function lesson(n){

  const page=tour[n]
  state.selected=page?.part||null
  state.hidden=new Set(Object.keys(parts).filter(id=>page && (!page.layers.includes(parts[id][1])||page.hide?.includes(id))))
  const panel=$('tour')
  panel.innerHTML=`<div class="kicker">${page?'Step '+(n+1)+' of '+tour.length:'Quick check'}</div>
    <div class="progress">${tour.map((_,i)=>`<span class="${i<=n?'done':''}"></span>`).join('')}</div>
    <h3>${page?.title||'Which bone is closest to the lateral meniscus on the outer side of the leg?'}</h3>
    ${page?`<p>${page.text}</p>`:`<button type="button" data-answer="no">Patella</button><button type="button" data-answer="yes">Fibula</button><p role="status" id="feedback"></p>`}
    <div class="pair"><button type="button" id="previous">${n?'Back':'Exit'}</button>
    <button type="button" class="primary" id="next">${page?n===tour.length-1?'Check':'Next':'Finish'}</button></div>`
  $('previous').onclick=()=>n?lesson(n-1):switchMode('explore')
  $('next').onclick=()=>page?lesson(n+1):switchMode('explore')
  panel.querySelectorAll('[data-answer]').forEach(btn=>btn.onclick=()=>{
    const correct=btn.dataset.answer==='yes'
    $('feedback').textContent=correct?'Correct. The fibula is the slender bone beside the tibia.':'The patella sits at the front. Look beside the tibia and try again.'
    state.selected=correct?'fibula':'patella'
    refresh()
  })
  $('cards').scrollTop=0
  view(page?.view||'Oblique')
  refresh()
}
function changeAmount(value){
  const slider=$('amount')
  slider.value=value
  const t=+slider.value
  slider.style.setProperty('--progress',100*(t-slider.min)/(slider.max-slider.min)+'%')
  $('value').textContent=mode==='slice'?t+' mm':t+'°'
  slider.setAttribute('aria-valuetext',$('value').textContent)
  if(mode==='slice'){
    sliceAt(app,+$('plane').value,t)
    draw()
  } else {
    state.flexion=t
    update(state)
  }
}
function playButton(playing){
  $('play').innerHTML=icon(playing?'pause':'play')
  $('play').title=(playing?'Pause ':'Play ')+(mode==='slice'?'slice sweep':'illustrative flexion')
  $('play').setAttribute('aria-label',$('play').title)
}
function stop(){
  cancelAnimationFrame(animation)
  animation=0
  playButton(false)
}
function animate(){
  if(animation){stop();return}
  playButton(true)
  let previous=performance.now()
  const slider=$('amount')
  let value=+slider.value
  function tick(now){
    if(value>=+slider.max)direction=-1
    if(value<=+slider.min)direction=1
    value+=direction*Math.min(100,now-previous)*.025
    previous=now
    const n=Math.round(value)
    if(n!==+slider.value)changeAmount(n)
    animation=requestAnimationFrame(tick)
  }
  animation=requestAnimationFrame(tick)
}

const help=`<p>Drag to turn the knee. Pinch or scroll to zoom. Select a label or the model to inspect a structure.</p>
  <ul><li>Choose a layer name to browse its parts. Use the eye to hide or show them.</li>
  <li>Focus the model and use the arrow keys to turn it, + or − to zoom, and Home to reset the view.</li>
  <li>Press Play or adjust the flexion slider. Bending and separation are illustrations. Structures may overlap.</li>
  <li>Use Slice view to move a plane through the resting model. Positions are relative to the model centre.</li></ul>
  <small>For learning anatomy only; not medical advice.</small>`

const sources=`<h3>3D surfaces</h3>
  <p>Modified <a href="https://www.openanatomy.org/atlas-pages/atlas-spl-knee.html">SPL Knee Atlas</a> by Jen Richolt, Marianna Jakab and Ron Kikinis, Surgical Planning Laboratory. The 17 surfaces were cleaned, simplified, reoriented, shaded and converted to glTF.</p>
  <p><a href="../assets/models/SPL-LICENCE.txt">3D Slicer licence and notice</a> · <a href="../assets/models/LICENCES.json">Asset record</a></p>
  <h3>Anatomy references</h3><ul>
  <li><a href="https://openstax.org/books/anatomy-and-physiology-2e/pages/9-6-anatomy-of-selected-synovial-joints">OpenStax, Anatomy and Physiology 2e, §9.6</a>, Knee Joint.</li>
  <li><a href="https://www.ncbi.nlm.nih.gov/books/NBK500017/">StatPearls, Anatomy of the knee</a>.</li>
  <li><a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC8173307/">Imaging review of the popliteus</a>.</li></ul>
  <p>Built with <a href="vendor/three-LICENCE.txt">Three.js r180</a> and <a href="vendor/inter-LICENCE.txt">Inter</a>.</p>
  <small>Prototype awaiting educational review. Colours, movement and cross-sections are illustrative. For learning anatomy only; not medical advice.</small>`

function modal(title,body) {
  stop()
  $('modalTitle').textContent=title
  $('modalContent').innerHTML=body
  $('popup').showModal()
}
function controls(){
  for(const btn of document.querySelectorAll('[data-mode]'))btn.onclick=()=>switchMode(btn.dataset.mode)
  $('play').onclick=animate
  $('amount').oninput=e=>{stop();changeAmount(e.target.value)}
  $('plane').onchange=()=>{stop();changeAmount(+$('plane').value===1?-16:0)}
  $('help').onclick=()=>modal('Explore the knee',help)
  $('sources').onclick=()=>modal('Sources & credits',sources)
  $('close').onclick=()=>$('popup').close()
  $('popup').onclick=e=>{if(e.target===$('popup'))$('popup').close()}
  document.addEventListener('keydown',e=>{
    if(e.key!=='Escape'||$('popup').open)return
    $('views').hidden=true
    $('view').setAttribute('aria-expanded','false')
    if(state.selected && mode==='explore')select(null)
    setDrawer(false)
  })
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
  $('full').hidden=!document.fullscreenEnabled
  $('full').onclick=async()=>{
    try{if(document.fullscreenElement)await document.exitFullscreen()
    else await document.documentElement.requestFullscreen()}
    catch{modal('Full screen','<p>Open this page in its own browser tab to use full screen.</p>')}
  }
  document.onfullscreenchange=()=>{
    const full=!!document.fullscreenElement
    $('full').innerHTML=icon(full?'exit':'full')
    $('full').title=full?'Exit full screen':'Full screen'
    $('full').setAttribute('aria-label',$('full').title)
  }
  if(matchMedia('(pointer:coarse)').matches){
    const hints=document.querySelectorAll('.hints span')
    hints[0].innerHTML=icon('drag')+'Drag to rotate or pinch to zoom'
    hints[2].innerHTML=icon('cursor')+'Tap to inspect'
  }
  setupVR(app,$('vr'),modal,()=>{stop();if(mode!=='explore')switchMode('explore')},select)
}
