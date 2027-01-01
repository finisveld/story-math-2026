const {chromium}=require('playwright-core')
const {pathToFileURL}=require('node:url')
const path=require('node:path'),assert=require('node:assert/strict')
const fs=require('node:fs')
process.chdir(path.resolve(__dirname,'..'))
fs.mkdirSync('.checks',{recursive:true})
const live=process.argv.includes('--dev')
const chrome=process.env.BROWSER_PATH||process.env.CHROME_PATH
async function main(){
 // Keep the capture compositor deterministic across large reverse seeks.
 const args=['--disable-gpu','--disable-threaded-scrolling','--disable-partial-raster','--run-all-compositor-stages-before-draw']
 const browser=await chromium.launch({headless:true,args,executablePath:chrome,channel:chrome?undefined:'chrome'})
 try{
  for(const [edition,width,height] of [['reader',1366,768],['short',390,844]]){
   const p=await browser.newPage({viewport:{width,height},offline:!live})
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   const url=live?(process.env.STORY_PREVIEW||'http://127.0.0.1:4398')+'/math-2026/'+(edition==='reader'?'':'short/'):pathToFileURL(path.resolve('.renders/math-2026-'+edition+'.html')).href
   await p.goto(url+'?studio')
   const seek=ms=>p.evaluate(t=>window.mathDirectorFrame(t),ms)
   await seek(0)
   const {duration,cues}=await p.evaluate(()=>window.mathTiming())
   assert.equal(cues.length,edition==='reader'?114:56)
   assert.equal(await p.locator('aside').isVisible(),false)
   const times=Object.fromEntries(cues.map(c=>[c.id,c.ms]))
   const letters=async ms=>{
     await seek(times['unit-distance']+ms)
     return p.locator('#unit-distance .letter-wait').count()
   }
   for(const ms of [0,650,6200,650])assert.equal(await letters(ms),0,'The question precedes the moving diagram')
   if(edition==='reader'){
     const offset=async ms=>{
       await seek(times['title-roll']+ms)
       return p.locator('#titles').evaluate(list=>list.scrollTop/(list.scrollHeight-list.clientHeight))
     }
     assert.equal(await offset(0),0)
     const hold=Number(await p.locator('#title-roll').getAttribute('data-hold'))
     const middle=await offset(hold*.45)
     const marked=await offset(hold*.8)
     assert.ok(middle>0&&middle<marked)
     assert.equal(await p.locator('#titles .focus-paper').count(),3)
     assert.equal(await offset(hold*.45),middle)
   }
   fs.writeFileSync('.checks/'+edition+'-timing.json',JSON.stringify({duration,cues},null,2))
   const stops=['answer-line','year-2026','unit-distance','unit-distance-detail','papers','papers-detail','inbox-return','shtuka','year-2027']
   const images=new Map()
   for(const name of [...stops,...stops.toReversed()]){
     const sample=name==='papers-detail'?7180:name==='unit-distance-detail'?1950:0
     const cursor=await seek(times[name]+sample)
     assert.equal(cursor.id,name)
     if(name.startsWith('unit-distance'))assert.equal(await p.locator('#plane line').count(),name.endsWith('detail')?5:4)
     if(name==='papers-detail')assert.match(await p.locator('#papers figcaption').innerText(),/722 \/ 722.*3 篇撤回/)
     const image=await p.screenshot()
     if(images.has(name))assert.ok(image.equals(images.get(name)),edition+' unstable frame '+name)
     else{
       images.set(name,image)
       fs.writeFileSync('.checks/'+edition+'-'+name+'.png',image)
     }
   }
   for(const [name,offset] of [['unit-reveal',1200],['current',4750],['kakeya',1450],
     ['inbox-return',650],['inbox-return',3150],['inbox-return',5500],['inbox-return',7620],['inbox-return',9160],['inbox-return',9950],['inbox-return',11650],['inbox-return',13300],
     ['riemann',1200],['riemann',2650],['riemann',3380],['riemann',7880],['riemann',11050],['riemann',13900]]){
     const ms=times[name]+offset
     await seek(ms)
     const forward=await p.screenshot()
     await seek(duration)
     await seek(ms)
     assert.ok(forward.equals(await p.screenshot()),'unstable beat '+name+' +'+offset)
   }
   for(const name of ['papers','unit-distance']){
     const ms=times[name+'-detail']-1000
     await seek(ms)
     const forward=await p.screenshot()
     await seek(duration)
     await seek(ms)
     assert.ok(forward.equals(await p.screenshot()),'in-motion frame '+name)
   }
   assert.equal((await seek(duration)).id,'year-2027')
   assert.deepEqual(errors,[])
   assert.equal(await p.evaluate(()=>localStorage.getItem('finisveld:math-2026:reader')),null)
   console.log(edition,cues.length,'cues',duration,'ms, identical sampled frames')
   await p.close()
  }
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1})
