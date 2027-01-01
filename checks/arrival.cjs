// Verify the actual scroll path without invoking the director or the gear.
const {chromium}=require('playwright-core')
const path=require('node:path')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const chrome=process.env.BROWSER_PATH||process.env.CHROME_PATH
const live=process.argv.includes('--dev')
process.chdir(path.resolve(__dirname,'..'))
fs.mkdirSync('.checks',{recursive:true})

async function check(browser,short){
  const width=short?390:1366,height=short?844:768
  const p=await browser.newPage({viewport:{width,height},offline:!live,hasTouch:short})
  const url=live?(process.env.STORY_PREVIEW||'http://127.0.0.1:4398')+'/math-2026/'+(short?'short/':''):
    pathToFileURL(path.resolve('.renders/math-2026-'+(short?'short':'reader')+'.html')).href
  const issues=[]
  p.on('pageerror',e=>issues.push(e.message))
  p.setDefaultTimeout(9000)
  const snap=name=>p.screenshot({path:'.checks/'+width+'-scroll-'+name+'.png'})
  const visible=selector=>p.locator(selector).first().waitFor({state:'visible'})
  const wheel=async(id,offset)=>{
    const delta=await p.locator('#'+id).evaluate((s,f)=>Math.round(s.offsetTop-scrollY+f*innerHeight),offset)
    await p.mouse.move(75,90)
    await p.mouse.wheel(0,delta)
    await p.waitForFunction(([id,offset])=>Math.abs(document.getElementById(id).offsetTop-scrollY+offset*innerHeight)<2,[id,offset])
  }
  const still=async anchor=>{
    assert.equal(await p.evaluate(()=>scrollY),anchor)
    assert.equal(await p.locator('#play').getAttribute('aria-pressed'),'false')
  }
  await p.goto(url)
  await visible('main.tracking')
  await p.evaluate(()=>document.fonts.ready)
  await p.waitForFunction(()=>!document.querySelector('#sound-start').hidden||document.querySelector('#score').currentTime>0)
  const blocked=await p.isVisible('#sound-start')
  if(blocked)await (short?p.tap('#sound-start'):p.click('#sound-start'))
  await p.waitForFunction(()=>document.querySelector('#score').currentTime>.05&&!document.querySelector('#score').paused)
  assert.equal(await p.isVisible('#sound-start'),false)
  await still(0)
  assert.equal(await p.locator('#answer-line .typing').count(),0)
  // Move through the same reveal with real wheel events in both directions.
  const pose=async(id,f)=>{
    const offset=await p.locator('#'+id).evaluate((s,f)=>(s.offsetHeight-s.firstElementChild.offsetHeight)*f/innerHeight,f)
    await wheel(id,offset)
    await p.waitForTimeout(360)
  }
  const plate=id=>p.locator('#'+id+' .scene-art').evaluate(c=>c.toDataURL())
  await pose('steps',.19)
  await visible('#steps .answer')
  await visible('#steps .scene-art')
  const question=await plate('steps')
  await snap('question')
  await pose('steps',.81)
  assert.notEqual(await plate('steps'),question)
  await pose('steps',.19)
  assert.equal(await plate('steps'),question)
  await pose('unit-distance',.13)
  await visible('#unit-distance .prompt')
  assert.equal(await p.locator('#unit-distance .display').innerText(),'Unit Distance')
  assert.equal(await p.locator('#plane line').count(),4)
  await snap('prompt')
  await pose('unit-distance',.75)
  assert.equal(await p.locator('#plane line').count(),5)
  await snap('diagram')
  await p.click('#square')
  await p.waitForTimeout(220)
  assert.equal(await p.locator('#plane line').count(),4)
  await pose('papers',.24)
  await visible('#papers .number')
  const number=Number(await p.locator('#papers .number').textContent())
  assert.ok(number>1&&number<722)
  await pose('papers',.96)
  await visible('#papers figcaption')
  assert.match(await p.locator('#papers figcaption').textContent(),/3 篇撤回/)
  await pose('unit-distance',0)
  await visible('#unit-distance .display')
  assert.equal(await p.locator('#plane line').count(),4)
  await p.goto(url+'#abc')
  await visible('#abc .scene-art')
  await visible('#abc .answer')
  assert.deepEqual(issues,[])
  console.log(width,'reversible example, fifth edge, papers, chapter entry and music',blocked?'unlocked':'autoplay')
  await p.close()
}
;(async()=>{
  const b=await chromium.launch({channel:chrome?undefined:'chrome',executablePath:chrome,headless:true})
  try{await Promise.all([check(b,false),check(b,true)])}
  finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

