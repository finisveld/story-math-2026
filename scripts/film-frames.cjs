const {chromium}=require('playwright-core')
const {pathToFileURL}=require('node:url')
const path=require('node:path'), assert=require('node:assert/strict'), fs=require('node:fs')
process.chdir(path.resolve(__dirname,'..'))
if(process.argv[2]==='--narrated'){
 require('./full-frames.cjs')
 return
}
const cut=process.env.FILM_CUT||'full'
assert.ok(['short','full'].includes(cut))
const lesson=process.argv.includes('--lesson')
const {pageOptions,scaleArg,cache,checkFrame,revision,width,height}=require('./film-profile.cjs')(lesson)
const out=lesson?'.cache/lesson-'+cut:cache('.cache/takes-'+cut)
const fps=30,src='.renders/math-2026-'+(cut==='short'?'short':'reader')+'.html'
fs.mkdirSync(out,{recursive:true})
const timing=JSON.parse(fs.readFileSync('.checks/projection-'+cut+'.json'))
const {duration,cues}=timing
const frame=t=>Math.ceil(t*fps/1000)
const href=pathToFileURL(path.resolve(src)).href+'?studio&film'
const rev=revision(src,__filename)
const first=lesson?0:+(process.argv[2]||0)
const end=lesson?cues.findIndex(row=>row.id==='silver'):+(process.argv[3]||cues.length)
assert.ok(first>=0)
assert.ok(end>first,'Nothing to capture')
const workers=+(process.env.FILM_WORKERS||5)
async function main(){
 const chrome=process.env.BROWSER_PATH
 const browser=await chromium.launch({headless:true,channel:chrome?undefined:'chrome',executablePath:chrome,args:[
  scaleArg,'--disable-gpu','--disable-threaded-scrolling','--run-all-compositor-stages-before-draw',
  '--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows',
  '--disable-smooth-scrolling','--hide-scrollbars','--mute-audio']})
 const start=Date.now()
 let idx=first, images=0
 async function worker(){
  const p=await browser.newPage(pageOptions)
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.goto(href,{timeout:90000})
  await p.addStyleTag({content:'.recording .past-sources,.recording .voices-label a,.recording a[href="#riemann-press"]{visibility:hidden!important} .recording #titles{scrollbar-width:none}'})
  const meta=await p.evaluate(async()=>{
   await window.mathDirectorFrame(0)
   const schedule=window.mathTiming()
   const sections=Object.fromEntries([...document.querySelectorAll('main section')].map(s=>[s.id,{hold:Number(s.dataset.hold),beat:s.dataset.beat,focus:Number(s.dataset.focusEnd)||0}]))
   // Studio seeks write a complete frame. CDP capture flushes layout and painting.
   window.seekFilm=async(ms)=>{
    const raf=window.requestAnimationFrame
    window.requestAnimationFrame=fn=>queueMicrotask(()=>fn(performance.now()))
    try {return await window.mathDirectorFrame(ms)}
    finally {window.requestAnimationFrame=raf}
   }
   return {schedule,sections,takes:[...document.querySelectorAll('main section:is(.engraved,[data-lesson])')].map(s=>s.id)}
  })
  assert.deepEqual(meta.schedule,timing)
  const session=await p.context().newCDPSession(p)
  for(;;){
   const i=idx++
   if(i>=end)break
   const {ms,id}=cues[i], until=cues[i+1]?.ms??duration
   const folder=out+'/'+id, file=folder+'/index.json'
   fs.mkdirSync(folder,{recursive:true})
   if(fs.existsSync(file)){
    const data=JSON.parse(fs.readFileSync(file))
    if(data.rev===rev&&data.width===width&&data.height===height&&data.id===id&&
       data.a===frame(ms)&&data.frames[0]===data.a&&data.frames.every(n=>fs.existsSync(folder+'/'+n+'.jpg')))continue
   }
   const detail=id.endsWith('-detail')
   const {hold,beat,focus}=detail?{hold:until-ms}:meta.sections[id]
   const frames=[]
   let last='',settled=false,previous
   const a=frame(ms), b=frame(lesson&&i===end-1?ms+hold:until)
   const take=meta.takes.includes(id)
   if(id==='title-roll'&&!take)await p.evaluate(t=>window.seekFilm(t),ms)
   for(let n=a;n<b;n++){
    const t=n*1000/fps,local=t-ms,move=local>=hold
    const roll=id==='title-roll'&&local>=hold*.14&&local<hold*.94+80
    const live=beat&&local<({batch:2000,reprise:18000,needle:8500,strike:6500}[beat]??hold)
    let key
    if(take||move||roll||live||detail||['unit-distance','last-line','year-2027','papers'].includes(id))key=n
    else if(focus&&id!=='year-2027'&&local<focus+40){
      key=await p.evaluate(async({t,id})=>{
        await window.seekFilm(t)
        const s=document.getElementById(id),card=s.querySelector('.exposed')
        return 'type'+[card?.textContent,card?.style.getPropertyValue('--arrival'),
          s.querySelectorAll('.unfilled').length,s.querySelectorAll('.letter-wait').length,
          s.classList.contains('unprinted'),!!s.querySelector('.comparison')].join('/')
      },{t,id})
    }
    else if(id.endsWith('-line'))key=Math.floor(t/620)

    else if(settled)continue
    else if(detail||id.startsWith('year-')||id==='mail'||beat) {key='hold';settled=true}
    else {
      const state=await p.evaluate(async({t,id})=>{
       await window.seekFilm(t)
       const s=document.getElementById(id)
       return s.classList.contains('unprinted')?s.querySelectorAll('.letter-wait').length:-1
      },{t,id})
      key='type'+state
      settled=state<0
    }
    if(key===last)continue
    last=key
    if(!String(key).startsWith('type'))await p.evaluate(t=>window.seekFilm(t),t)
    const {data}=await session.send('Page.captureScreenshot',{format:'jpeg',quality:96,fromSurface:true,optimizeForSpeed:true})
    if(data===previous)continue
    previous=data
    fs.writeFileSync(folder+'/'+n+'.jpg',checkFrame(Buffer.from(data,'base64')))
    frames.push(n); images++
    if(images%300===0)console.log(new Date().toISOString(),images,Math.round(images*1000/(Date.now()-start))+' fps',id,n)
   }
   assert.equal(frames[0],a);assert.deepEqual(errors,[])
   fs.writeFileSync(file,JSON.stringify({id,rev,width,height,a,b,frames}))
   console.log(id,frames.length,Math.round((Date.now()-start)/1000)+'s')
  }
  await p.close()
 }
 try{await Promise.all(Array.from({length:Math.min(workers,end-first)},worker))}
 finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1})
