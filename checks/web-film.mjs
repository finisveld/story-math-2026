// Check the portable pictures and optionally the matching narrated feature.
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {pathToFileURL} from 'node:url'
import {parseArgs} from 'node:util'
import {chromium} from 'playwright-core'
import config from '../web-film.config.mjs'

const {values:{movie,variant:edition}}=parseArgs({options:{movie:{type:'string'},variant:{type:'string'}}})
if (movie || edition) assert.ok(movie && ['zh-full','en-full'].includes(edition),
  'Use --movie <file.mp4> with --variant zh-full or en-full')

// Inspect the muxed picture. A static phrase must retain its ink even while
// the illustration and other phrases change. Measure its box in the reader
// so the check follows both languages and edits to earlier shots.
async function checkMovie(page,at,fps,viewport) {
  function decode(start,count,filter,size) {
    const frames=execFileSync('ffmpeg',['-v','error','-xerror','-ss',String(start/fps),'-i',movie,
      '-an','-frames:v',String(count),'-vf',filter+',format=gray','-f','rawvideo','-'],
      {maxBuffer:count*size+1024})
    assert.equal(frames.length,count*size,`Incomplete picture from frame ${start}`)
    return Array.from({length:count},(_,i)=>frames.subarray(i*size,(i+1)*size))
  }
  const failures=[]
  for (const id of ['arithmetic','steps','cap-limit','gold']) {
    // The 512-dot close-up covers the body until it cuts to the bound.
    // Its first phrase is permanent. The explanation underneath used to vanish.
    const bound=id==='cap-limit'
    const offset=(bound?4:2)*fps
    const start=at(id)+offset
    await page.evaluate(f=>window.sample.seekFrame(f),start)
    const phrases=page.locator('#'+id+' .answer .phrase-cue')
    const {x,y,w,h,hold}=await (bound?phrases.last():phrases.first()).evaluate(el=>{
      const box=el.getBoundingClientRect()
      return {x:Math.floor(box.left),y:Math.floor(box.top),w:Math.ceil(box.width),h:Math.ceil(box.height),
        hold:Number(el.closest('section').dataset.hold)}
    })
    const count=Math.floor(hold*fps/1000)-offset
    assert.ok(count>0 && w*h>0,`Check the reading interval in ${id}`)
    const crop=`scale=${viewport.width}:${viewport.height},crop=${w}:${h}:${x}:${y}:exact=1`
    // Gold uses light type on a dark background.
    const ink=decode(start,count,crop,w*h).map(frame=>{
      const dark=frame.reduce((n,v)=>n+(v<160),0)
      return id==='gold'?frame.length-dark:dark
    })
    // Leave headroom for resampling and lossy compression at glyph edges.
    const peak=Math.max(...ink)
    const missing=ink.flatMap((n,i)=>n<=peak/2?[start+i]:[])
    if (missing.length) failures.push(`${id} lost ink in ${missing.length} frames starting at ${missing[0]}`)
  }
  const landing=at('last-j')
  const [before,after]=decode(landing-1,2,'scale=64:36',64*36)
  const delta=before.reduce((n,v,i)=>n+Math.abs(v-after[i]),0)/before.length
  if (delta>2) failures.push(`Flash on arrival at frame ${landing-1}`)
  assert.deepEqual(failures,[],movie)
  console.log(movie,'decoded lesson text and closing transition passed')
}

const executablePath = process.env.BROWSER_PATH
const browser = await chromium.launch({
  ...(executablePath ? {executablePath} : {channel:'chrome'}),
  args:['--disable-gpu','--disable-threaded-scrolling','--run-all-compositor-stages-before-draw','--hide-scrollbars']
})
try {
  for (const variant of edition?[edition]:['zh-full','en-full','zh-short','en-short']) {
    const {entry,query,fps,viewport,holds,data,shots,adapter} = await config({variant,quality:'preview'})
    const page = await browser.newPage({viewport,offline:true})
    const errors = []
    page.on('pageerror',err=>errors.push(err.name))
    await page.goto(pathToFileURL(entry).href+'?'+query)
    await page.addScriptTag({path:adapter})
    await page.evaluate(async ctx=>{
      window.sample = await window.webFilmAdapter(window,ctx)
    },{fps,density:1,data})
    const cdp = await page.context().newCDPSession(page)
    async function pixels(frame,rehearsal=false) {
      await page.evaluate(([f,rate,normal])=>normal
        ? window.mathDirectorFrame(f*1000/rate) : window.sample.seekFrame(f),[frame,fps,rehearsal])
      const {data} = await cdp.send('Page.captureScreenshot',{format:'png',fromSurface:true,optimizeForSpeed:true})
      return createHash('sha256').update(data,'base64').digest('hex')
    }
    assert.ok(holds.length,variant+' has no declared holds')
    for (const {start,end} of holds) {
      const id = shots.find(s=>s.start===start).id
      const first = await pixels(start)
      for (const f of [end-1,Math.floor((start+end)/2)])
        assert.equal(await pixels(f),first,`${variant} ${id} moved at frame ${f}`)
    }
    const notebooks = shots.find(s=>s.id==='reciprocity')
    assert.ok(!holds.some(h=>h.start<notebooks.end&&h.end>notebooks.start))
    assert.notEqual(await pixels(notebooks.start+60),await pixels(notebooks.start+210))
    const samples = [0,48,95,shots.find(s=>s.id==='steps').start+90,notebooks.start+210,
      shots.find(s=>s.id==='rank').end-6,shots.at(-1).end-1]
    const expected = new Map()
    for (const f of samples) expected.set(f,await pixels(f,true))
    for (const f of samples.reverse())
      assert.equal(await pixels(f),expected.get(f),`${variant} reverse seek differs at frame ${f}`)

    // A worker can finish a transition and jump straight to a later block
    // of the incoming shot. Compare its very first paint with a clean seek.
    const shot = id => shots.find(s=>s.id===id)
    const at = id => shot(id).start
    const entries = ['arithmetic','words','steps','cap','cap-limit','silver','gold']
      .filter(id=>shot(id))
      .map(id=>[id,shot(id).end-2*fps,at(id)-7])
    entries.push(['seven',shot('seven').end-2*fps,at('seven')-6],
      ['unity',at('unity')+174,at('unity')-9])
    if (shot('title-roll')) entries.push(['title-roll',at('title-roll')-3,at('title-roll')+7*fps])
    for (const [id,target,previous] of entries) {
      const clean = await pixels(target,true)
      await page.evaluate(f=>window.sample.seekFrame(f),previous)
      assert.equal(await pixels(target),clean,`${variant} ${id} changed after frame ${previous}`)
    }
    // The drawing still moves while the first line of the problem stays
    // printed. This line used to disappear for one two-second render block.
    if (variant.endsWith('-full')) {
      const start=at('steps')+16*fps
      await page.evaluate(f=>window.sample.seekFrame(f),at('steps')-7)
      for (const frame of [start,start+2*fps-1,start+2*fps]) {
        await page.evaluate(f=>window.sample.seekFrame(f),frame)
        const ink=await page.locator('#steps .answer .phrase-cue').first().evaluate(el=>getComputedStyle(el).opacity)
        assert.equal(ink,'1',`${variant} apple pie text at frame ${frame}`)
      }
      const landing=at('last-j')
      assert.equal(await pixels(landing-1),await pixels(landing),`${variant} blue flash after the question`)
    }
    if (variant.startsWith('en-')) {
      const title=at('cohomology')
      const resize=async width=>{
        await page.setViewportSize({...viewport,width})
        await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))))
      }
      await pixels(title+2*fps,true)
      const line=await pixels(title+4*fps)
      await resize(viewport.width-10)
      await resize(viewport.width)
      assert.equal(await pixels(title+4*fps),line,`${variant} title shifted during reflow`)
    }
    if (movie) await checkMovie(page,at,fps,viewport)
    assert.deepEqual(errors,[])
    console.log(variant,holds.length,'still intervals,',samples.length,'reverse seeks and',entries.length,'transition seeks passed')
    await page.close()
  }
} finally { await browser.close() }
