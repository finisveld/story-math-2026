// Run against the local screener after a mix and a final picture export.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const {chromium} = require('playwright-core')
const {master} = require('../scripts/film-profile.json')

process.chdir(path.resolve(__dirname, '..'))
const port = Number(process.env.MOVIE_PORT || 4418)
const editions = ['full-en','full-zh','short-en','short-zh']
const compact = text => text.replace(/\s/g,'')

async function screen(browser, edition) {
  assert.ok(editions.includes(edition), 'Choose a cut and language from '+editions.join(', '))
  const [cut,lang] = edition.split('-')
  const full = cut === 'full'
  const url = 'http://127.0.0.1:'+port+'/math-2026/'+lang+(full?'/full/':'/')
  const mix = full ? 'moss-full-'+lang : 'moss-short-48/'+lang
  const clock = JSON.parse(fs.readFileSync('.cache/'+mix+'/timing.json'))
  const page = await browser.newPage({viewport:{width:1280,height:720}})
  const errors = []
  page.on('pageerror', error=>errors.push(error.message))
  try {
    const response = await page.goto(url,{waitUntil:'domcontentloaded'})
    assert.equal(response.status(),200,url)
    await page.waitForFunction(()=>document.querySelector('video')?.readyState>=2)
    const media = await page.locator('video').evaluate(video=>{
      video.textTracks[0].mode='showing'
      return [video.videoWidth,video.videoHeight,video.duration,video.textTracks[0].language]
    })
    assert.deepEqual(media.slice(0,2),[master.width,master.height])
    assert.ok(Math.abs(media[2]*1000-clock.duration)<34)
    assert.equal(media[3].split('-')[0],lang)
    await page.waitForFunction(()=>document.querySelector('video').textTracks[0].cues?.length)
    const cues = await page.evaluate(()=>Array.from(document.querySelector('video').textTracks[0].cues,
      c=>({start:Math.round(c.startTime*1000),end:Math.round(c.endTime*1000),text:c.text})))
    assert.equal(compact(cues.map(c=>c.text).join('')),compact(clock.takes.map(t=>t.text).join('')))
    for(const take of clock.takes) {
      const middle=(take.start+take.end)/2
      const cue=cues.find(c=>c.start<=middle&&middle<c.end)
      assert.ok(cue&&compact(take.text).includes(compact(cue.text)),take.id)
    }
    const at = scene=>clock.takes.find(t=>t.scene===scene).start+300
    for (const [width,height,scene] of [[1280,720,'current'],[390,844,'current'],
                                       [390,844,'unit-reveal'],[844,390,'unit-reveal']]) {
      await page.setViewportSize({width,height})
      const cue=await page.locator('video').evaluate(async (v,ms)=>{
        await new Promise(resolve=>{
          v.addEventListener('seeked',resolve,{once:true})
          v.currentTime=ms/1000
        })
        await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
        const {line,position,size}=v.textTracks[0].activeCues[0]
        return {line,position,size}
      },at(scene))
      if(width<=height) {
        assert.ok(cue.line>50+50*(width*9/16)/height&&cue.line<=78)
        assert.equal(cue.position,50)
      } else if(scene==='current') assert.ok(cue.position-cue.size/2>50)
      else assert.equal(cue.line,2)
    }
    assert.deepEqual(errors,[])
    console.log(edition,media.slice(0,3),cues.length,'captions, portrait and landscape verified')
  } finally { await page.close() }
}

async function main() {
  const bin=process.env.BROWSER_PATH
  const browser=await chromium.launch({channel:bin?undefined:'chrome',executablePath:bin,args:['--mute-audio']})
  try {
    for(const edition of process.argv.length>2?process.argv.slice(2):editions)await screen(browser,edition)
  } finally { await browser.close() }
}
main().catch(error=>{console.error(error);process.exitCode=1})
