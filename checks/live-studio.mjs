import assert from 'node:assert/strict'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {chromium} from 'playwright-core'
import {studio} from '../web-film.config.mjs'
import {studioTiming} from '../scripts/studio.mjs'

async function checkPortable(browser){
  for(const cut of ['full','short']){
    const clock=studioTiming('src/director/timing.json',cut).currentClock()
    for(const suffix of ['','-en']){
      const filename='math-2026-'+(cut==='full'?'reader':'short')+suffix+'.html'
      const entry=resolve(process.env.MATH_READERS||'.web-film/editions',filename)
      const page=await browser.newPage({viewport:{width:1920,height:1080},offline:true})
      const errors=[]
      page.on('pageerror',err=>errors.push(err.message))
      await page.goto(pathToFileURL(entry).href+'?studio&film')
      const actual=await page.evaluate(async()=>{
        await window.mathDirectorFrame(0)
        return window.mathTiming()
      })
      assert.deepEqual(actual,clock,filename+' has a different clock from the saved edit')
      assert.deepEqual(errors,[])
      await page.close()
    }
  }
}

async function checkLive(browser,config){
  for(const path of ['/math-2026/','/math-2026/en/short/']){
    const url=new URL(config.url)
    url.pathname=path
    const page=await browser.newPage({viewport:{width:config.width,height:config.height}})
    const errors=[]
    page.on('pageerror',err=>errors.push(err.message))
    await page.goto(url.href)
    await page.waitForFunction(()=>window.filmStudio)
    const data=await page.evaluate(()=>window.filmStudio.timeline())
    const clock=await page.evaluate(()=>window.mathTiming())
    assert.deepEqual(data.scenes.map(({ms,id})=>({ms,id})),clock.cues)
    assert.equal(data.duration,clock.duration)
    assert.equal(data.scenes.length,path.includes('short')?56:114)
    assert.deepEqual(clock,studioTiming('src/director/timing.json',path.includes('short')?'short':'full').currentClock())
    for(const track of data.tracks){
      assert.ok(track.items.length)
      let last=-1
      for(const item of track.items){
        assert.ok(item.ms>=last&&item.ms<clock.duration)
        if(item.end!==undefined)assert.ok(item.end>item.ms&&item.end<=clock.duration)
        last=item.ms
      }
    }
    const papers=data.chapters.find(ch=>ch.id==='papers')
    assert.ok(papers.label.includes('722')||papers.label.includes('October'))
    const detail=data.scenes.find(s=>s.id==='papers-detail')
    assert.equal(papers.ms,data.scenes.find(s=>s.id==='papers').ms)
    assert.ok(detail.ms>papers.ms)
    const events=await page.evaluate(({ms,hold,travel,id})=>{
      const events=[]
      window.filmStudio.subscribe(ms=>events.push(ms))
      window.filmStudio.seek(ms)
      window.filmStudio.edit({[id]:{hold:hold+400,travel:travel+100}})
      const longer=window.filmStudio.timeline()
      window.filmStudio.edit({})
      window.filmStudio.seek(ms)
      window.manualEvents=events
      return {duration:longer.duration,original:window.filmStudio.timeline().duration}
    },detail)
    assert.deepEqual(events,{duration:data.duration+500,original:data.duration})
    await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))))
    assert.deepEqual(await page.evaluate(()=>window.manualEvents),[])
    const image=await page.screenshot()
    await page.mouse.move(450,440)
    await page.mouse.wheel(0,240)
    await page.waitForFunction(()=>window.manualEvents.length)
    const manual=await page.evaluate(()=>window.manualEvents.at(-1))
    assert.ok(manual>detail.ms)
    await page.evaluate(ms=>window.filmStudio.seek(ms),detail.ms)
    assert.ok(image.equals(await page.screenshot()),'reverse seek after scroll')
    assert.deepEqual(errors,[])
    console.log(path,data.chapters.length,'chapters',data.scenes.length,'scenes',data.duration,'ms')
    await page.close()
  }
}

const config=process.argv.includes('--portable')?null:await studio()
let browser
try{
  const executablePath=process.env.BROWSER_PATH
  browser=await chromium.launch(executablePath?{executablePath}:{channel:'chrome'})
  if(config)await checkLive(browser,config)
  else await checkPortable(browser)
}finally{
  await browser?.close()
  await config?.close()
}
