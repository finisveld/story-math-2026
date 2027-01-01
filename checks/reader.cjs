const {chromium}=require('playwright-core')
const chrome=process.env.BROWSER_PATH||process.env.CHROME_PATH
const {pathToFileURL}=require('url')
const path=require('path'),assert=require('assert/strict')
process.chdir(path.resolve(__dirname,'..'))
require('node:fs').mkdirSync('.checks',{recursive:true})
const url=pathToFileURL(path.resolve('.renders/math-2026-short.html')).href
async function main(){
 const browser=await chromium.launch({headless:true,executablePath:chrome||undefined,channel:chrome?undefined:'chrome',args:['--disable-background-networking','--no-first-run']})
 try{
 const ctx=await browser.newContext({viewport:{width:1280,height:820},offline:true})
 const p=await ctx.newPage()
 p.on('pageerror',e=>{console.error(e);process.exitCode=1})
 p.setDefaultTimeout(2500)
 const click=async s=>{
   await p.locator(s).click()
   if(['#cut','#favorites [data-jump]','#resume'].includes(s)){
     await p.waitForLoadState()
     await p.evaluate(()=>document.fonts.ready.then(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve())))))
   }
 }
 const menu=async()=>{await click('#gear');await click('#book')}
 const switchCut=async()=>{await click('#gear');await click('#editions');await click('#cut')}
 // Citation rows have a positioned footer as their offset parent.
 const go=async s=>{await p.locator(s).evaluate(e=>{
   const r=e.getBoundingClientRect()
   scrollTo(0,scrollY+r.top+.125*r.height)
 });await p.waitForTimeout(220)}
 const expectPosition=async s=>{const f=await p.locator(s).evaluate(e=>{const r=e.getBoundingClientRect();return -r.top/r.height});console.log(s,f);assert.ok(Math.abs(f-.125)<.003)}
 await p.goto(url)
 const focus=()=>p.evaluate(()=>document.activeElement.id)
 await p.focus('#gear')
 await p.keyboard.press('Enter')
 assert.equal(await focus(),'play')
 await p.keyboard.press('Tab')
 assert.equal(await focus(),'book')
 await p.keyboard.press('Enter')
 assert.equal(await focus(),'remember')
 await p.keyboard.press('Escape')
 assert.equal(await focus(),'book')
 await p.keyboard.press('Escape')
 assert.equal(await focus(),'gear')
 await switchCut()
 await go('#collatz')
 await menu();await click('#remember')
 await p.screenshot({path:'.checks/bookmark.png'})
 assert.equal(await p.locator('#favorites>div').count(),1)
 await p.keyboard.press('Escape');await p.keyboard.press('Escape')
 await switchCut()
 await menu();await click('#favorites [data-jump]')
 await expectPosition('#collatz')
 await p.setViewportSize({width:390,height:844})
 await p.waitForTimeout(350)
 await expectPosition('#collatz')
 await go('#papers')
 await menu();await click('#browse')
 const input=p.locator('dialog input')
 const check=async(n)=>assert.equal(await p.locator('dialog li:visible').count(),n)
 await check(382)
 await input.fill('＃３８７');await check(1)
 assert.match(await p.locator('dialog output').innerText(),/8 篇/)
 await p.locator('#division').selectOption('0')
 await check(0)
 await p.locator('#division').selectOption('')
 await input.fill('pi');await check(1)
 await input.fill('ζ');await check(1)
 await input.fill('BSD');await check(3)
 await p.screenshot({path:'.checks/filter.png'})
 await click('#close')
 await p.evaluate(()=>scrollTo(0,document.documentElement.scrollHeight))
 await p.waitForTimeout(150)
 const bottom=async()=>assert.ok(await p.evaluate(()=>Math.abs(document.documentElement.scrollHeight-innerHeight-scrollY)<=1))
 await bottom()
 for(const viewport of [{width:1280,height:820},{width:320,height:568},{width:390,height:844}]){
   await p.setViewportSize(viewport)
   await p.waitForTimeout(200)
   await bottom()
 }
 await go('#unit-distance')
 await p.waitForTimeout(700)
 await p.goto('about:blank')
 await p.goto(url)
 // An accidental reopen without scrolling must not overwrite the last reading point.
 await p.waitForTimeout(650)
 await p.goto('about:blank')
 await p.goto(url)
 await menu()
 await click('#resume')
 await expectPosition('#unit-distance')
 await menu()
 await click('#favorites button+button')
 assert.equal(await p.locator('#favorites>div').count(),0)
 // Back and reload must restore the latest scroll, even with an older transfer hash.
 const settled=()=>p.evaluate(()=>document.fonts.ready.then(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve())))))
 await p.goto(url+'?progress=0.125#unit-distance')
 await settled()
 await expectPosition('#unit-distance')
 await go('#papers')
 await p.reload()
 await settled()
 await expectPosition('#papers')
 await switchCut()
 await p.goBack()
 await settled()
 await expectPosition('#papers')
 await menu()
 await p.locator('nav a[href$="#unit-distance"]').press('Enter')
 assert.equal(await focus(),'unit-distance')
 await p.keyboard.press('Tab')
 assert.ok(await p.locator('[data-handle]:focus').count())
 // Anchor a citation by its own row in the edition, not the size of the footer.
 for(const ref of ['#ref-unit-distance','#old-doubts','#riemann-press']){
   await go(ref)
   await switchCut()
   await p.waitForFunction(id=>{
     const r=document.querySelector(id).getBoundingClientRect()
     return Math.abs(r.top+.125*r.height)<1.6
   },ref)
 }
 await p.addInitScript(()=>{
   const missing={id:'removed',fraction:.75,long:false,fallback:null}
   const older={...missing,id:'obsolete',fallback:'papers'}
   localStorage.setItem('finisveld:math-2026:reader',JSON.stringify({version:1,last:missing,marks:[missing,older]}))
 })
 await p.goto(url)
 await menu()
 assert.ok(await p.locator('#resume').isHidden())
 assert.ok(await p.locator('#favorites [data-jump]').first().isDisabled())
 await click('#favorites div:first-child button+button')
 assert.equal(await p.locator('#favorites>div').count(),1)
 await click('#favorites [data-jump]')
 assert.ok(Math.abs(await p.locator('#papers').evaluate(el=>el.getBoundingClientRect().top))<1)
 console.log('reader checks OK')
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1})
