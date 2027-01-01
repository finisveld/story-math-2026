// Check the Play link on the web and exact frames in the built reader.
const assert=require('node:assert/strict')
const path=require('node:path')
const {pathToFileURL}=require('node:url')
const {chromium}=require('playwright-core')

const live=process.argv.includes('--dev')
const chrome=process.env.BROWSER_PATH||process.env.CHROME_PATH
const years=['words','steps','cap','silver','inbox']

// A transformed text box can have the right dimensions even when the
// narrower article has cut off its ink. Check the pixels on the timeline.
async function checkWideYear(page,year,seek,start,viewport){
  await page.setViewportSize(viewport)
  await seek(0)
  const article=page.locator('#arithmetic article')
  const overflow=()=>article.evaluate(el=>getComputedStyle(el).overflowX)
  const normal=await overflow()
  for(const ms of [2830,3120,start,2830]){
    await seek(ms)
    if(ms===start){
      assert.equal(await overflow(),normal,'restore article clipping after the opening')
      continue
    }
    const clip=await year.boundingBox()
    const ink=await page.screenshot({clip})
    const full=await page.screenshot({clip,style:'#arithmetic article{overflow-x:visible!important}'})
    const blank=await page.screenshot({clip,style:'#arithmetic .close-year{visibility:hidden!important}'})
    assert.ok(ink.equals(full),'clipped 2020 at '+viewport.width+'px, '+ms+'ms')
    assert.ok(!ink.equals(blank),'missing 2020 at '+viewport.width+'px, '+ms+'ms')
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0)
  }
}

async function check(browser,short,en){
  const file='math-2026-'+(short?'short':'reader')+(en?'-en':'')+'.html'
  const url=live?(process.env.STORY_PREVIEW||'http://127.0.0.1:4398')+'/math-2026/'+(en?'en/':'')+(short?'short/':''):
    pathToFileURL(path.resolve(__dirname,'../.renders',file)).href
  const page=await browser.newPage({offline:!live,viewport:short?{width:390,height:844}:{width:1366,height:768}})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto(url+(live?'?play':'?studio'))
  const play=page.locator('#play')
  const cut=page.locator('.relay[data-cut=six]')
  const rule=cut.locator('[data-rule=years]')
  const year=page.locator('#arithmetic [data-form=model] .close-year')
  assert.equal(await page.locator('#answer-line').getAttribute('data-hold'),'1500')
  assert.equal(await page.locator('#projection').count(),0)
  if(live){
    await page.waitForSelector('#play[aria-pressed=true]',{state:'attached',timeout:5000})
    await page.waitForFunction(()=>document.querySelector('.relay [data-rule=years]')?.getBoundingClientRect().width>innerWidth*.6,null,{timeout:5000})
    assert.equal(await cut.locator('circle').count(),0)
    await page.mouse.move(75,100)
    await page.mouse.wheel(0,140)
    await page.waitForSelector('#play[aria-pressed=false]',{state:'attached',timeout:2500})
    for(const suffix of ['','?play#arithmetic','?play']){
      if(suffix==='?play')await page.emulateMedia({reducedMotion:'reduce'})
      await page.goto(url+suffix)
      await page.evaluate(async()=>{
        await document.fonts.ready
        await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)))
      })
      assert.notEqual(await play.getAttribute('aria-pressed'),'true',file+' '+suffix)
    }
    await page.emulateMedia({reducedMotion:'no-preference'})
    await page.goto(url+'?studio')
  }
  {
    const seek=ms=>page.evaluate(t=>window.mathDirectorFrame(t),ms)
    await seek(0)
    const at=await page.evaluate(()=>Object.fromEntries(window.mathTiming().cues.map(c=>[c.id,c.ms])))
    assert.equal(at.arithmetic,4700)
    await seek(1499)
    assert.equal(await cut.count(),0)
    const sum=await page.screenshot()
    await seek(1500)
    assert.equal(await rule.count(),1)
    assert.ok(sum.equals(await page.screenshot()),file+' no new mark on the first frame')
    const stroke=await rule.boundingBox()
    await seek(1800)
    assert.ok((await rule.boundingBox()).y>stroke.y+stroke.height,file+' lower stroke drops')
    await seek(2830)
    const timeline=await page.screenshot()
    assert.equal(await cut.locator('circle').count(),0)
    assert.deepEqual(await cut.locator('text').allTextContents(),['1960','1980','2000'])
    assert.equal(await year.textContent(),'2020')
    const scale=await rule.boundingBox(),date=await year.boundingBox()
    const intervals=(scale.x+scale.width-date.x-date.width/2)/scale.width*80
    assert.ok(Math.abs(intervals-6)<.2,file+' six years remain')
    await seek(3500)
    assert.ok(!(await cut.textContent()).includes('2020'),file+' use the article date once')
    assert.ok((await year.boundingBox()).width>page.viewportSize().width*.6)
    await seek(at.arithmetic-120)
    const settled=await year.boundingBox()
    await seek(at.arithmetic)
    assert.deepEqual(await year.boundingBox(),settled,file+' seamless handoff to the heading')
    await seek(at.arithmetic+9270)
    const hits=page.locator('#arithmetic circle[opacity="1"]:not(.unfilled)')
    assert.equal(await hits.count(),250)
    await seek(at.arithmetic+9480)
    assert.equal(await page.locator('#arithmetic .exposed .subject').innerText(),'25.5%')
    assert.equal(await hits.count(),251)
    assert.equal(await hits.evaluateAll(dots=>new Set(dots.slice(200).map(c=>getComputedStyle(c).fill)).size),1)
    await seek(2830)
    assert.ok(timeline.equals(await page.screenshot()),file+' reverse to the timeline')
    for(const [i,id] of years.entries()){
      await seek(at[id]+400)
      const title=page.locator('#'+id+' .exposed .subject')
      assert.equal(await title.innerText(),String(2021+i))
      const box=await title.boundingBox()
      assert.ok(box&&box.x>=0&&box.x+box.width<=page.viewportSize().width&&box.height>100,file+' '+id)
    }
    await seek(at.library-1500)
    assert.doesNotMatch(await page.locator('.relay').textContent(),/2016/)
    await seek(at.library+300)
    assert.equal(await page.locator('#library .exposed .subject').innerText(),'1026')
    assert.equal(await page.locator('#library h2').isVisible(),false)
    await seek(at.library+5600)
    assert.ok(await page.locator('#library h2').isVisible())
    for(const id of ['library','words']){
      await seek(at[id]-400)
      await seek(at[id]+300)
      const fromJoin=await page.screenshot()
      await seek(at[id]+6000)
      await seek(at[id]+300)
      assert.ok(fromJoin.equals(await page.screenshot()),file+' reverse into '+id)
    }
    await checkWideYear(page,year,seek,at.arithmetic,short?{width:3440,height:1440}:{width:2580,height:1260})
  }
  assert.deepEqual(errors,[])
  console.log(file,live?'Play, pause, years and reverse':'opening, years and reverse')
  await page.close()
}
;(async()=>{
  const browser=await chromium.launch({channel:chrome?undefined:'chrome',executablePath:chrome,
    args:['--mute-audio','--disable-gpu','--disable-threaded-scrolling','--disable-partial-raster']})
  try{
    for(const en of [false,true])for(const short of [false,true])await check(browser,short,en)
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
