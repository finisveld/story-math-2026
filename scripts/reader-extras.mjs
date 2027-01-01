// The archival Mandarin cut appends cards. The V3 rehearsal stops before the move to silver.
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { capture, reader } from './web-film-picture.mjs'

const [mode, cut, folder, option] = process.argv.slice(2)
if (!['full','short'].includes(cut) || !['lesson','archive'].includes(mode) || !folder)
  throw Error('Expected lesson|archive full|short and a staging folder')
const quality = mode === 'lesson' ? 'preview' : 'master'
let measured
const film = await reader('zh-' + cut, quality, value => { measured = value })
const file = name => resolve(folder, name)

if (mode === 'lesson') {
  const cues = film.data.clock.cues
  const stop = cues.findIndex(cue => cue.id === 'silver')
  if (stop <= 0) throw Error('Expected a lesson before silver')
  const last = cues[stop-1]
  const hold = measured.lessonHolds[last.id]
  if (!(hold > 0 && last.ms + hold <= cues[stop].ms)) throw Error('Check the last lesson hold')
  const count = Math.ceil((last.ms + hold)*film.fps/1000)
  const clocks = Object.fromEntries(cues.slice(0,stop).map(({id,ms},i) => [
    id, [ms, i === stop-1 ? Math.floor(count*1000/film.fps) : cues[i+1].ms]
  ]))
  if (option !== '--plan') await capture(film, file('lesson.mp4'), quality, 'x264', 0, count)
  writeFileSync(file('lesson.json'), JSON.stringify({count,clocks}))
} else {
  const {width,height,viewport,fps} = film
  const inputs = ['scripts/film.zh.json', 'src/assets/signature.svg'].map(path => resolve(path))
  const edition = JSON.parse(readFileSync(inputs[0], 'utf8')).edition[cut]
  const logo = readFileSync(inputs[1], 'utf8')
  const cards = {
    namespace:'finisveld/math-2026-credits', name:'credits-' + cut, entry:resolve('scripts/film-credits.zh.html'),
    adapter:resolve('scripts/credit-cards.browser.js'), inputs, data:{edition,logo}, width,height,viewport,fps,
    frameCount:540, holds:[{start:0,end:180},{start:180,end:360},{start:360,end:510}]
  }
  await capture(cards, file('credits.mp4'), quality)
  await capture(film, file('body.mp4'), quality)
}
