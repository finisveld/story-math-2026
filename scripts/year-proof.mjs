// Sample the actual transition in both languages on each edition's frame grid.
import assert from 'node:assert/strict'
import { mkdirSync } from 'node:fs'
import { capture, reader } from './web-film-picture.mjs'

mkdirSync('.checks/year', {recursive:true})
for (const cut of ['full','short']) for (const lang of ['zh','en']) {
  const file = 'math-2026-' + (cut === 'full' ? 'reader' : 'short') + (lang === 'en' ? '-en' : '')
  const film = await reader(lang + '-' + cut, 'preview')
  const index = film.shots.findIndex(shot => shot.id === 'year-2026')
  assert.ok(index >= 0)
  const year = film.shots[index], next = film.shots[index+1]
  assert.equal(next.id, 'first-pages')
  assert.equal(year.end, next.start)
  await capture(film, '.checks/year/' + file + '.mp4', 'preview', 'auto', year.start, next.start + 99)
}
