const {chromium}=require('playwright-core')
const {pathToFileURL}=require('node:url'),path=require('node:path'),assert=require('node:assert/strict')
const live=process.argv.includes('--dev')
const reader=live?(process.env.STORY_PREVIEW||'http://127.0.0.1:4398')+'/math-2026/':pathToFileURL(path.resolve('.renders/math-2026-reader.html')).href
const chrome=process.env.BROWSER_PATH||process.env.CHROME_PATH
process.chdir(path.resolve(__dirname,'..'))
require('node:fs').mkdirSync('.checks',{recursive:true})
;(async()=>{
 const browser=await chromium.launch({channel:chrome?undefined:'chrome',executablePath:chrome,headless:true})
 try{
 for(const [width,height,touch] of [[1366,768,false],[390,844,true]]){
  const p=await browser.newPage({viewport:{width,height},offline:!live,hasTouch:touch})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.setDefaultTimeout(7000)
  const hit=s=>touch?p.tap(s):p.click(s)
  const state=()=>p.evaluate(()=>[score.paused,score.currentTime,score.duration,document.querySelector('#music').getAttribute('aria-checked')])
  await p.goto(reader+'#unit-distance')
  await p.waitForSelector('#gear')
  assert.equal(await p.locator('aside button:visible').count(),1)
  assert.equal(await p.locator('#titles li').count(),722)
  assert.equal(await p.locator('#titles em').count(),3)
  await hit('#gear')
  await p.waitForFunction(()=>!score.paused&&score.currentTime>.05)
  assert.ok(Math.abs((await state())[2]-482.8)<.2)
  await p.evaluate(()=>score.currentTime=153)
  await hit('#music')
  const mark=(await state())[1]
  assert.ok((await state())[0])
  await hit('#editions')
  await p.screenshot({path:'.checks/blue-menu-'+width+'.png'})
  await hit('#cut')
  await p.waitForSelector('html[data-length=short] #gear')
  console.log(width,'Short',await state())
  assert.equal(await p.locator('#titles').count(),0)
  assert.match(await p.locator('#names').textContent(),/003.*7\/8.*1\/2/)
  await hit('#gear')
  const muted=await state()
  assert.equal(muted[3],'false')
  assert.ok(muted[0])
  assert.ok(Math.abs(muted[1]-mark)<1)
  await hit('#music')
  await p.waitForFunction(mark=>!score.paused&&score.currentTime>mark+.015,mark)
  await hit('#editions')
  await hit('#cut')
  await p.waitForSelector('html[data-length=long] #gear')
  await hit('#gear')
  await p.waitForFunction(mark=>!score.paused&&score.currentTime>=mark,mark)
  console.log(width,'Long',await state())
  await hit('#book')
  await hit('#browse')
  const view=p.locator('#index-view'),stats=p.locator('dialog output'),input=p.locator('dialog input')
  for(const [key,expected] of Object.entries({'0':'372 组 · 722 篇','1':'372 组 · 719 篇','2':'382 组 · 764 篇','3':'386 组 · 821 篇',annual:'574 条题录',month:'12305 条题录',groups:'386 组 · 821 篇'})){
   await view.selectOption(key)
   assert.equal(await stats.textContent(),expected)
   if(key==='0'){
    assert.equal(await p.locator('dialog [data-status]').count(),3)
    await input.fill('#32')
    assert.equal(await p.locator('dialog [data-status]').count(),3)
    await input.fill('霍奇')
    assert.equal(await p.locator('dialog [data-status]').count(),3)
    await input.fill('')
   }
   if(key==='month'){
    assert.equal(await p.locator('dialog ul li').count(),800)
    await hit('#show-more')
    assert.equal(await p.locator('dialog ul li').count(),1600)
    await input.fill('Pythagor')
    assert.ok(await p.locator('dialog li').count()>=6)
    await input.fill('hexagon: ２６１２.１１８４１v２')
    assert.equal(await p.locator('dialog li a').textContent(),'Partition regularity of Pythagorean triples')
    await input.fill('2612.11841')
    await p.screenshot({path:'.checks/blue-find-'+width+'.png'})
    await input.fill('')
   }
  }
  await hit('#close')
  await p.locator('dialog').waitFor({state:'hidden'})
  if(touch){
   await p.goto(reader+'#title-roll')
   const table=p.locator('#titles')
   await table.waitFor()
   await p.evaluate(()=>document.fonts.ready)
   // A touch hands the roll to the reader before the list moves.
   await table.tap()
   await table.evaluate(ol=>ol.scrollTop=ol.scrollHeight*.6)
   await p.waitForTimeout(180)
   const first=await table.evaluate(ol=>Array.from(ol.children).findIndex(li=>{
    const item=li.getBoundingClientRect(),box=ol.getBoundingClientRect()
    return item.top>=box.top+ol.clientTop&&item.bottom<=box.bottom-1
   }))
   assert.ok(first>300&&first<550)
   for(const viewport of [{width:height,height:width},{width,height}]){
    await p.setViewportSize(viewport)
    await p.waitForTimeout(300)
    const mark=await table.evaluate((ol,i)=>{
      const box=ol.getBoundingClientRect(),target=ol.children[i].getBoundingClientRect()
      return {dy:target.top-box.top,height:ol.clientHeight,top:box.top}
    },first)
    assert.ok(mark.top<viewport.height&&mark.dy>=-1&&mark.dy<mark.height*.45,JSON.stringify({first,mark,viewport}))
   }
   console.log(width,'rotation preserved title',first+1)
   await p.emulateMedia({reducedMotion:'reduce'})
   await p.goto(reader+'#papers')
   await p.waitForFunction(()=>document.querySelector('#papers figcaption')?.textContent.includes('3 篇撤回'))
   assert.equal(await p.locator('.letter-wait').count(),0)
  }
  if(!touch){
   // DOM offsets are rounded while the camera measures the fractional top.
   await p.goto(reader+'?manual')
   await p.waitForSelector('main.tracking')
   await p.evaluate(()=>document.fonts.ready)
   await p.evaluate(()=>scrollTo(0,document.getElementById('unit-distance').offsetTop))
   // The complete question must be on the page before the first vertex moves.
   await p.waitForFunction(()=>Math.abs(document.querySelector('#unit-distance').getBoundingClientRect().top)<1)
   const board=p.locator('#unit-distance')
   assert.equal(await board.locator('.letter-wait').count(),0)
   assert.equal(await board.locator('#plane line').count(),4)
   assert.match(await board.locator('.prompt').innerText(),/能连多少条线/)
   await p.screenshot({path:'.checks/blue-ruler.png'})
   await p.keyboard.press('PageDown')
   await p.waitForFunction(()=>!document.querySelector('#unit-distance .letter-wait'))
   await p.emulateMedia({reducedMotion:'reduce'})
   await p.waitForFunction(()=>!document.querySelector('.letter-wait'))
  }
  assert.deepEqual(errors,[])
  console.log(width,'music transfer, seven indices and search OK')
  await p.close()
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
