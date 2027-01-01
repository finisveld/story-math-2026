// Supply a silent, frame-checked picture to the existing narration finisher.
import assert from 'node:assert/strict'
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { render } from '@finisveld/web-film'
import config from '../web-film.config.mjs'

const [lang, cut, quality, encoder, output, duration] = process.argv.slice(2)
if (!['short', 'full'].includes(cut) || !['zh', 'en'].includes(lang)) throw Error('Invalid edition')
process.env.MATH_READERS = resolve('.web-film/editions')
process.env.SEEK2MP4_GPU_RASTER ??= '0'
const variant = lang + '-' + (cut === 'short' ? 'narrated-short' : 'full')
const film = await config({ variant, quality })
const sheet = JSON.parse(readFileSync('.checks/projection-' + cut + '.json', 'utf8'))
assert.deepEqual(film.data.clock.cues, sheet.cues, 'Reader and narration cues differ')
assert.equal(film.data.clock.duration, sheet.duration, 'Reader and narration clocks differ')
assert.equal(film.frameCount, Math.round((Number(duration) * film.fps) / 1000), 'Check the film end sample')
const opts = { quality, encoder, workers: Number(process.env.FILM_WORKERS || 2) }
const result = await render(film, { output }, opts)
writeFileSync(output + '.json', JSON.stringify(result, null, 2) + '\n')
console.log(
  variant,
  result.outputFrames,
  'frames,',
  result.cachedFrames,
  'cached,',
  result.repeatedFrames,
  'held,',
  result.encodedFrames,
  'encoded in',
  result.elapsedMs,
  'ms'
)
