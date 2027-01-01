const { chromium } = require('playwright-core')
const fs = require('node:fs')
const path = require('node:path')

process.chdir(path.resolve(__dirname, '..'))
const cut=process.env.FILM_CUT||'full'
if(!['full','short'].includes(cut))throw Error('Unknown cut')
const {pageOptions,scaleArg,cache,checkFrame} = require('./film-profile.cjs')(false)
const folder = cache('.cache/takes-'+cut)
fs.mkdirSync(folder,{recursive:true})

async function main() {
  const browser = await chromium.launch({channel: process.env.BROWSER_PATH ? undefined : 'chrome', executablePath: process.env.BROWSER_PATH, args:[scaleArg]})
  try {
    const page = await browser.newPage(pageOptions)
    const html = fs.readFileSync('scripts/film-credits.zh.html','utf8')
    const edition=JSON.parse(fs.readFileSync('scripts/film.zh.json','utf8')).edition[cut]
    const logo = fs.readFileSync('src/assets/signature.svg','utf8')
    await page.setContent(html.replace('<!-- signature -->',logo).replace('<!-- edition -->',edition))
    await page.evaluate(()=>document.fonts.ready)
    for (let i=1;i<=3;i++){
      const target = folder+'/credit-'+i+'.jpg'
      checkFrame(await page.locator('section').nth(i-1).screenshot({path:target+'.tmp',type:'jpeg',quality:98}))
      fs.renameSync(target+'.tmp',target)
    }
  } finally { await browser.close() }
}
main().catch(e=>{console.error(e);process.exitCode=1})
