// All production pictures use the prepared reader and its absolute frame grid.
import assert from 'node:assert/strict'
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { render } from '@finisveld/web-film'
import config from '../web-film.config.mjs'

export async function reader(variant, quality, onMeasure) {
  process.env.MATH_READERS = resolve('.web-film/editions')
  const film = await config({ variant, quality, onMeasure })
  const cut = variant.endsWith('-short') ? 'short' : 'full'
  const sheet = JSON.parse(readFileSync('.checks/projection-' + cut + '.json', 'utf8'))
  assert.deepEqual(film.data.clock.cues, sheet.cues, 'Reader and narration cues differ. Run yarn film:prepare')
  assert.equal(film.data.clock.duration, sheet.duration, 'Reader and narration clocks differ')
  return film
}

export async function capture(film, output, quality, encoder = 'auto', from = 0, to = film.frameCount) {
  process.env.SEEK2MP4_GPU_RASTER ??= '0'
  const opts = { quality, encoder, workers: Number(process.env.FILM_WORKERS || 2) }
  const result = await render(film, { output, from, to }, opts)
  assert.ok(!result.fallback, 'Unexpected Web Film fallback')
  assert.deepEqual([result.outputFrames, result.width, result.height], [to-from, film.width, film.height])
  writeFileSync(output + '.json', JSON.stringify(result, null, 2) + '\n')
  console.log(output, result.outputFrames, 'frames,', result.cachedFrames, 'cached,',
    result.repeatedFrames, 'held,', result.encodedFrames, 'encoded in', result.elapsedMs, 'ms')
  return result
}

if (import.meta.main) {
  const [lang, cut, quality, encoder, output, duration] = process.argv.slice(2)
  if (!['short','full'].includes(cut) || !['zh','en'].includes(lang)) throw Error('Invalid edition')
  if (!['master','preview'].includes(quality) || !['x264','nvenc','auto'].includes(encoder))
    throw Error('Invalid picture settings')
  const film = await reader(lang + '-' + (cut === 'short' ? 'narrated-short' : 'full'), quality)
  assert.equal(film.frameCount, Math.round((Number(duration) * film.fps) / 1000), 'Check the film end sample')
  await capture(film, output, quality, encoder)
}
