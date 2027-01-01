// The voice cut samples the reader's existing animation clock at editorial marks.
// Each row starts with an output millisecond and a reader scene. The pairs that
// follow are [output offset, local reader time]. A new row is a cut.
const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')
const {pathToFileURL} = require('node:url')
const {chromium} = require('playwright-core')

const edit = [
  [0, 'answer-line', [0,0], [1500,1500], [3000,4700]],
  [3000, 'arithmetic', [0,0], [380,680], [1000,4550], [1940,6920], [2800,9280], [4400,10950]],
  [7400, 'words', [0,0], [450,1200], [1450,4800], [1900,6150], [2840,9000], [3110,9850], [3380,10900], [4100,11080]],
  [11500, 'steps', [0,0], [450,1200], [1320,4000], [2310,6800], [2940,8200], [4480,12100], [5080,15000], [6260,17200], [8100,20000]],
  [19600, 'cap', [0,0], [360,1150], [1050,4500], [1230,5900], [1610,7100], [1900,8000]],
  [21500, 'silver', [0,0], [450,1110], [1140,2950], [2300,4900], [4000,7500]],
  [25500, 'inbox', [0,0], [420,1050], [910,2740], [1440,4740]],
  [26940, 'mail', [0,20], [2060,2080]],
  [29000, 'gold', [0,0], [1240,2040], [2210,4170], [2760,5300], [5000,7280]],
  [34000, 'library', [0,0], [3370,3520], [4080,5170], [4330,5430], [8000,8240]],
  [42000, 'beyond', [0,2780], [2600,13000], [3500,16100]],
  [45500, 'year-2026', [0,0], [1490,4800], [2500,7900]],
]
const length = 48000
const fps = 30
function sourceTime(at, t) {
  const [start,id,...marks] = edit.findLast(row => row[0] <= t)
  const x = t-start
  for (let i=1; i<marks.length; i++) {
    const [a,from] = marks[i-1], [b,to] = marks[i]
    if (x<=b) return at[id] + from + (to-from)*(x-a)/(b-a)
  }
  throw Error('No edit at '+t)
}

// Leave the full explanations and study notes in the reading editions.
// The opening film has room for one question or result alongside the picture.
const treatment = `
  .recording :is(#arithmetic,#steps,#cap,#silver,#gold,#library,#beyond) .answer,
  .recording:lang(zh) #words .answer .phrase-cue:nth-child(n+2),
  .recording:lang(en) #words .answer .phrase-cue:nth-child(n+3) { display:none!important }
  .recording :is(#arithmetic,#silver,#gold) .words { align-content:center }
  .recording #steps:not(.audited) .prompt .phrase-cue { display:none }
  .recording #steps:not(.audited):not(.in-focus) .prompt::before { content:attr(data-ask) }
  .recording #library h2 { text-wrap:balance }
`

async function record(lang, inspect) {
  assert.ok(['zh','en'].includes(lang))
  const {width,height,pageOptions,scaleArg,cache,revision,checkFrame}=require('./film-profile.cjs')(inspect||process.argv.includes('--preview'))
  const file=path.resolve('.renders/math-2026-short'+(lang==='en'?'-en':'')+'.html')
  const out=path.resolve('.cache/moss-short-48',lang,inspect?'inspection':cache('intro'))
  const rev=revision(file,__filename)
  fs.mkdirSync(out,{recursive:true})
  const manifest=path.join(out,'index.json')
  if(!inspect&&fs.existsSync(manifest)) fs.unlinkSync(manifest)
  const browser=await chromium.launch({channel:process.env.BROWSER_PATH?undefined:'chrome',
    executablePath:process.env.BROWSER_PATH, headless:true, args:[scaleArg,'--disable-gpu','--disable-threaded-scrolling',
      '--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows',
      '--disable-smooth-scrolling','--hide-scrollbars','--mute-audio']})
  try {
    let index=0
    const errors=[]
    const samples=[0,2250,3350,4540,6350,7690,8980,9910,11000,12120,13200,14800,17900,
      21050,23600,24680,26400,27500,30400,32800,35600,38100,40250,43200,46200,47800]
    const times=inspect?samples:Array.from({length:length*fps/1000},(_,n)=>n*1000/fps)
    async function worker(){
      const p=await browser.newPage(pageOptions)
      p.on('pageerror',e=>errors.push(e.message))
      await p.goto(pathToFileURL(file).href+'?studio&film')
      await p.waitForFunction(()=>!!window.mathTiming)
      await p.addStyleTag({content:treatment})
      const at=await p.evaluate(async()=>{
        await window.mathDirectorFrame(0)
        const phrases=Array.from(document.querySelectorAll('#steps .answer .phrase-cue'))
        const end=document.documentElement.lang==='en'?3:2
        document.querySelector('#steps .prompt').dataset.ask=phrases.slice(1,end).map(p=>p.textContent).join('').trim()
        return Object.fromEntries(window.mathTiming().cues.map(row=>[row.id,row.ms]))
      })
      assert.equal(sourceTime(at,length),at['first-pages'])
      const cdp=await p.context().newCDPSession(p)
      while (index<times.length) {
        const n=index++, t=times[n], ms=sourceTime(at,t)
        await p.evaluate(async ([ms,t])=>{
          document.getElementById('steps').classList.toggle('audited',t>=14400)
          const raf=window.requestAnimationFrame
          window.requestAnimationFrame=fn=>queueMicrotask(()=>fn(performance.now()))
          try {await window.mathDirectorFrame(ms)} finally {window.requestAnimationFrame=raf}
        },[ms,t])
        const {data}=await cdp.send('Page.captureScreenshot',{format:'jpeg',quality:96,fromSurface:true,optimizeForSpeed:true})
        fs.writeFileSync(path.join(out,(inspect?t:n)+'.jpg'),checkFrame(Buffer.from(data,'base64')))
      }
      await p.close()
    }
    const slots=Number(process.env.FILM_WORKERS||(inspect?2:4))
    assert.ok(Number.isInteger(slots)&&slots>0)
    await Promise.all(Array.from({length:slots},worker))
    assert.deepEqual(errors,[])
    if(!inspect)fs.writeFileSync(manifest,JSON.stringify({rev,width,height,frames:times.length}))
    console.log(lang, times.length, 'opening frames')
  } finally {await browser.close()}
}
module.exports={edit,sourceTime,length}
if(require.main===module) {
  process.chdir(path.resolve(__dirname,'..'))
  record(process.argv[2],process.argv.includes('--inspect')).catch(err=>{console.error(err);process.exitCode=1})
}
