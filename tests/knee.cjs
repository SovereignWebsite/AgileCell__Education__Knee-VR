// Run with node tests/knee.cjs in a checkout with Playwright and Chromium.
// Set CHROMIUM_PATH to use a system Chromium. No external requests or live data.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const path=require('node:path')
const {readFileSync}=require('node:fs')
const base=path.resolve(__dirname,'../site')
const glb=readFileSync(path.join(base,'assets/models/knee.glb'))
assert.equal(glb.toString('utf8',0,4),'glTF')
assert.equal(glb.readUInt32LE(8),glb.length)
assert(glb.length<2*1024*1024)
const header=JSON.parse(glb.toString('utf8',20,20+glb.readUInt32LE(12)))
const [record]=JSON.parse(readFileSync(path.join(base,'assets/models/LICENCES.json')))
assert.deepEqual(header.meshes.map(m=>m.name).sort(),Object.keys(record.source_model_numbers).sort())
assert.match(header.asset.copyright,/PART B. DOWNLOADING AGREEMENT/)

async function test(browser,mobile){
  const errors=[]
  const page=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1280,height:800},hasTouch:mobile})
  page.setDefaultTimeout(12000)
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  await page.route('**/*',async route=>{
    const url=new URL(route.request().url())
    assert.equal(url.host,'knee.invalid')
    const file=path.join(base,url.pathname.endsWith('/')?url.pathname+'index.html':url.pathname)
    assert(file.startsWith(base+path.sep))
    await route.fulfill({path:file})
  })
  if(mobile)await page.addInitScript(()=>{
    const get=HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext=function(type,...rest){
      return type==='webgl2'?null:get.call(this,type,...rest)
    }
  })
  await page.goto('https://knee.invalid/explore/')
  await page.locator('.tag:visible').first().waitFor()
  assert.equal(await page.locator('[data-select]').count(),17)
  assert.equal(await page.innerText('#vr'),'VR setup')
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  const click=s=>page.locator(s).click()
  if(mobile){
    await page.tap('#drawer')
    await page.tap('[data-group=menisci]')
    await page.tap('[data-select=medial]')
    assert.equal(await page.innerText('#detail h3'),'Medial meniscus')
    await page.tap('[data-action=solo]')
    await page.tap('#drawer')
    assert(await page.locator('#detail').isHidden())
  } else {
    await click('#vr')
    await page.locator('#popup[open]').waitFor()
    await click('#close')
    await page.locator('.tag:visible',{hasText:'Patella'}).first().click()
    assert.equal(await page.innerText('#detail h3'),'Patella')
    await click('[data-action=solo]')
    assert.equal(await page.getAttribute('[data-action=solo]','aria-pressed'),'true')
    await click('[data-action=hide]')
    assert.equal(await page.getAttribute('[data-eye=patella]','aria-pressed'),'false')
    await click('#restore')
    await click('[data-eye=bones]')
    assert.equal(await page.getAttribute('[data-eye=femur]','aria-pressed'),'false')
    await click('#restore')
    await click('#spread')
    assert.equal(await page.getAttribute('#spread','aria-checked'),'true')
    await page.locator('#model').press('ArrowRight')
    assert.equal(await page.innerText('#view'),'Custom view')
    await click('#reset')
    assert.equal(await page.innerText('#view'),'Oblique view')
    await page.locator('#amount').press('End')
    assert.equal(await page.innerText('#value'),'90°')
    await click('#play')
    await page.waitForFunction(()=>document.querySelector('#amount').valueAsNumber<90)
    await click('#play')
    await click('[data-mode=tour]')
    for(let i=0;i<4;i++)await click('#next')
    await click('[data-answer=yes]')
    assert.match(await page.innerText('#feedback'),/Correct/)
    await click('#next')
    await click('[data-mode=slice]')
    for(const axis of ['1','0','2']){
      await page.selectOption('#plane',axis)
      assert.match(await page.innerText('#sectionNames'),/Bones/)
      const before=await page.locator('#scan').evaluate(c=>c.toDataURL())
      await page.locator('#amount').press('ArrowRight')
      assert.notEqual(await page.locator('#scan').evaluate(c=>c.toDataURL()),before)
    }
    await click('[data-mode=explore]')
    assert.equal(await page.innerText('#value'),'0°')
  }
  assert.deepEqual(errors,[])
  await page.close()
}
async function main(){
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined})
  try{await test(browser,false);await test(browser,true)}
  finally{await browser.close()}
  console.log('Knee VR checks passed (desktop and touch with software rendering).')
}
main().catch(e=>{console.error(e);process.exitCode=1})
