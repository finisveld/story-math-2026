// Capture the unbroken transition from 2026 into the first pages from the
// offline studio. Decode all four schedules, including the short edits.
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync} from 'node:fs'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {chromium} from 'playwright-core'

const chrome=process.env.BROWSER_PATH
const browser=await chromium.launch({channel:chrome?undefined:'chrome',executablePath:chrome,
  args:['--hide-scrollbars','--disable-gpu','--disable-smooth-scrolling']})
mkdirSync('.checks/year',{recursive:true})
async function render(cut,lang){
  const file='math-2026-'+cut+(lang==='en'?'-en':'')
  const out='.checks/year/'+file+'.mp4'
  const page=await browser.newPage({offline:true,viewport:{width:1280,height:720}})
  const errors=[]
  page.on('pageerror',error=>errors.push(error.message))
  try{
    await page.goto(pathToFileURL(resolve('.renders/'+file+'.html')).href+'?studio')
    const cues=await page.evaluate(async()=>{
      await window.mathDirectorFrame(0)
      return window.mathTiming().cues
    })
    const year=cues.findIndex(c=>c.id==='year-2026')
    assert.ok(year>=0)
    const next=cues[year+1]
    assert.equal(next.id,'first-pages')
    const session=await page.context().newCDPSession(page)
    const ff=spawn('ffmpeg',['-hide_banner','-loglevel','error','-y','-f','image2pipe','-framerate','30',
      '-vcodec','mjpeg','-i','pipe:0','-an','-c:v','libx264','-preset','veryfast','-threads','4',
      '-crf','16','-pix_fmt','yuv420p','-movflags','+faststart',out],{stdio:['pipe','inherit','inherit']})
    const done=once(ff,'close')
    try{
      const count=Math.ceil((next.ms+3300-cues[year].ms)*30/1000)
      for(let i=0;i<count;i++){
        const ms=cues[year].ms+i*1000/30
        const pose=await page.evaluate(t=>window.mathDirectorFrame(t),ms)
        assert.equal(pose.id,ms<next.ms?'year-2026':'first-pages')
        const {data}=await session.send('Page.captureScreenshot',{format:'jpeg',quality:96})
        if(!ff.stdin.write(Buffer.from(data,'base64')))await once(ff.stdin,'drain')
      }
    }finally{ff.stdin.end()}
    assert.equal((await done)[0],0)
    assert.deepEqual(errors,[])
    console.log(out,next.ms-cues[year].ms,'ms to first pages')
  }finally{await page.close()}
}
try{
  for(const cut of ['reader','short'])await Promise.all(['zh','en'].map(lang=>render(cut,lang)))
}finally{await browser.close()}
