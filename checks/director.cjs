const {chromium}=require('playwright-core')
const chrome=process.env.BROWSER_PATH||process.env.CHROME_PATH
const {pathToFileURL}=require('url')
const path=require('path'),assert=require('assert/strict')
process.chdir(path.resolve(__dirname,'..'))
require('node:fs').mkdirSync('.checks',{recursive:true})
const live=process.argv.includes('--dev')
const url=pathToFileURL(path.resolve('.renders/math-2026-short.html')).href
async function main(){
const b=await chromium.launch({headless:true,executablePath:chrome||undefined,channel:chrome?undefined:'chrome',args:['--disable-background-networking','--no-first-run']})
try{
 for(const long of [false,true]){
  const p=await b.newPage({viewport:long?{width:390,height:844}:{width:1366,height:768},offline:!live,reducedMotion:long?'reduce':'no-preference'})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.addInitScript(()=>{
    let callback,ms=0
    Object.defineProperty(performance,'now',{value:()=>ms})
    window.requestAnimationFrame=fn=>{callback=fn;return 1}
    window.cancelAnimationFrame=()=>callback=null
    window.step=n=>{ms+=n;callback?.(ms);dispatchEvent(new Event('scroll'))}
  })
  await p.goto(live?(process.env.STORY_PREVIEW||'http://127.0.0.1:4398')+'/math-2026/'+(long?'':'short/'):long?url.replace('-short.html','-reader.html'):url)
  await p.evaluate(()=>document.fonts.ready)
  const result=await p.evaluate(long=>{
    const q=s=>document.querySelector(s)
    const click=s=>q(s).click()
    const rows=[...document.querySelectorAll('section:not([hidden])')]
    click('#gear');click('#play')
    const bad=[]
    for(const [index,s] of rows.entries()){
      step(0)
      if(Math.abs(s.getBoundingClientRect().top)>1&&!s.classList.contains('year'))bad.push([s.id,scrollY,s.offsetTop])
      if(s.id==='unit-distance'&&q('.keys output').textContent!=='4 条线')bad.push('square')
      if(s.id==='papers'&&!q('#papers figcaption').textContent.includes(long?'722 /':'1 /'))bad.push('paper')
      if(long&&s.id==='papers'&&!q('#papers figcaption').textContent.includes('3 篇撤回'))bad.push('reduced withdrawal count')
      const duration=Number(s.dataset.hold)
      step(duration/2)
      if(index===2){
        click('#gear')
        step(102000)
        click('#gear');click('#play')
      }
      step(duration/2)
      if(['unit-distance','papers'].includes(s.id)){
        const half=Number(s.dataset.detailTravel)/2
        step(half)
        if(long&&s.id==='unit-distance'){
          click('#gear');step(120000);click('#gear');click('#play')
        }
        step(half)
        if(!long&&s.id==='unit-distance'&&q('#plane line.extra'))bad.push('early diagonal')
        step(1450)
        if(s.id==='unit-distance'&&q('.keys output').textContent!=='5 条线')bad.push('slant')
        if(s.id==='papers'&&!q('#papers figcaption').textContent.includes('722'))bad.push('overview')
        step(Number(s.dataset.detailHold)-1450)
      }
      if(index<rows.length-1){
        const half=Number(s.dataset.travel)/2
        step(half)
        if(!long&&s.id==='mail'&&(!q('#gold figure')||q('#projection')))bad.push('medal')
        step(half)
      }
    }
    const end=q('#year-2027 article').getBoundingClientRect().top
    const paused=q('#play').getAttribute('aria-pressed')
    click('#gear');click('#play')
    step(0)
    const restart=scrollY
    if(!long){
      // Pause and change owner in the middle of a reveal. Neither event
      // should reveal the answer or reset the pose behind the controls.
      step(Number(rows[0].dataset.hold)+Number(rows[0].dataset.travel)/2)
      const state=()=>[scrollY,q('#arithmetic').className,q('#arithmetic .exposed')?.innerText].join('/')
      const pose=state()
      click('#gear')
      if(state()!==pose)bad.push('pause changed the illustration')
      document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'PageDown',bubbles:true}))
      step(100)
      if(state()!==pose)bad.push('keyboard ownership moved the scene before scrolling')
      const target=q('#steps')
      scrollTo(0,target.offsetTop+Math.floor((target.offsetHeight-innerHeight)*.42))
      step(0)
      const image=()=>q('#steps canvas').toDataURL()
      const current=image(),start=scrollY
      click('#gear');click('#play')
      if(scrollY!==start||current!==image())bad.push('different initial frame')
      step(840)
      if(scrollY<=start||current===image())bad.push('no motion in the hold')
      const last=image()
      click('#gear');step(10)
      if(image()!==last)bad.push('last frame lost on pause')
    }
    return {count:rows.length,bad,end,paused,restart}
  },long)
  console.log(result,errors)
  assert.deepEqual(errors,[])
  assert.equal(result.count,long?112:54)
  assert.deepEqual(result.bad,[])
  assert.ok(Math.abs(result.end)<=1)
  assert.equal(result.paused,'false')
  assert.equal(result.restart,0)
  await p.close()
 }
}finally{await b.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1})
