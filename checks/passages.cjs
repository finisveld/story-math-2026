// Run against the real portable readers or pass --dev for the local Astro route.
const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
const fs=require('node:fs')

const root=path.resolve(__dirname,'..')
const live=process.argv.includes('--dev')
const output=path.join(root,'.checks','passages')
const origin=process.env.STORY_PREVIEW||'http://127.0.0.1:4398'
const desktop={width:1280,height:720},phone={width:390,height:844}
const poses={censorship:[0,10500,19300,31200,41600],'last-f':[0,6300,11500]}

async function check(browser,en,short){
  const variant=(en?'en':'zh')+'-'+(short?'short':'full')
  const file='math-2026-'+(short?'short':'reader')+(en?'-en':'')+'.html'
  const url=live?origin+'/math-2026/'+(en?'en/':'')+(short?'short/':''):pathToFileURL(path.join(root,'.renders',file)).href
  const page=await browser.newPage({viewport:desktop,offline:!live})
  const errors=[]
  page.on('pageerror',err=>errors.push(err.message))
  page.setDefaultTimeout(10000)
  await page.goto(url+'?studio&film')
  await page.waitForFunction(()=>typeof window.mathDirectorFrame==='function')
  const at=await page.evaluate(()=>Object.fromEntries(window.mathTiming().cues.map(c=>[c.id,c.ms])))
  const ids=short?['censorship']:['censorship',...Array.from('abcdefgh',c=>'last-'+c)]
  const seek=ms=>page.evaluate(t=>window.mathDirectorFrame(t),ms)
  for(const id of ids){
    const section=page.locator('#'+id)
    const starts=await section.locator('p[data-entrance]').evaluateAll(list=>list.map(l=>Number(l.dataset.entrance)))
    assert.ok(starts.length>=2)
    assert.equal(await section.locator('a.to-note').getAttribute('href'),'#ref-'+id)
    if(id in poses)assert.deepEqual(starts,short?[0,8200,15000,24800,33400]:poses[id])
    assert.ok((await page.locator('#ref-'+id+' .reading-note').innerText()).length>20)
    for(const ms of [...starts,...starts.toReversed()]){
      await seek(at[id]+ms+5)
      const line=section.locator('.passage p.present')
      assert.equal(await line.count(),1,id)
      const ending=id==='censorship'&&ms===starts.at(-1)
      const visible=await section.locator('.passage p').evaluateAll(ps=>ps
        .filter(p=>getComputedStyle(p).opacity==='1').map(p=>Number(p.dataset.entrance)))
      assert.deepEqual(visible,ending?starts.slice(-2):[ms],id)
      assert.equal(Number(await line.getAttribute('data-entrance')),ms,id)
      if(ms>0){
        await seek(at[id]+ms-5)
        assert.equal(Number(await line.getAttribute('data-entrance')),starts[starts.indexOf(ms)-1],id)
      }
    }
  }
  for(const viewport of [desktop,phone]){
    await page.setViewportSize(viewport)
    for(const [id,offset] of [...(short?[]:[['last-f',4450],['last-f',16500]]),['censorship',4000],['censorship',short?35500:43700],['censorship',short?22100:28400],['censorship',short?30600:36500]]){
      await seek(at[id]+offset)
      const frame=await page.screenshot({path:path.join(output,variant+'-'+id+'-'+offset+'-'+viewport.width+'.png')})
      await seek(at['tensor-curve']+1200)
      await seek(at[id]+offset)
      assert.ok(frame.equals(await page.screenshot()),variant+' '+id+' after reverse seek')
    }
  }

  // Enter by chapter, interrupt Play, then move the reader itself in both directions.
  await page.goto(url+'#censorship')
  await page.waitForFunction(()=>document.documentElement.classList.contains('screening'))
  await page.evaluate(()=>document.fonts.ready)
  const scene=page.locator('#censorship')
  const active=scene.locator('.passage p.present')
  const move=async fraction=>{
    await scene.evaluate((s,f)=>scrollTo(0,s.offsetTop+f*(s.offsetHeight-s.firstElementChild.offsetHeight)),fraction)
  }
  await move(0)
  await page.locator('#gear').click()
  await page.locator('#play').click()
  await page.waitForFunction(()=>document.querySelector('#play').getAttribute('aria-pressed')==='true')
  await page.keyboard.press('Escape')
  assert.equal(await page.locator('#play').getAttribute('aria-pressed'),'false')
  for(const [fraction,ms] of [[.78,short?24800:31200],[.04,0],[.78,short?24800:31200]]){
    await move(fraction)
    await scene.locator('.passage p.present[data-entrance="'+ms+'"]').waitFor({state:'visible'})
    assert.equal(await active.count(),1)
  }
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.reload()
  await page.evaluate(()=>document.fonts.ready)
  assert.equal(await scene.locator('.passage p').evaluateAll(ps=>ps.filter(p=>getComputedStyle(p).opacity==='1').length),5)
  assert.equal(await page.locator('nav a[href="#censorship"]').count(),1)
  assert.equal(await page.locator('nav a[href="#last-f"]').count(),short?0:1)
  const manuscriptFile='math-2026-'+(short?'short-':'')+'manuscript'+(en?'-en':'')+'.html'
  const manuscript=live?url+'manuscript/':pathToFileURL(path.join(root,'.renders',manuscriptFile)).href
  const ending=(await scene.locator('.passage p').allTextContents()).slice(-2)
  await page.goto(manuscript+'?read=1#everything')
  await page.locator('body.continuous').waitFor()
  assert.deepEqual((await page.locator('#censorship .body p').allTextContents()).slice(-2),ending)
  for(const viewport of [desktop,phone]){
    await page.setViewportSize(viewport)
    await page.locator('#everything').evaluate(el=>el.scrollIntoView())
    await page.evaluate(()=>document.fonts.ready)
    assert.equal(await page.locator('#everything .narration').count(),0)
    assert.match(await page.locator('#everything .scene-link').innerText(),en?/On screen/:/画面文字/)
    const next=short?'triple':'last-j'
    assert.equal(await page.locator('#everything + #'+next+' .meta:visible').count(),1)
    assert.equal(await page.locator('.silent .quiet:not(:visible)').count(),0)
    assert.equal(await page.locator('.silent + article:not(.silent) .kicker:not(:visible)').count(),0)
    await page.screenshot({path:path.join(output,variant+'-read-'+viewport.width+'.png')})
  }
  assert.deepEqual(errors,[])
  await page.close()
  console.log(variant,'caption boundaries, seeks, pause, manual scroll and reduced motion OK')
}
;(async()=>{
  fs.mkdirSync(output,{recursive:true})
  const executablePath=process.env.BROWSER_PATH
  const browser=await chromium.launch(executablePath?{executablePath}:{channel:'chrome'})
  try{
    for(const en of [false,true])for(const short of [false,true])await check(browser,en,short)
  }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1})
