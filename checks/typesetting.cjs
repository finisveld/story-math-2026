// Work from glyph positions after font loading. This includes text behind
// the close-ups so a later reveal cannot introduce an untested line break.
const {chromium}=require('playwright-core')
const path=require('node:path'),{pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
process.chdir(path.resolve(__dirname,'..'))
const sizes=[[1920,1080],[1366,768],[1280,720],[390,844],[375,667],[320,568]]

function lines(){
  const reader=document.createRange(),issues=[]
  const targets=document.querySelectorAll(
    '.words :is(.lead>small,.plain>small,h2>.display,h2>.prompt,h2:not(:has(.prompt)),p.answer,p.entry,blockquote,.impact,.subject,.foot,.close-year)')
  for(const el of targets){
    if(!el.offsetWidth||el.closest('#titles')||!el.textContent.trim())continue
    const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT)
    const rows=[]
    for(let node;node=walker.nextNode();){
      let offset=0
      for(const ch of node.data){
        reader.setStart(node,offset)
        offset+=ch.length
        reader.setEnd(node,offset)
        const box=reader.getBoundingClientRect()
        if(!box.width||!box.height||ch==='\n')continue
        const prev=rows.at(-1),y=box.top+box.height/2
        if(!prev||Math.abs(prev.y-y)>Math.min(box.height,prev.h)*.53)rows.push({y,h:box.height,text:ch})
        else prev.text+=ch
      }
    }
    const text=rows.map(row=>row.text.trim()).filter(Boolean)
    if(text.length>1&&text.some(line=>
      /^[，。！？、：；）】》」’”…,!?.%／]/u.test(line)||/[（【《「‘“]$/u.test(line)||
      Array.from(line.replace(/[\p{P}\p{Z}]/gu,'')).length<=1)){
      issues.push({id:el.closest('section').id,role:el.className,lines:text})
    }
  }
  return {count:targets.length,issues}
}

async function run(){
  const chrome=process.env.BROWSER_PATH
  const browser=await chromium.launch({channel:chrome?undefined:'chrome',executablePath:chrome,
    args:['--disable-gpu','--disable-threaded-scrolling','--mute-audio']})
  const failures=[]
  try{
    for(const cut of ['reader','short']){
      const live=process.argv.includes('--dev')
      const page=await browser.newPage({offline:!live})
      const url=live?(process.env.STORY_PREVIEW||'http://127.0.0.1:4398')+'/math-2026/'+(cut==='short'?'short/':''):
        pathToFileURL(path.resolve('.renders/math-2026-'+cut+'.html')).href
      await page.goto(url+'?studio&film')
      await page.waitForFunction(()=>typeof window.mathDirectorFrame==='function')
      for(const [width,height] of sizes){
        await page.setViewportSize({width,height})
        await page.evaluate(()=>window.mathDirectorFrame(0))
        const {count,issues}=await page.evaluate(lines)
        // The reply is only present in motion. A manual text audit cannot
        // catch an isolated character on the first line of the portrait shot.
        await page.evaluate(()=>window.mathDirectorFrame(
          window.mathTiming().cues.find(c=>c.id==='inbox-return').ms+13800))
        const reply=await page.locator('.today').evaluate(el=>{
          const [a,b]=Array.from(el.children,e=>e.getBoundingClientRect())
          return a.width>0&&a.left>=0&&Math.abs(a.top-b.top)<2&&b.right<=innerWidth
        })
        if(!reply)issues.push({id:'inbox-return',role:'today'})
        console.log(cut,width,height,count,'blocks',issues.length,'issues')
        if(issues.length)failures.push({cut,width,issues})
      }
      await page.close()
    }
  }finally{await browser.close()}
  if(failures.length)console.error(JSON.stringify(failures))
  assert.equal(failures.length,0,'Unexpected Mandarin line breaks')
}
run().catch(error=>{console.error(error);process.exitCode=1})
