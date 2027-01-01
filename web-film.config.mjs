// Run the optional silent-picture exporter against the same offline rehearsal as Play.
import {createHash, randomUUID} from 'node:crypto'
import {existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {fileURLToPath, pathToFileURL} from 'node:url'
import {chromium} from 'playwright-core'
import profile from './scripts/film-profile.cjs'

const root = fileURLToPath(new URL('.',import.meta.url))
// These pages hold a single illustration. Typing, active figures, scrolling text,
// the year roll, the caret and the order-sensitive "why" entrance stay live.
const still = new Set(`variants mail spheres year-2026 first-pages shelves coefficients
fel runners curve party other-desk product test-two jacobian volume volume-two
volume-three lattice century routes closed penalty collatz october shorter
denominator small-rh polytope fourth rank last-a last-b last-c coefficient
bsd-check last-d last-e last-f last-g last-h reciprocity everything check-gln
last-j letter calendar`.split(/\s+/))

async function measure(entry, viewport) {
  const executablePath = process.env.BROWSER_PATH
  const browser = await chromium.launch(executablePath ? {executablePath} : {channel:'chrome'})
  try {
    const page = await browser.newPage({viewport,offline:true})
    const errors = []
    page.on('pageerror',e => errors.push(e.message))
    await page.goto(pathToFileURL(entry).href+'?studio&film')
    const result = await page.evaluate(async () => {
      await window.mathDirectorFrame(0)
      const sections = Array.from(document.querySelectorAll('main section'))
        .filter(s => !s.hidden && Math.abs(s.firstElementChild.offsetHeight-innerHeight)<=2 &&
          !s.matches('[data-beat],[data-lesson],[data-focus-end],[data-detail],.engraved') &&
          !s.querySelector('canvas,video'))
      return {
        clock: window.mathTiming(),
        dwell: Object.fromEntries(sections.map(s => [s.id,Number(s.dataset.hold)]))
      }
    })
    if (errors.length) throw Error('Reader failed during clock measurement')
    return result
  } finally { await browser.close() }
}

export default async function film({variant = 'zh-full', quality = 'master'} = {}) {
  if (!/^(zh|en)-(short|full)$/.test(variant)) throw Error('Use zh-full, en-full, zh-short or en-short')
  const [lang, cut] = variant.split('-')
  const filename = 'math-2026-' + (cut === 'full' ? 'reader' : 'short') + (lang === 'en' ? '-en' : '') + '.html'
  const entry = resolve(root,process.env.MATH_READERS || '.renders',filename)
  const {width,height,pageOptions} = profile(quality === 'preview')
  const {viewport} = pageOptions
  // A parallel rehearsal may already have written a new projection. Bind the
  // picture clock and dwell lengths to the exact portable page being filmed.
  const fingerprint = createHash('sha256').update(readFileSync(entry)).update(JSON.stringify(viewport))
    .update(readFileSync(new URL(import.meta.url))).digest('hex')
  const folder = resolve(root,'.web-film','clocks')
  mkdirSync(folder,{recursive:true})
  const sheet = resolve(folder,fingerprint+'.json')
  if (!existsSync(sheet)) {
    const result = await measure(entry,viewport)
    const temp = sheet+'.'+randomUUID()
    try {
      writeFileSync(temp,JSON.stringify(result),{flag:'wx'})
      renameSync(temp,sheet)
    } finally { rmSync(temp,{force:true}) }
  }
  const {clock,dwell} = JSON.parse(readFileSync(sheet,'utf8'))
  const fps = 30
  const frame = ms => Math.ceil(ms*fps/1000)
  const frameCount = frame(clock.duration)
  const shots = clock.cues.map(({id,ms},i) => ({
    id, start:frame(ms), end:frame(clock.cues[i+1]?.ms ?? clock.duration)
  }))
  const holds = []
  for (const [i,shot] of shots.entries()) {
    if (!still.has(shot.id) || !(dwell[shot.id]>0)) continue
    const end = Math.min(shot.end, frame(clock.cues[i].ms + dwell[shot.id]))
    if (end > shot.start) holds.push({start:shot.start,end})
  }
  return {
    name:'math-2026', entry, query:'studio&film', adapter:'scripts/web-film.browser.js',
    inputs:[sheet,'scripts/film-profile.json'], width,height,viewport, fps,frameCount,shots,holds,
    data:{lang,clock}
  }
}
