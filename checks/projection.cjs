// Verify one clock, reversible holds and the composed page in both languages.
const {chromium}=require('playwright-core')
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
process.chdir(path.resolve(__dirname,'..'))
const chrome=process.env.BROWSER_PATH
const live=process.argv.includes('--dev')
const joins=['arithmetic','silver','spheres','gold','party','unit-distance','perfect','papers','why','rank','cohomology']
async function check(browser,cut,en){
  const file=(process.env.MATH_READERS||'.renders')+'/math-2026-'+(cut==='full'?'reader':'short')+(en?'-en':'')+'.html'
  const page=await browser.newPage({offline:!live,viewport:{width:1920,height:1080}})
  const errors=[]
  page.on('pageerror',err=>errors.push(err.message))
  const url=live?(process.env.STORY_PREVIEW||'http://127.0.0.1:4398')+'/math-2026/'+(en?'en/':'')+(cut==='short'?'short/':''):pathToFileURL(path.resolve(file)).href
  await page.goto(url+'?studio&film')
  await page.waitForFunction(()=>typeof window.mathDirectorFrame==='function')
  const seek=ms=>page.evaluate(t=>window.mathDirectorFrame(t),ms)
  await seek(0)
  const timing=await page.evaluate(()=>window.mathTiming())
  const at=Object.fromEntries(timing.cues.map(c=>[c.id,c.ms]))
  // Read the positions of the actual ink. DOM order does not change as
  // the tensor pair moves across the page or arithmetic moves to the center.
  const names=en?['Euclidean tensor geometry','Arithmetic tensor geometry','Toward synthetic arithmetic cohomology']:
    ['张量欧氏几何','算术张量几何','向合成算术上同调']
  for(const [id,i,offset] of [['tensor',0,3910],['powers',1,3910],['cohomology',0,800],
    ['cohomology',1,2190],['cohomology',2,4150],['cohomology',1,2190]]){
    await seek(at[id]+offset)
    const shot=await page.locator('#'+id).evaluate(s=>{
      const stage=s.querySelector('.name-take')
      const ink=[...stage.children].filter(el=>getComputedStyle(el).opacity==='1')
        .map(el=>({text:el.innerText,box:el.getBoundingClientRect()})).sort((a,b)=>a.box.left-b.box.left)
      const line=ink.map(p=>p.text).join(document.documentElement.lang==='en'?' ':'')
      return {line,hidden:getComputedStyle(s.querySelector('small')).opacity,
        visible:getComputedStyle(stage).visibility==='visible'&&ink.every(({box})=>box.left>=0&&box.right<=innerWidth),
        plate:getComputedStyle(s.querySelector('figure')).opacity}
    })
    assert.equal(shot.line,names[i],file+' '+id+' at '+offset)
    assert.ok(shot.visible&&shot.hidden==='0')
    if(id==='cohomology')assert.equal(shot.plate,'0')
  }
  await seek(at.cohomology+5800)
  assert.equal(await page.locator('#cohomology .display').isVisible(),true)
  assert.equal(await page.locator('#cohomology .name-take').isVisible(),false)
  await seek(at.everything+1250)
  assert.equal(await page.locator('#everything article').innerText(),en?'A theory of everything?':'万物理论？')
  assert.equal(await page.locator('#everything').getAttribute('data-hold'),'2500')
  // Both answers have their own beat. Seeking back must hide them again.
  for(const [offset,count] of [[5700,1],[7520,2],[5700,1]]){
    await seek(at.inbox+offset)
    assert.equal(await page.locator('#inbox p.entry:visible').count(),count,file+' inbox at '+offset)
  }
  for(const [offset,asking] of [[9700,true],[12300,false],[9700,true]]){
    await seek(at.triple+offset)
    assert.equal(await page.locator('#triple .exposed .subject').isVisible(),asking,file+' submission form at '+offset)
    assert.equal(await page.locator('#triple p.entry').last().isVisible(),!asking,file+' submitted answer at '+offset)
  }
  // The reprise must hold a readable subject through the cut. The body of
  // the announcement is visible on its first frame, before the italic reveal.
  for(const offset of [-2140,-1900,1,1100,2290]){
    await seek(at.riemann+offset)
    const selector=offset<0?'#inbox-return .held-title':'#riemann .declaration'
    const visible=await page.locator(selector).evaluate(el=>{
      const rect=el.getBoundingClientRect()
      return rect.width>innerWidth*.5&&rect.height>innerHeight*.12&&
        rect.top>=0&&rect.bottom<=innerHeight&&Number(getComputedStyle(el).opacity)>.98
    })
    assert.ok(visible,'press handoff '+file+' '+offset)
  }
  // A direct seek or reversal must not put the opening quote behind the two replies.
  for(const [offset,expected] of [[12870,'first'],[16270,'second'],[12870,'first']]){
    await seek(at.riemann+offset)
    const visible=await page.locator('#riemann .bulletin').evaluate(el=>{
      const active=[...el.querySelectorAll('.declaration,.echo')].filter(line=>
        line.getClientRects().length&&Number(getComputedStyle(line).opacity)>.01)
      return active.map(line=>line.dataset.screening??'announcement')
    })
    assert.deepEqual(visible,[expected],file+' reaction at '+offset)
    const opacity=await page.locator('#riemann .lead').evaluate(el=>Number(getComputedStyle(el).opacity))
    assert.ok(opacity<.01,file+' article behind reaction at '+offset)
  }
  assert.equal(at.reciprocity-at.seven,cut==='full'?109320:70760)
  assert.equal(timing.duration,cut==='full'?1347500:645400)
  // Long holds need a change on screen. Keep the complete reading with its evidence.
  const stills=await page.locator('main section').evaluateAll(sections=>sections
    .filter(s=>Number(s.dataset.hold)>=8000&&!s.matches(
      '.illustrated,.engraved,[data-beat],[data-focus-end],.year,#title-roll,#unity,#tensor,#powers,[data-detail],.closing'))
    .map(s=>s.id))
  assert.deepEqual(stills,[],file+' long text holds')
  assert.equal(await page.locator('#reciprocity canvas.scene-art').count(),1)
  if(cut==='full'){
    const brief=await page.locator('#closed .answer').innerText()
    const note=await page.locator('#ref-closed .reading-note').innerText()
    assert.match(brief,en?/Who will explain how/:/写清楚思路/)
    assert.match(note,en?/new solution claims/:/解题申报/)
    assert.ok(brief.length<note.length)
  }else{
    assert.equal(await page.locator('#closed, #ref-closed').count(),0)
  }
  const schedule='.checks/projection-'+cut+'.json'
  if(en)assert.deepEqual(timing,JSON.parse(fs.readFileSync(schedule)))
  else{
    assert.equal(await page.locator('#projection').count(),0)
    const takes=await page.locator('main section:has(.scene-art)').evaluateAll(nodes=>nodes.map(s=>s.id))
    assert.ok(takes.includes('steps')&&takes.includes('exam')&&takes.includes('cohomology'))
    for(const id of takes){
      assert.ok(Number.isFinite(at[id]),id)
      await seek(at[id]+(id==='cohomology'?5800:0)+4050)
      const state=await page.locator('#'+id+' .scene-art').evaluate(c=>{
        const r=c.getBoundingClientRect()
        const section=c.closest('article')
        const heading=section.querySelector('.exposed .subject,.grading .desk-recall h2')??section.querySelector('h2')
        return [c.width,r.width,r.top,r.bottom,Number(getComputedStyle(c).opacity),heading.innerText.length]
      })
      assert.ok(state[0]>600&&state[1]>180&&state[2]>=0&&state[3]<=1080&&state[4]>.5&&state[5]>0,id+' '+state)
    }
    for(const id of joins){
      if(!at[id])continue
      for(const delta of [1,350,1160,1970]){
        await seek(at[id]+(id==='cohomology'?5800:0)+delta)
        const visible=await page.evaluate(id=>{
          const section=document.getElementById(id)
          // The curve hands off from its SVG to a canvas of point tables.
          return [...section.querySelectorAll('figure svg,figure canvas,#plane')].some(el=>{
            if(!el.getBoundingClientRect().width)return false
            for(;el!==section;el=el.parentElement){
              const css=getComputedStyle(el)
              if(css.visibility!=='visible'||Number(css.opacity)<.01)return false
            }
            return true
          })
        },id)
        assert.ok(visible,cut+' missing '+id+' at '+delta)
      }
    }
    for(const [id,t,n] of [['arithmetic',0,0],['arithmetic',4700,200],['arithmetic',9500,251],
      ['silver',1350,0],['silver',3000,28],['gold',3950,0],['gold',5620,35],
      ['perfect',0,35],['perfect',3930,42]]){
      if(!at[id])continue
      await seek(at[id]+t)
      const live=await page.locator('#'+id+' figure '+(id==='arithmetic'?'circle[opacity="1"]':'path')+':not(.unfilled)').count()
      assert.equal(live,n,id+' at '+t)
    }
    for(const [id,offset,edges] of [['unit-distance',8200,4],['unit-distance',10300,4],
      ['unit-distance-detail',180,4],['unit-distance-detail',1370,5],['unit-distance-detail',2870,5]]){
      await seek(at[id]+offset)
      const state=await page.locator('#plane').evaluate(board=>{
        const svg=board.querySelector('svg'),matrix=svg.getScreenCTM()
        const links=Array.from(svg.querySelectorAll('line'))
        const points=links.flatMap(l=>[1,2].map(i=>
          new DOMPoint(l['x'+i].baseVal.value,l['y'+i].baseVal.value).matrixTransform(matrix)))
        const error=Array.from(board.querySelectorAll('[data-handle]'),button=>{
          const r=button.getBoundingClientRect()
          return Math.min(...points.map(p=>Math.hypot(p.x-r.left-r.width/2,p.y-r.top-r.height/2)))
        })
        return {count:links.length,error:Math.max(...error)}
      })
      assert.equal(state.count,edges,id+' edge count')
      assert.ok(state.error<1,id+' detached handle at '+offset+' by '+state.error+' px')
    }
    if(at['title-roll']){
      assert.equal(at.seven-at['last-d'],66800)
      for(const key of 'abcdefgh'){
        const scene=page.locator('#last-'+key)
        assert.equal(await scene.locator('canvas.scene-art').count(),1)
        assert.ok(await scene.locator('.passage p').count()>=2)
      }
      await seek(at['title-roll']+7150)
      assert.equal(await page.locator('#titles .focus-paper').count(),3)
    }
    for(const [id,offset] of [['censorship',cut==='full'?28500:22900],['reciprocity',6200],['seven',7800],['tensor-curve',8500],['answer-line',3350],['gold',2170],['unit-distance-detail',1400],
      ['powers',1820],['cohomology',1500],['cohomology',3000],['cohomology',6380],['everything',1250],['year-2027',5400]]){
      await seek(at[id]+offset)
      const frame=await page.screenshot()
      await seek(0)
      await seek(at[id]+offset)
      assert.ok(frame.equals(await page.screenshot()),'nonrepeatable '+id)
    }
    fs.writeFileSync(schedule,JSON.stringify(timing,null,2))
  }
  assert.deepEqual(errors,[])
  console.log(url,timing.cues.length,timing.duration)
  await page.close()
}
;(async()=>{
  fs.mkdirSync('.checks',{recursive:true})
  const b=await chromium.launch({channel:chrome?undefined:'chrome',executablePath:chrome,args:['--disable-gpu','--disable-threaded-scrolling','--disable-partial-raster']})
  try{
    for(const en of [false,true])for(const cut of ['full','short'])await check(b,cut,en)
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
