const {chromium}=require('playwright-core')
const chrome=process.env.BROWSER_PATH||process.env.CHROME_PATH
const {pathToFileURL}=require('url')
const path=require('path'),assert=require('assert/strict')
process.chdir(path.resolve(__dirname,'..'))
require('node:fs').mkdirSync('.checks',{recursive:true})
const live=process.argv.includes('--dev')
const url=live?(process.env.STORY_PREVIEW||'http://127.0.0.1:4398')+'/math-2026/short/':pathToFileURL(path.resolve('.renders/math-2026-short.html')).href
async function main(){
const browser=await chromium.launch({headless:true,executablePath:chrome||undefined,channel:chrome?undefined:'chrome',args:['--disable-background-networking','--no-first-run']})
try{
for (const [width,height] of [[1366,768],[390,844],[320,568],[844,390]]){
const p=await browser.newPage({viewport:{width,height},offline:!live,isMobile:width<800,hasTouch:width<800,reducedMotion:width===320?'reduce':'no-preference'})
p.on('pageerror',e=>{console.error(e);process.exitCode=1})
p.setDefaultTimeout(2800)
await p.goto(url)
const go=async (id,t=0)=>{
  await p.evaluate(async ([id,t])=>{
    const s=document.getElementById(id)
    scrollTo(0,s.offsetTop+t*(s.offsetHeight-innerHeight))
    // Wait for the scroll handler and the next paint on a busy compositor.
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
  },[id,t])
}
const snap=async(name)=>!live&&p.screenshot({path:'.checks/'+width+'-'+name+'.png'})
async function checkLayout(){
 const metrics=await p.evaluate(()=>({
   overflow:document.documentElement.scrollWidth-innerWidth,
   clipped:[...document.querySelectorAll('article')].filter(a=>{
     if(a.scrollWidth>a.clientWidth+1)return true
     // Tall articles scroll through a margin. Their content must fit the
     // article and the whole article must fit its section. reels.cjs checks
     // that the camera releases the page for this scroll.
     if(a.clientHeight<=innerHeight+2)return false
     return a.scrollHeight>a.clientHeight+2||a.clientHeight>a.parentElement.clientHeight+2
   }).map(a=>a.parentElement.id)
 }))
 console.log(width,metrics)
 assert.deepEqual(metrics,{overflow:0,clipped:[]})
}
await checkLayout()
await snap('first')
for(const id of ['arithmetic','mail','gold','year-2026','papers','riemann','shtuka','year-2027','unit-distance']){
 await go(id,id.startsWith('year')||id==='papers'?.995:0)
 await snap(id)
}
const lines=()=>p.locator('#plane line').count()
console.log('square',await lines())
assert.equal(await lines(),4)
await go('unit-distance',1)
await snap('answer')
assert.equal(await lines(),5)
await go('unit-distance',0)
assert.equal(await lines(),4)
const handle=p.locator('[data-handle]').first()
await handle.press('End')
assert.equal(await lines(),5)
await handle.press('Home')
assert.equal(await lines(),4)
let a=await handle.boundingBox()
const side=await p.locator('#plane line').first().evaluate(e=>+e.getAttribute('x2')-e.getAttribute('x1'))
await p.mouse.move(a.x+22,a.y+22)
await p.mouse.down()
await p.mouse.move(a.x+22+side/2,a.y+22+side*(1-Math.sqrt(3)/2),{steps:8})
await p.mouse.up()
assert.equal(await lines(),5)
await go('papers')
await p.locator('#papers figcaption').waitFor({state:'visible',timeout:5500})
await snap('one-paper')
if(width!==320)assert.match(await p.locator('#papers figcaption').innerText(),/\s1 \/ 722/)
await go('papers',1)
assert.match(await p.locator('#papers figcaption').innerText(),/722 \/ 722.*3 篇撤回/)
await go('papers')
await p.locator('#gear').click()
await p.locator('#book').click()
await p.locator('#browse').click()
assert.equal(await p.locator('dialog li:visible').count(),386)
for(const key of ['ArrowDown','End','Home','ArrowUp']){
  await p.keyboard.press(key)
  const focus=await p.evaluate(()=>{
    const active=document.activeElement
    const r=active.getBoundingClientRect()
    const links=[...document.querySelectorAll('dialog li a')]
    return {index:links.indexOf(active),input:active.matches('input'),visible:r.top>=document.querySelector('.finder').getBoundingClientRect().bottom && r.bottom<=document.querySelector('dialog').getBoundingClientRect().bottom}
  })
  if(key==='ArrowUp')assert.ok(focus.input)
  else{
    assert.equal(focus.index,key==='End'?385:0)
    assert.ok(focus.visible,JSON.stringify({key,width,focus}))
  }
}
await p.locator('dialog input').fill('387')
await snap('search')
assert.equal(await p.locator('dialog li:visible').count(),1)
await p.keyboard.press('Escape')
if(await p.locator('dialog[open]').count())await p.keyboard.press('Escape')
await p.locator('#gear').click()
await p.locator('#book').click()
await p.locator('nav a[href="#year-2026"]').click()
await p.locator('#gear').click()
await p.locator('#play').click()
assert.equal(await p.locator('#play').getAttribute('aria-pressed'),'true')
await p.mouse.move(86,152)
await p.mouse.wheel(0,80)
await p.waitForTimeout(150)
assert.equal(await p.locator('#play').getAttribute('aria-pressed'),'false')
await go('unit-distance',.41)
const pos=()=>p.locator('#unit-distance').evaluate(s=>s.getBoundingClientRect().top)
const origin=await pos()
for(const count of [112,54]){
  await p.locator('#gear').click()
  await p.locator('#editions').click()
  await p.locator('#cut').click()
  await p.waitForFunction(([count,origin])=>document.querySelectorAll('section').length===count&&
    Math.abs(document.querySelector('#unit-distance').getBoundingClientRect().top-origin)<1.1,[count,origin])
  assert.equal(await p.locator('section:visible').count(),count)
  assert.ok(Math.abs((await pos())-origin)<1.1)
  if(count===112)await checkLayout()
}
console.log('controls, chapter position and catalog OK')
await p.close()
}
}finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1})
