// Compare the composed page to the live canvas to catch a neighbouring
// section painting over an otherwise correct frame.
const {chromium} = require('playwright-core')
const assert = require('node:assert/strict')
const path = require('node:path')
const {pathToFileURL} = require('node:url')

async function check(browser, edition, viewport) {
  const live = process.argv.includes('--dev')
  const route = '/math-2026/'+(edition.endsWith('-en')?'en/':'')+(edition.startsWith('short')?'short/':'')
  const url = live ? new URL(route,process.env.STORY_PREVIEW||'http://127.0.0.1:4398') : pathToFileURL(path.resolve(__dirname, '../.renders/math-2026-'+edition+'.html'))
  url.search = '?studio&film'
  const page = await browser.newPage({viewport, offline:!live, deviceScaleFactor:1})
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  await page.goto(url.href)
  const seek = ms => page.evaluate(t => window.mathDirectorFrame(t), ms)
  await seek(0)
  const clock = await page.evaluate(() => window.mathTiming())
  const at = Object.fromEntries(clock.cues.map(c => [c.id,c.ms]))
  const papers = await page.locator('main.tracking > section:not([hidden])').evaluateAll(sections => {
    return sections.filter(s => {
      const css = getComputedStyle(s)
      return css.backgroundImage !== 'none' || css.backgroundColor !== 'rgba(0, 0, 0, 0)'
    }).map(s => s.id)
  })
  assert.deepEqual(papers, [], edition+' has paper in front of a pinned page')
  const early = page.locator('#unity .desk-recall')
  const late = page.locator('#unity .plain')
  // The December container is display:contents. Measure ink on the heading itself.
  await seek(at.unity+6190)
  const ink = await late.locator('h2').evaluate(el=>Number(getComputedStyle(el).opacity))
  assert.ok(Math.abs(ink-.5)<.02,edition+' did not fade in with the workbooks')
  for (const t of [3400,8050,3400]) {
    await seek(at.unity+t)
    const first = t < 5000
    assert.equal(await early.isVisible(),first)
    assert.equal(await late.isVisible(),!first)
    const shown = first ? early : late
    assert.match(await shown.locator('small').innerText(),first ? /^(February|2 月)/ : /^(December|12 月)/)
    for (const child of ['small','h2','p']) {
      const {x,y,width,height} = await shown.locator(child).boundingBox()
      assert.ok(x>=-1 && y>=-1 && x+width<=viewport.width+1 && y+height<=viewport.height+1)
    }
  }
  const screens = new Map()
  for (const local of [7950,9420,10260,11600,12100,11600,9420]) {
    await seek(at['last-line']+local)
    const shot = await page.screenshot()
    const id = local>=12100 ? 'year-2027' : 'last-line'
    const covered = await page.locator('#'+id+' canvas').evaluate(async (canvas, png) => {
      const frame = new Image()
      frame.src = 'data:image/png;base64,'+png
      await frame.decode()
      const w = canvas.width, h = canvas.height
      const ctx = document.createElement('canvas').getContext('2d')
      ctx.canvas.width=w
      ctx.canvas.height=h
      ctx.drawImage(frame,0,0)
      const visible = ctx.getImageData(0,0,w,h).data
      ctx.drawImage(canvas,0,0)
      const intended = ctx.getImageData(0,0,w,h).data
      let changed = 0
      for (let i=0; i<visible.length; i+=4) {
        if (Math.abs(visible[i]-intended[i])+Math.abs(visible[i+1]-intended[i+1])+
            Math.abs(visible[i+2]-intended[i+2])>12) changed++
      }
      return changed/(w*h)
    },shot.toString('base64'))
    assert.ok(covered < .001, edition+' at '+local+' covered '+covered)
    if (screens.has(local)) assert.ok(screens.get(local).equals(shot),'Nonrepeatable closing frame at '+local)
    screens.set(local, shot)
  }
  assert.ok(screens.get(11600).equals(screens.get(12100)), 'The large 2027 changed at the handoff')
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.waitForSelector('main:not(.tracking)')
  assert.equal(await early.isVisible(),false)
  assert.equal(await late.isVisible(),true)
  for (const [id, bg] of [['last-line','rgb(246, 245, 238)'],['year-2027','rgb(7, 27, 64)']]) {
    const section = page.locator('#'+id)
    assert.equal(await section.evaluate(el=>getComputedStyle(el).backgroundColor),bg)
    assert.equal(await section.locator('.transcript').isVisible(),true)
    assert.equal(await section.locator('canvas').isVisible(),false)
  }
  assert.deepEqual(errors,[])
  console.log(edition,viewport.width,viewport.height,'desk, iris, reverse seek and reduced motion passed')
  await page.close()
}

async function run() {
  const chrome=process.env.BROWSER_PATH
  const browser=await chromium.launch({channel:chrome?undefined:'chrome',executablePath:chrome,
    args:['--hide-scrollbars','--disable-smooth-scrolling','--mute-audio']})
  try {
    for(const edition of ['reader','short','reader-en','short-en']){
      for(const viewport of [{width:1920,height:1080},{width:390,height:844}]){
        await check(browser, edition, viewport)
      }
    }
  } finally { await browser.close() }
}
run().catch(error => {console.error(error);process.exitCode=1})
