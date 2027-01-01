// Exercise the real wheel clock and audio switch. Keep the projector out of this check.
const {chromium}=require('playwright-core')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
const path=require('node:path')
const live=process.argv.includes('--dev')
const en=process.argv.includes('--en')
const chrome=process.env.BROWSER_PATH||process.env.CHROME_PATH
process.chdir(path.resolve(__dirname,'..'))
require('node:fs').mkdirSync('.checks',{recursive:true})

async function check(browser,short){
  const width=short?390:1366,height=short?844:768
  const url=live?(process.env.STORY_PREVIEW||'http://127.0.0.1:4398')+'/math-2026/'+(en?'en/':'')+(short?'short/':''):
    pathToFileURL(path.resolve('.renders/math-2026-'+(short?'short':'reader')+(en?'-en':'')+'.html')).href
  const p=await browser.newPage({viewport:{width,height},offline:!live,hasTouch:short})
  const issues=[]
  p.on('pageerror',e=>issues.push(e.message))
  p.setDefaultTimeout(14500)
  await p.goto(url)
  await p.waitForSelector('main.tracking')
  await p.evaluate(async()=>{
    await document.fonts.ready
    window.heard=[]
    for(const fx of document.querySelectorAll('audio[data-effect]')){
      fx.addEventListener('playing',()=>window.heard.push(fx.dataset.effect))
    }
  })
  assert.doesNotMatch(await p.locator('body').innerText(),/视频题名|投稿情境重构/)
  const pile=p.locator('#inbox-return .dispatches')
  const response=p.locator('#riemann .bulletin')
  assert.equal(await p.locator('#riemann .dispatches').count(),0)
  const names=await pile.locator('.mast span').allTextContents()
  assert.equal(new Set(names.map(n=>n.split(' · ')[0])).size,15)
  const threads=await p.locator('#old-doubts .press-list a').evaluateAll(links=>links.map(a=>a.href.split('/comment/')[0]))
  assert.equal(new Set(threads).size,15)
  for(const layer of [pile,response,p.locator('#old-doubts'),p.locator('#riemann-press')]){
    assert.doesNotMatch(await layer.textContent(),/分析学爱好者/)
  }
  assert.match(names.at(-1),en?/Manshi/:/漫士沉思录/)
  for(const [id,total] of [['old-doubts',15],['riemann-press',23]]){
    const sources=p.locator('#'+id+' .press-list a')
    assert.equal(await sources.count(),total)
    assert.ok(await sources.evaluateAll(links=>links.every(a=>a.href.startsWith('https://')&&a.target==='_blank')))
  }
  await p.mouse.click(54,64)
  await p.waitForFunction(()=>document.querySelector('#score').currentTime>.1)
  const snap=name=>p.screenshot({path:'.checks/'+(en?'en-':'')+width+'-beat-'+name+'.png'})
  // A manual stop now holds its exact frame. Move through the pinned part of
  // the article with the wheel, then let Play carry the typed lines and accents.
  const wheel=async(id,ms=0)=>{
    await p.mouse.move(75,90)
    const top=await p.locator('#'+id).evaluate((s,t)=>Math.round(s.offsetTop+
      (s.offsetHeight-s.firstElementChild.offsetHeight)*t/Number(s.dataset.hold)),ms)
    const delta=top-await p.evaluate(()=>scrollY)
    if(delta)await p.mouse.wheel(0,delta)
    await p.waitForFunction(y=>Math.abs(scrollY-y)<2,top)
    await p.waitForTimeout(360)
    assert.equal(await p.locator('#play').getAttribute('aria-pressed'),'false')
    return top
  }
  const play=async()=>{
    await p.click('#gear')
    await p.click('#play')
    await p.waitForSelector('#play[aria-pressed=true]',{state:'attached'})
  }
  for(const [id,fx] of [['unit-reveal','press'],['current','pressure'],['riemann','converge']]){
    if(id==='riemann'){
      await wheel('inbox-return',5500)
      assert.match(await p.locator('#inbox-return h2').innerText(),en?/Please stop sending me DeepSeek/:/不要投稿Deepseek/)
      await p.waitForSelector('#inbox-return .dispatches[data-rolling]')
      await p.waitForFunction(()=>Array.from(document.querySelectorAll('#inbox-return .dispatch'))
        .filter(e=>getComputedStyle(e).visibility==='visible'&&+getComputedStyle(e).opacity>.95).length===15)
      await snap('old-posts')
      await wheel('inbox-return',7250)
      await p.waitForFunction(()=>+getComputedStyle(document.querySelector('.original')).opacity===1)
      assert.match(await pile.locator('.original').innerText(),/humans and AIs in 2050/)
      assert.match(await pile.locator('.interview .speaker').innerText(),en?/Terence Tao/:/陶哲轩说/)
      assert.equal(await pile.locator('.estimate b').textContent(),'2050')
      assert.ok((await p.locator('.exchange-note a').first().getAttribute('href')).includes('bAnwMdfcMVw&t=1106s'))
      await snap('interview')
      await wheel('inbox-return',9200)
      await p.waitForFunction(()=>{
        const left=document.querySelector('.past-sheet').getBoundingClientRect()
        const right=document.querySelector('.reply-sheet').getBoundingClientRect()
        return left.width>0&&left.x<0&&right.x>0&&Math.abs(left.right-right.left)<1
      })
      await wheel('inbox-return',9900)
      await p.waitForFunction(()=>document.querySelector('.reply-sheet').style.transform==='translateX(0%)')
      assert.match(await pile.locator('.elapsed').textContent(),en?/35 days later/:/35 天后/)
      await snap('elapsed')
      await wheel('inbox-return',11670)
      await p.waitForFunction(()=>+getComputedStyle(document.querySelector('.today span')).opacity===1)
      assert.equal(await pile.locator('.reply-sheet .speaker').evaluate(e=>+getComputedStyle(e).opacity),1)
      const oldTop=await wheel('inbox-return',12500)
      await p.waitForFunction(()=>+getComputedStyle(document.querySelector('.today strong')).opacity===1)
      assert.equal(await pile.locator('.reply-sheet .speaker').textContent(),en?'Levent Alpöge says':'Levent Alpöge 说')
      assert.equal(await pile.locator('.today').textContent(),en?'No. Today.':'不，就在今天。')
      assert.match(await p.locator('.exchange-note').innerText(),en?/We wrote/:/拟写/)
      await snap('today')
      assert.equal(await p.evaluate(()=>scrollY),oldTop)
      await wheel('inbox-return',13600)
      await p.waitForFunction(()=>+getComputedStyle(document.querySelector('.past-sources')).opacity===1)
      await p.locator('.past-sources').click()
      await p.waitForFunction(()=>location.hash==='#old-doubts'&&document.querySelector('#old-doubts').getBoundingClientRect().top<innerHeight)
      await p.locator('#old-doubts > p a[href="#inbox-return"]').click()
      await p.waitForFunction(()=>location.hash==='#inbox-return')
      await wheel('inbox-return',2000)
      await p.waitForSelector('#inbox-return .dispatches[data-rolling]')
    }
    await wheel(id)
    await play()
    if(id==='riemann'){
      await p.waitForSelector('#riemann .bulletin[data-rolling]')
      assert.equal(await p.locator('#riemann .display .letter-wait').count(),en?'Riemann hypothesis'.length:4)
      assert.equal(await p.locator('.echo').first().evaluate(el=>+getComputedStyle(el).opacity),0)
    }
    if(id!=='unit-reveal'){
      await p.waitForSelector('#'+id+' .typing')
      await p.waitForFunction(id=>+getComputedStyle(document.querySelector('#'+id+' .impact')).opacity>.95,id)
      await snap(id+'-impact')
    }else{
      assert.equal(await p.locator('#unit-reveal .typing').count(),0)
    }
    if(id==='riemann'){
      assert.equal(await response.locator('.replies').count(),2)
      for(const group of ['first','second']){
        await p.waitForFunction(name=>+getComputedStyle(document.querySelector('.echo[data-screening='+name+']')).opacity>.95,group)
        const visible=await response.locator('.echo').evaluateAll(items=>items
          .filter(el=>el.getClientRects().length&&+getComputedStyle(el).opacity>.95).map(el=>el.dataset.screening))
        assert.deepEqual(visible,[group])
        await snap(group==='first'?'echoes':'questions')
      }
      assert.match(await response.locator('.echo b').last().textContent(),en?/Will humans be able to read it/:/人类又是否能够读懂它/)
    }
    const voices=p.locator('#'+id+' .voice')
    await voices.first().waitFor({state:'visible'})
    assert.equal(await voices.last().isVisible(),false)
    await voices.last().waitFor({state:'visible'})
    await p.waitForFunction(id=>+getComputedStyle(document.querySelector('#'+id+' .voice:last-child')).opacity===1,id)
    assert.ok(await p.locator('#'+id+' article').evaluate(el=>Math.abs(el.getBoundingClientRect().top)<2))
    const sample=await p.evaluate(()=>({
      effects:window.heard,hidden:document.hidden,score:document.querySelector('#score').paused,
      states:Array.from(document.querySelectorAll('audio[data-effect]'),a=>[a.dataset.effect,a.currentTime,a.error?.code])
    }))
    assert.equal(sample.effects.at(-1),fx,JSON.stringify(sample))
    assert.equal(await voices.count(),3)
    assert.ok(await voices.evaluateAll(links=>links.every(a=>a.href.startsWith('https://')&&a.target==='_blank')))
    await p.click('#gear')
    await snap(id)
  }
  assert.equal(await response.isVisible(),false)
  await p.locator('#riemann .voices-label a').click()
  await p.waitForFunction(()=>location.hash==='#riemann-press'&&document.querySelector('#riemann-press').getBoundingClientRect().top<innerHeight)
  await snap('archive')
  await p.locator('#riemann-press > a').click()
  await p.waitForFunction(()=>location.hash==='#riemann')
  await wheel('riemann',800)
  await p.waitForSelector('#riemann .bulletin[data-rolling]')
  await p.click('#gear')
  await p.click('#music')
  await p.click('#gear')
  await wheel('kakeya',4300)
  await p.waitForFunction(()=>+getComputedStyle(document.querySelector('#kakeya .dimensions i:last-child')).opacity===1)
  await snap('needle')
  await wheel('unit-reveal')
  await wheel('unit-reveal',3800)
  await p.waitForSelector('#unit-reveal .voice')
  assert.deepEqual(await p.evaluate(()=>window.heard),['press','pressure','converge'])
  await p.emulateMedia({reducedMotion:'reduce'})
  await wheel('current')
  assert.ok(await p.locator('#current .voice:last-child').isVisible())
  assert.equal(await p.locator('#current .impact').isVisible(),false)
  await wheel('inbox-return')
  assert.equal(await pile.isVisible(),false)
  assert.ok(await p.locator('.past-sources').isVisible())
  await wheel('riemann')
  assert.equal(await response.isVisible(),false)
  assert.equal(await p.locator('#riemann .letter-wait').count(),0)
  assert.ok(await p.locator('#riemann .voices-label a').isVisible())
  assert.deepEqual(issues,[])
  console.log(width,'wheel, three accents, linked replies, callback, mute and reduced motion OK')
  await p.close()
}
;(async()=>{
  const b=await chromium.launch({channel:chrome?undefined:'chrome',executablePath:chrome,headless:true})
  try{await Promise.all([check(b,false),check(b,true)])}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
