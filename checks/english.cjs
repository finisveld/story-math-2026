const {chromium}=require('playwright-core')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
const fs=require('node:fs')
const assert=require('node:assert/strict')
process.chdir(path.resolve(__dirname,'..'))
const chrome=process.env.BROWSER_PATH||process.env.CHROME_PATH
const local=file=>pathToFileURL(path.resolve(file)).href
const live=process.argv.includes('--dev')
const offline=(en,long)=>live?(process.env.STORY_PREVIEW||'http://127.0.0.1:4398')+'/math-2026/'+(en?'en/':'')+(long?'':'short/'):local('.renders/math-2026-'+(long?'reader':'short')+(en?'-en':'')+'.html')

async function navigate(browser,url,js){
  const page=await browser.newPage({javaScriptEnabled:js,viewport:{width:390,height:844}})
  page.setDefaultTimeout(6500)
  const errors=[]
  page.on('pageerror',err=>errors.push(err.message))
  async function verify(en,long,restored){
    const target=url(en,long)
    const route=href=>href.split(/[?#]/)[0].replace(/\/index\.html$/,'/')
    await page.waitForURL(u=>route(u.href)===route(target))
    await page.waitForLoadState()
    assert.equal(await page.locator('html').getAttribute('lang'),en?'en':'zh-Hans')
    assert.equal(await page.locator('main section').count(),long?112:56)
    if(!js)return
    await page.locator('#gear').waitFor({state:'visible'})
    if(restored)await page.waitForFunction(()=>{
      const s=document.querySelector('#unit-distance')
      return Math.abs(s.getBoundingClientRect().top+.25*s.offsetHeight)<2
    })
  }
  const click=id=>page.locator('#'+id).click()
  async function change(language){
    if(!js)return click(language?'translation':'alternate')
    await click('gear')
    await click(language?'book':'editions')
    await click(language?'language':'cut')
  }
  try{
    await page.goto(url(false,true))
    await verify(false,true,false)
    if(js)await page.locator('#unit-distance').evaluate(s=>scrollTo(0,s.offsetTop+.25*s.offsetHeight))
    await change(true)
    await verify(true,true,true)
    if(js){
      await click('gear');await click('book');await click('browse')
      assert.equal(await page.locator('dialog li').count(),386)
      assert.deepEqual(await page.locator('dialog li a').evaluateAll(links=>links.filter(a=>!a.textContent.trim()).map(a=>a.href)),[])
      for(const [view,total] of [['0',722],['1',719],['2',764],['3',821]]){
        await page.locator('#index-view').selectOption(view)
        const show=page.locator('#show-more')
        if(await show.isVisible())await show.click()
        assert.equal(await page.locator('dialog li').count(),total)
      }
      await page.locator('dialog input').fill('Riemann')
      assert.ok(await page.locator('dialog li').count()>0)
      await click('close')
      await page.keyboard.press('Escape')
    }
    await change(false)
    await verify(true,false,true)
    await change(true)
    await verify(false,false,true)
    assert.deepEqual(errors,[])
    console.log(js?'Interactive':'Static',url(true,true),'OK')
  }finally{await page.close()}
}
async function timeline(browser,long){
  const page=await browser.newPage({offline:!live,viewport:long?{width:1366,height:768}:{width:390,height:844}})
  const errors=[]
  page.on('pageerror',err=>errors.push(err.message))
  try{
    const read=async en=>{
      await page.goto(offline(en,long)+'?studio')
      await page.evaluate(()=>window.mathDirectorFrame(0))
      return page.evaluate(()=>window.mathTiming())
    }
    const base=await read(false)
    const english=await read(true)
    assert.deepEqual(english,base)
    assert.deepEqual(await page.evaluate(()=>{
      const visible=document.querySelectorAll('main,footer,dialog .finder,dialog li,aside')
      return Array.from(visible).flatMap(el=>el.innerText.match(/[一-龥]+/g)||[])
    }),['中文版','中文','中文'])
    assert.deepEqual(await page.evaluate(()=>[...document.querySelectorAll('article')]
      .filter(a=>a.scrollWidth>a.clientWidth+1||a.clientHeight>innerHeight+2).map(a=>a.parentElement.id)),[])
    for(const {ms} of english.cues.slice(1))await page.evaluate(ms=>window.mathDirectorFrame(ms-1420),ms)
    assert.deepEqual(errors,[])
    const name=long?'reader':'short'
    fs.writeFileSync('.checks/'+name+'-timing.en.json',JSON.stringify(english,null,2)+'\n')
    console.log(name,english.duration,'ms',english.cues.length,'holds')
  }finally{await page.close()}
}
async function main(){
  const {preview}=await import('astro')
  fs.mkdirSync('.checks',{recursive:true})
  const server=live?null:await preview({logLevel:'silent',server:{host:'127.0.0.1',port:4408}})
  let browser
  try{
    browser=await chromium.launch({headless:true,executablePath:chrome,channel:chrome?undefined:'chrome'})
    const route=(en,long)=>'math-2026/'+(en?'en/':'')+(long?'':'short/')
    for(const url of live?[offline]:[offline,(en,long)=>local('dist/'+route(en,long)+'index.html'),
      (en,long)=>'http://127.0.0.1:'+server.port+'/'+route(en,long)]){
      for(const js of [true,false])await navigate(browser,url,js)
    }
    for(const long of [true,false])await timeline(browser,long)
  }finally{await browser?.close();await server?.stop()}
}
main().catch(e=>{console.error(e);process.exitCode=1})
