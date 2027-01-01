// Inspect the composed reader, including the ink under the year close-ups.
const {chromium} = require('playwright-core')
const {pathToFileURL} = require('node:url')
const path = require('node:path')
const assert = require('node:assert/strict')

async function check(browser, file, width, height) {
  const live = process.argv.includes('--dev')
  const page = await browser.newPage({viewport: {width, height}, offline: !live})
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  const route = '/math-2026/'+(file.endsWith('-en')?'en/':'')+(file.startsWith('short')?'short/':'')
  const url = live ? new URL(route,process.env.STORY_PREVIEW||'http://127.0.0.1:4398') : pathToFileURL(path.resolve(__dirname, '../.renders/math-2026-' + file + '.html'))
  await page.goto(url.href + '?studio')
  await page.waitForFunction(() => !!window.mathTiming)
  const report = await page.evaluate(async () => {
    await document.fonts.ready
    const at = Object.fromEntries(window.mathTiming().cues.map(c => [c.id, c.ms]))
    const failures = []
    const check = (ok, id, t, why) => { if (!ok) failures.push([id, t, why]) }
    async function seek(id, t) {
      await window.mathDirectorFrame(at[id] + t)
      const s = document.getElementById(id)
      const canvas = s.querySelector('.scene-art')
      if (canvas) {
        const corner = canvas.getContext('2d').getImageData(0,0,1,1).data
        check(corner[3] === 0, id, t, 'paper must be visible through the drawing')
      }
      const ink = [...s.querySelectorAll('.answer .phrase-cue')].filter(node => {
        const style = getComputedStyle(node)
        return style.visibility === 'visible' && Number(style.opacity) > .98
      })
      for (const el of ink) for (const rect of el.getClientRects()) {
        check(rect.left >= -1 && rect.right <= innerWidth+1, id, t, 'horizontal overflow')
        check(rect.top >= -1 && rect.bottom <= innerHeight+1, id, t, 'vertical overflow')
      }
      const image = canvas?.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data
      return {text: ink.map(node => node.textContent).join(''), image}
    }
    const same = (a, b) => a.length === b.length && a.every((v, i) => v === b[i])
    for (const [id, t] of [['arithmetic',5300], ['silver',4010], ['gold',5980]]) {
      const state = await seek(id, t)
      check(state.text && document.getElementById(id).classList.contains('in-focus'),
        id, t, 'the explanatory sentence must be legible during the result')
    }
    const q = await seek('words', 7400)
    check(/[？?]/.test(q.text) && !/OpenAI/.test(q.text), 'words', 7400, 'hold the question alone')
    const sum = await seek('words', 10900)
    check(!same(q.image, sum.image) && !/OpenAI/.test(sum.text), 'words', 10900, 'finish the sum first')
    const first = await seek('words', 12900)
    check(first.text.includes('60%') && !first.text.includes('55%'), 'words', 12900, 'separate the scores')
    const last = await seek('words', 13710)
    check(last.text.includes('55%') && same(last.image, sum.image), 'words', 13710, 'no late answer')
    const rest = await seek('words', 15200)
    check(last.text === rest.text && same(last.image, rest.image), 'words', 15200, 'quiet ending')
    const question = await seek('steps', 5200)
    const right = await seek('steps', 8100)
    const flip = await seek('steps', 17800)
    check(!question.text.includes('26') && right.text.includes('26'), 'steps', 8100, 'answer follows question')
    check(!same(right.image, flip.image) && flip.text.length > right.text.length, 'steps', 17800, 'reveal the working')
    const back = await seek('words', 7400)
    check(same(back.image, q.image) && back.text === q.text, 'words', 7400, 'reverse seek changed the example')
    await seek('cap', document.documentElement.dataset.length==='short'?8000:16500)
    return failures
  })
  assert.deepEqual(report, [], file + ' ' + width + ': ' + JSON.stringify(report))
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.waitForFunction(() => !document.documentElement.classList.contains('screening'))
  const inks = await page.locator('[data-lesson] .phrase-cue').evaluateAll(nodes =>
    nodes.every(el => getComputedStyle(el).opacity === '1' && getComputedStyle(el).visibility === 'visible'))
  assert.ok(inks, 'reduced motion must expose every phrase')
  assert.deepEqual(errors, [])
  await page.close()
  console.log(file, width, 'shared drawings, text timing, reverse and static reading')
}

;(async () => {
  const browser = await chromium.launch({channel:process.env.BROWSER_PATH ? undefined : 'chrome',
    executablePath:process.env.BROWSER_PATH,args:['--mute-audio','--disable-gpu','--disable-threaded-scrolling']})
  try {
    for (const file of ['short', 'reader', 'short-en', 'reader-en']) {
      for (const [w,h] of [[320,568], [390,844], [844,390], [1366,768]]) await check(browser, file, w, h)
    }
  } finally { await browser.close() }
})().catch(error => { console.error(error); process.exitCode=1 })
