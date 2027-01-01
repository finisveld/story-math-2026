import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { edition, serialize } from '../scripts/export-edition.mjs'

test('the versioned research edition reproduces the checked data and citation anchors', () => {
  const read = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8').replaceAll('\r\n', '\n')
  assert.equal(read('exports/math-2026.v1.json'), serialize())
  const result = edition()
  assert.equal(result.schemaVersion, 1)
  assert.equal(
    result.dates.reduce((a, b) => a + b),
    574
  )
  assert.equal(result.yearEnd.added, 57)
  assert.equal(result.december.volumes, 4)
  const notes = read('research/notes/2026-longlist.md')
  for (const [id, url] of Object.entries(result.sources))
    assert.ok(notes.includes('[' + id + ']: ' + url), id)
})
