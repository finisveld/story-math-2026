// Check the actual portable pictures, independent of MP4 encoding or cache state.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {pathToFileURL} from 'node:url'
import {chromium} from 'playwright-core'
import config from '../web-film.config.mjs'

const executablePath = process.env.BROWSER_PATH
const browser = await chromium.launch({
  ...(executablePath ? {executablePath} : {channel:'chrome'}),
  args:['--disable-gpu','--disable-threaded-scrolling','--run-all-compositor-stages-before-draw','--hide-scrollbars']
})
try {
  for (const variant of ['zh-full','en-full','zh-short','en-short']) {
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
    assert.deepEqual(errors,[])
    console.log(variant,holds.length,'still intervals and',samples.length,'reverse seeks passed')
    await page.close()
  }
} finally { await browser.close() }
