const assert=require('node:assert/strict')
const {chromium}=require('playwright-core')
const root=(process.env.STORY_PREVIEW||'http://127.0.0.1:4398')+'/math-2026/'
const chrome=process.env.BROWSER_PATH||process.env.CHROME_PATH
async function inspect(browser,width,height,short){
  const page=await browser.newPage({viewport:{width,height}})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.setDefaultTimeout(6000)
  await page.goto(root+(short?'short/':''))
  await page.waitForSelector('.tracking')
  await page.evaluate(()=>document.fonts.ready)
  const report=await page.evaluate(()=>{
    const q=s=>document.querySelector(s)
    const sections=[...document.querySelectorAll('main section')]
    const rail=q('.relay')
    const problems=[],kinds=new Set()
    let samples=0,drift=0
    const seek=y=>{
      scrollTo(0,y)
      dispatchEvent(new Event('scroll'))
    }
    const marker=()=>{
      const path=rail.querySelector('path')
      if(!path)return null
      const m=path.getPointAtLength(path.getTotalLength()*.5)
      return [m.x,m.y]
    }
    const reverse=[]
    for(const [i,a] of sections.slice(0,-1).entries()){
      const b=sections[i+1]
      const end=b.offsetTop
      const start=['answer-line','last-line'].includes(a.id)?a.offsetTop:end-a.firstElementChild.offsetHeight
      for(const t of [.1,.33,.5,.8,.96]){
        const y=start+t*(end-start)
        seek(y)
        const kind=rail.dataset.cut
        samples++
        if(!kind)problems.push([a.id,'missing motion',t])
        kinds.add(kind)
        if(document.documentElement.scrollWidth>innerWidth+1)problems.push([a.id,'width',t])
        if(rail.querySelector('[d*="NaN"],[transform*="NaN"],[points*="NaN"]'))problems.push([a.id,'invalid geometry'])
        if(kind==='margin'){
          const v=marker()
          if(v)reverse.push({y,v,id:a.id})
        }else{
          for(const s of [a,b]){
            const top=s.firstElementChild.getBoundingClientRect().top
            // The outgoing canvas owns the whole 1967 exchange. The 2027
            // canvas can still be approaching its pin, but must be dark.
            if(s===b&&a.id==='last-line'&&b.matches('.closing')){
              const layer=b.querySelector('.words')
              if(getComputedStyle(layer).opacity!=='0')problems.push([s.id,'early reply',t])
              if(!a.querySelector('canvas')?.width)problems.push([a.id,'missing exchange',t])
              continue
            }
            if(Math.abs(top)>1.1)problems.push([s.id,'drift',top])
          }
        }
        if(kind==='medal'&&t===.5){
          const g=rail.querySelector('[data-coins]')
          const r=g.getBoundingClientRect()
          if(r.width<innerWidth*.42||Math.abs(r.x+r.width/2-innerWidth/2)>innerWidth*.02)problems.push(['medal size',r.width])
        }
      }
      seek(end)
      if(rail.children.length)problems.push([a.id,'unreleased'])
    }
    for(const {y,v,id} of reverse.reverse()){
      seek(y)
      const m=marker()
      if(!m)problems.push([id,'reverse lost'])
      else drift=Math.max(drift,Math.hypot(m[0]-v[0],m[1]-v[1]))
    }
    seek(0)
    return {problems:problems.slice(0,8),samples,drift,kinds:Array.from(kinds)}
  })
  console.log(width,height,report)
  assert.deepEqual(report.problems,[])
  assert.ok(report.drift<1)
  assert.equal(report.samples,(short?53:111)*5)
  assert.ok(report.kinds.includes('six'))
  assert.equal(report.kinds.includes('medal'),!short)
  await page.mouse.move(100,100)
  await page.mouse.wheel(0,110)
  await page.waitForFunction(()=>scrollY>135)
  await page.mouse.wheel(0,-82)
  await page.waitForTimeout(200)
  const y=await page.evaluate(()=>scrollY)
  await page.waitForTimeout(300)
  assert.equal(await page.evaluate(()=>scrollY),y)
  await page.evaluate(()=>scrollTo(0,0))
  await page.waitForTimeout(100)
  await page.mouse.wheel(0,100)
  await page.waitForFunction(()=>Math.abs(scrollY-document.querySelector('#arithmetic').offsetTop)<1)
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.evaluate(()=>scrollTo(0,0))
  await page.waitForTimeout(100)
  await page.mouse.wheel(0,90)
  await page.waitForTimeout(650)
  assert.deepEqual(await page.evaluate(()=>[document.querySelector('.relay').hidden,scrollY]),[true,90])
  assert.deepEqual(errors,[])
  await page.close()
}
async function main(){
  const browser=await chromium.launch({headless:true,executablePath:chrome,channel:chrome?undefined:'chrome'})
  try{
    await inspect(browser,1366,768,false)
    await inspect(browser,390,844,true)
  }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1})
