// Capture exactly the offline rehearsal used by Play.
import {premix} from '@finisveld/web-film'
import {defineStory,readerRegions,storyEditions,storyEdition,spliceStory} from '@finisveld/web-film/story'
import {createHash, randomUUID} from 'node:crypto'
import {existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {fileURLToPath, pathToFileURL} from 'node:url'
import {chromium} from 'playwright-core'
import profile from './scripts/film-profile.cjs'
import opening from './scripts/short-opening.cjs'
import {route} from './src/lib/routes.mjs'

const root = fileURLToPath(new URL('.',import.meta.url))
// Live Studio uses the reader directly. The default export below remains the
// capture path, including the separately timed narrated introduction.
export async function studio({variant}={}){
  const {lang,cut}=storyEdition(variant)
  const {studioTiming,studioAudio,sources,prepareStudio}=await import('./scripts/studio.mjs')
  const {currentClock,getRevision,save}=studioTiming(resolve(root,'src/director/timing.json'),cut)
  const getAudio=()=>studioAudio(root,lang,cut,currentClock(),matchesAudioClock)
  const {width,height}=profile(true).pageOptions.viewport
  const {dev}=await import('astro')
  const server=await dev({
    root,logLevel:'silent',server:{host:'127.0.0.1',port:0},
    vite:{server:{fs:{deny:[
      '.env','.env.*','*.{crt,pem}','**/.git/**','**/.cache/**','**/.renders/**',
      '**/.web-film/**','**/private/**','**/research/archive/**','**/research/work/**'
    ]}}}
  })
  const path=route(lang==='en',cut==='short')
  return {
    name:'Mathematics in 2026',width,height,fps:30,
    url:'http://127.0.0.1:'+server.address.port+path+'?studio&live',
    sources,getAudio,getRevision,save,close:()=>server.stop(),
    beforeRender:signal=>prepareStudio(root,signal)
  }
}

// These pages hold a single illustration. Typing, active figures, scrolling text,
// the year roll, the caret and the order-sensitive "why" entrance stay live.
const still = new Set(`variants mail spheres year-2026 first-pages shelves coefficients
fel runners curve party other-desk product test-two jacobian volume volume-two
volume-three lattice century routes closed penalty collatz october shorter
denominator small-rh polytope fourth rank coefficient
bsd-check everything check-gln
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
        lessonHolds: Object.fromEntries(Array.from(document.querySelectorAll('main section'), s =>
          [s.id,Number(s.dataset.hold)])),
        layout: Array.from(document.querySelectorAll('main section')).filter(s=>!s.hidden).map(s=>
          [s.id,s.offsetTop,s.offsetHeight,s.firstElementChild.offsetHeight]),
        dwell: Object.fromEntries(sections.map(s => [s.id,Number(s.dataset.hold)]))
      }
    })
    if (errors.length) throw Error('Reader failed during clock measurement')
    return result
  } finally { await browser.close() }
}

export default async function film({variant = 'zh-full', quality = 'master', onMeasure, audio = false, readers = process.env.MATH_READERS || '.web-film/editions'} = {}) {
  const editions = [...storyEditions,'zh-narrated-short','en-narrated-short']
  const {lang,cut} = storyEdition(variant,editions)
  const filename = 'math-2026-' + (cut === 'full' ? 'reader' : 'short') + (lang === 'en' ? '-en' : '') + '.html'
  const entry = resolve(root,readers,filename)
  const {width,height,pageOptions,filmStyle} = profile(quality === 'preview')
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
  const {clock,dwell,layout,lessonHolds} = JSON.parse(readFileSync(sheet,'utf8'))
  onMeasure?.({lessonHolds})
  const {intro,...timeline} = pictureTimeline(clock,dwell,cut === 'narrated',cut !== 'full')
  const html = readFileSync(entry,'utf8')
  const regions = []
  for (const id of ['rank','steps']) {
    if (!timeline.shots.some(shot=>shot.id===id)) continue
    const start = html.indexOf('<section id="'+id+'"')
    const stop = html.indexOf('</section>',start)
    if (start<0 || stop<=start) throw Error('Expected a bounded reader section for '+id)
    regions.push(...readerRegions(html,id,start,stop))
  }
  const picture = defineStory({
    namespace:'finisveld/math-2026',name:'math-2026',variant,editions, entry, query:'studio&film', adapter:'scripts/web-film.browser.js',
    inputs:['scripts/film-profile.json'], width,height,viewport,...timeline,
    data:{lang,clock,filmStyle,intro}
  },{root,layout,regions})
  // Import the body from the ordinary cut, including its original sample phase.
  const edit = intro ? spliceStory(picture,await film({variant:lang+'-short',quality,readers}),'first-pages') : picture
  if (!audio) return edit
  if (cut === 'short') throw Error('Use '+lang+'-narrated-short for the 54-second narration edit')
  const base = resolve(root,'.cache',intro ? 'moss-short-48/'+lang : 'moss-full-'+lang)
  const candidates = process.env.MATH_AUDIO ? [resolve(process.env.MATH_AUDIO)] : [resolve(base,'audio'),base]
  const audioRoot = candidates.find(path=>{
    const timing = resolve(path,'timing.json')
    if (!existsSync(timing)||!existsSync(resolve(path,'mix.wav'))||!existsSync(resolve(path,'voice.wav'))) return false
    const result = JSON.parse(readFileSync(timing,'utf8'))
    return matchesAudioClock(result,clock,!!intro)
  })
  if (!audioRoot) throw Error('Prepare a matching private narration with yarn film '+lang+' '+(intro?'short':'full')+' --listen-only')
  const mix = premix(resolve(audioRoot,'mix.wav'),edit.frameCount/edit.fps)
  mix.cues[0].takes = {voice:resolve(audioRoot,'voice.wav')}
  return {...edit,finish:{timeline:mix}}
}

// Two edits can have the same duration but different narration entrances.
export function matchesAudioClock(recorded,clock,narratedShort) {
  const first = narratedShort ? clock.cues.find(c=>c.id==='first-pages')?.ms : 0
  const shift = narratedShort ? first-opening.length : 0
  return recorded.duration === clock.duration-shift &&
    clock.cues.every(({id,ms})=>ms<first || recorded.at?.[id]===ms-shift)
}

// Match the existing recorder's absolute source frame grid. Only the narrated
// opening uses a time remap. The reader's normal short cut remains untouched.
export function pictureTimeline(clock,dwell,narrated=false,short=narrated) {
  const fps = 30
  const frame = ms => Math.ceil(ms*fps/1000)
  let shift = 0, intro
  const shots = []
  if (narrated) {
    const at = Object.fromEntries(clock.cues.map(({id,ms}) => [id,ms]))
    if (!Number.isFinite(at['first-pages']) || opening.sourceTime(at,opening.length) !== at['first-pages'])
      throw Error('Narrated opening no longer meets the reader at first-pages')
    const times = Array.from({length:frame(opening.length)},(_,i)=>opening.sourceTime(at,i*1000/fps))
    if (!times.every(t=>Number.isFinite(t) && t>=0 && t<at['first-pages']))
      throw Error('Missing or out-of-range narrated opening cue')
    shift = frame(at['first-pages']) - times.length
    if (frame(clock.duration)-shift !== frame(clock.duration-at['first-pages']+opening.length))
      throw Error('Narrated picture and soundtrack differ by a frame')
    intro = {times,shift,style:opening.treatment,auditAt:opening.auditAt,questionEnd:opening.questionEnd}
    for (const [i,[ms,id]] of opening.edit.entries())
      shots.push({id,start:frame(ms),end:frame(opening.edit[i+1]?.[0] ?? opening.length)})
  }
  const holds = []
  const first = narrated ? clock.cues.findIndex(c=>c.id==='first-pages') : 0
  for (let i=first;i<clock.cues.length;i++) {
    const {id,ms} = clock.cues[i]
    const start = frame(ms)-shift, end = frame(clock.cues[i+1]?.ms ?? clock.duration)-shift
    shots.push({id,start,end})
    // Capture the landing of the six on the January rule in both short edits.
    if (short && id==='first-pages') continue
    if (still.has(id) && dwell[id]>0)
      holds.push({start,end:Math.min(end,frame(ms+dwell[id])-shift)})
  }
  return {fps,frameCount:frame(clock.duration)-shift,shots,holds,intro}
}
