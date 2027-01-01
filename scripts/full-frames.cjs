// Capture both complete readers and the shared body of each narrated short.
const {chromium} = require('playwright-core')
const {pathToFileURL} = require('node:url')
const {pageOptions,scaleArg,cache,revision,width,height,checkFrame} = require('./film-profile.cjs')()
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')

process.chdir(path.resolve(__dirname, '..'))
const short = process.argv[2] === '--narrated'
const lang = short ? process.argv[3] : process.argv.find((x,i) => i>=2 && x!=='--preview') ?? 'zh'
assert.ok(['zh','en'].includes(lang), 'Choose zh or en')
const src = '.renders/math-2026-' + (short ? 'short' : 'reader') + (lang === 'en' ? '-en' : '') + '.html'
const href = pathToFileURL(path.resolve(src)).href + '?studio&film'
const timing = JSON.parse(fs.readFileSync('.checks/projection-' + (short ? 'short' : 'full') + '.json'))
const rev = revision(src, __filename)
const workers = Number(process.env.FILM_WORKERS || 6)
assert.ok(Number.isInteger(workers) && workers > 0)
const frame = ms => Math.ceil(ms * 30 / 1000)
const out = path.join(short ? '.cache/moss-short-48/' + lang : '.cache/moss-full-' + lang, cache('frames'))
const first = short ? timing.cues.findIndex(row=>row.id==='first-pages') : 0
assert.ok(first>=0)
const pending = []
for (const [i, cue] of timing.cues.entries()) {
  if (i<first) continue
  const {id, ms} = cue
  const a = frame(ms), b = frame(timing.cues[i + 1]?.ms ?? timing.duration)
  const dir = path.join(out, id)
  const index = path.join(dir, 'index.json')
  if (fs.existsSync(index)) {
    const data = JSON.parse(fs.readFileSync(index))
    if (data.rev === rev && data.width === width && data.height === height && data.id === id && data.a === a && data.b === b &&
        data.frames[0] === a && data.frames.every(n => fs.existsSync(path.join(dir, n + '.jpg')))) continue
  }
  pending.push({id, dir, index, a, b})
}

const start = Date.now()
let count = 0
async function capture(slots) {
  const bin = process.env.BROWSER_PATH
  const browser = await chromium.launch({
    headless: true, channel: bin ? undefined : 'chrome', executablePath: bin,
    args: [scaleArg, '--disable-gpu', '--disable-threaded-scrolling', '--run-all-compositor-stages-before-draw',
      '--disable-background-timer-throttling', '--disable-renderer-backgrounding',
      '--disable-backgrounding-occluded-windows', '--disable-smooth-scrolling', '--hide-scrollbars', '--mute-audio']
  })
  async function worker() {
    const page = await browser.newPage(pageOptions)
    const errors = []
    page.on('pageerror', e => errors.push(e.message))
    await page.goto(href, {timeout: 90000})
    assert.equal(await page.evaluate(() => document.documentElement.lang.split('-')[0]), lang)
    await page.addStyleTag({content: '.recording .past-sources,.recording .voices-label a,.recording a[href="#riemann-press"]{visibility:hidden!important} .recording #titles{scrollbar-width:none}'})
    const clock = await page.evaluate(async () => {
      await window.mathDirectorFrame(0)
      // The screenshot command flushes layout and paint on each deterministic seek.
      window.seekFilm = async ms => {
        const raf = window.requestAnimationFrame
        window.requestAnimationFrame = fn => queueMicrotask(() => fn(performance.now()))
        try { return await window.mathDirectorFrame(ms) }
        finally { window.requestAnimationFrame = raf }
      }
      return window.mathTiming()
    })
    assert.deepEqual(clock, timing)
    const session = await page.context().newCDPSession(page)
    while (pending.length) {
      const {id, dir, index, a, b} = pending.shift()
      fs.mkdirSync(dir, {recursive: true})
      const frames = []
      let previous
      for (let n = a; n < b; n++) {
        await page.evaluate(t => window.seekFilm(t), n * 1000 / 30)
        const {data} = await session.send('Page.captureScreenshot', {
          format: 'jpeg', quality: 96, fromSurface: true, optimizeForSpeed: true
        })
        count++
        if (count % 600 === 0) console.log(count, Math.round(count * 1000 / (Date.now() - start)) + ' fps', id, n)
        if (data === previous) continue
        fs.writeFileSync(path.join(dir, n + '.jpg'), checkFrame(Buffer.from(data, 'base64')))
        frames.push(n)
        previous = data
      }
      assert.equal(frames[0], a)
      assert.deepEqual(errors, [])
      fs.writeFileSync(index, JSON.stringify({id, rev, width, height, a, b, frames}))
      console.log(id, frames.length, Math.round((Date.now() - start) / 1000) + 's')
    }
    await page.close()
  }
  try { await Promise.all(Array.from({length: slots}, worker)) }
  finally { await browser.close() }
}
// Each Chrome instance shares one software compositor between its tabs.
const slots = Math.min(workers, pending.length)
console.log(lang, width+'x'+height, rev, pending.length, 'shots,', slots, 'tabs')
Promise.all(Array.from({length: Math.ceil(slots / 2)}, (_, i) => capture(Math.min(2, slots - i * 2))))
  .catch(e => { console.error(e); process.exitCode = 1 })
