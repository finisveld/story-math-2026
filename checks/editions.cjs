const {chromium}=require('playwright-core')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
const assert=require('node:assert/strict')
process.chdir(path.resolve(__dirname,'..'))
const chrome=process.env.BROWSER_PATH||process.env.CHROME_PATH
const local=file=>pathToFileURL(path.resolve(file)).href

async function check(browser,root,short,js){
  const page=await browser.newPage({javaScriptEnabled:js,viewport:{width:390,height:844}})
  page.setDefaultTimeout(4500)
  const errors=[]
  page.on('pageerror',error=>errors.push(error.message))
  page.on('request',r=>{
    if(r.isNavigationRequest())return
    const url=new URL(r.url())
    if(url.origin===new URL(root).origin&&url.pathname.startsWith('/_astro/')&&r.resourceType()==='script')return
    errors.push(r.url().slice(0,120))
  })
  await page.addInitScript(()=>{
    for(const key of ['localStorage','sessionStorage'])Object.defineProperty(window,key,{get(){throw new Error('blocked')}})
  })
  async function verify(url,count){
    await page.waitForURL(href=>href.origin===new URL(url).origin&&href.pathname.replace(/\/index\.html$/,'/')===new URL(url).pathname.replace(/\/index\.html$/,'/'))
    assert.equal(await page.locator('main section').count(),count)
    assert.equal(await page.locator('section[data-long]').count(),count-54)
    assert.equal(await page.locator('dialog li').count(),386)
    const {edition}=await import('../src/edition.mjs')
    const rows=edition(count===112)
    const links=await page.locator('footer li').evaluateAll(items=>items.map(li=>[li.firstElementChild.hash.slice(1),li.querySelectorAll('a[target="_blank"]').length]))
    assert.deepEqual(links,rows.filter(r=>r.links.length).map(r=>[r.id,r.links.length]))
    assert.deepEqual(await page.evaluate(()=>[...document.querySelectorAll('a')].filter(a=>a.hash && a.pathname===location.pathname && !document.getElementById(a.hash.slice(1))).map(a=>a.hash)),[])
  }
  async function change(){
    if(js){
      await page.locator('#gear').click()
      if(await page.locator('#music').getAttribute('aria-checked')==='true')await page.locator('#music').click()
      await page.locator('#editions').click()
      await page.locator('#cut').click()
    }else await page.locator('#alternate').click()
  }
  const jump=id=>page.locator(id).evaluate(s=>scrollTo(0,s.offsetTop+.375*s.offsetHeight))
  async function expect(id,fraction){
    await page.waitForFunction(([id,f])=>{
      const s=document.querySelector(id)
      return s&&Math.abs(s.getBoundingClientRect().top+f*s.offsetHeight)<1.6
    },[id,fraction])
  }
  try{
    await page.goto(root)
    await verify(root,112)
    if(js)await jump('#collatz')
    else{
      assert.equal(await page.locator('#unit-distance figure line').count(),5)
      assert.ok(await page.locator('#unit-distance figcaption').isVisible())
      assert.equal(await page.locator('aside').isVisible(),false)
    }
    await change()
    await verify(short,54)
    if(js){
      await expect('#withdrawn',0)
      assert.equal(await page.locator('#music').getAttribute('aria-checked'),'false')
      assert.ok(await page.locator('#score').evaluate(audio=>audio.paused))
      await jump('#unit-distance')
    }
    await change()
    await verify(root,112)
    if(js){
      await expect('#unit-distance',.375)
      assert.equal(await page.locator('#music').getAttribute('aria-checked'),'false')
      assert.ok(!new URL(page.url()).searchParams.has('quiet'))
      await page.locator('#gear').click()
      await page.locator('#book').click()
      await page.locator('nav a[href$="#papers"]').click()
      await expect('#papers',0)
      assert.ok(!new URL(page.url()).searchParams.has('progress'))
    }
    assert.deepEqual(errors,[])
    console.log(js?'blocked storage':'no JS',root,'OK')
  }finally{await page.close()}
}
async function main(){
  const {preview}=await import('astro')
  const live=process.argv.includes('--dev')
  const server=live?null:await preview({logLevel:'silent',server:{host:'127.0.0.1',port:4398}})
  let browser
  try{
    browser=await chromium.launch({headless:true,executablePath:chrome,channel:chrome?undefined:'chrome',args:['--disable-background-networking']})
    const base=(live?(process.env.STORY_PREVIEW||'http://127.0.0.1:4398'):'http://127.0.0.1:'+server.port)+'/math-2026/'
    for(const js of [false,true]){
      if(!live)await check(browser,local('.renders/math-2026-reader.html'),local('.renders/math-2026-short.html'),js)
      if(!live)await check(browser,local('dist/math-2026/index.html'),local('dist/math-2026/short/index.html'),js)
      await check(browser,base,base+'short/',js)
    }
  }finally{await browser?.close();await server?.stop()}
}
main().catch(e=>{console.error(e);process.exitCode=1})
