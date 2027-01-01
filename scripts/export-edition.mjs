import assert from 'node:assert/strict'
import { readFileSync, writeFileSync } from 'node:fs'

// A reusable edition contains facts and attribution. A consumer chooses presentation and weights.
export function edition() {
  const read = (path) => readFileSync(new URL('../' + path, import.meta.url), 'utf8')
  const rows = JSON.parse(read('src/catalog/annual.json'))
  const [first, next, before, latest] = JSON.parse(read('src/catalog/manuscripts.json'))
  const facts = JSON.parse(read('src/catalog/edition-facts.json'))
  const days = Array(364).fill(0)
  assert.equal(rows.length, new Set(rows.map((r) => r[2])).size)
  for (const [date] of rows) {
    const day = (Date.parse(date) - Date.UTC(2026, 0, 1)) / 86400000
    assert.ok(Number.isInteger(day) && day >= 0 && day < days.length)
    days[day]++
  }
  const press = rows.filter((r) => r[0] === '2026-10-06')
  const announcement = press.findIndex((r) => r[2].includes('openai-math-release-722-manuscripts'))
  assert.notEqual(announcement, -1)
  const after = new Set(next.papers.map((p) => p[2]))
  const withdrawn = first.papers.flatMap((p, i) => (after.has(p[2]) ? [] : [i]))
  assert.deepEqual(
    withdrawn,
    first.papers.flatMap((p, i) => (p[3] ? [i] : []))
  )
  const additions = new Map()
  for (const [group] of latest.papers) additions.set(group, (additions.get(group) ?? 0) + 1)
  for (const [group] of before.papers) additions.set(group, additions.get(group) - 1)
  const changes = Object.fromEntries([...additions].filter(([, n]) => n))
  assert.deepEqual(changes, { 158: 2, 388: 5, 389: 39, 390: 6, 391: 5 })
  const december = before.papers.filter((p) => p[0] === '387')
  const sac = december.filter((p) => p[2].startsWith('Synthetic arithmetic cohomology '))
  assert.equal(december.length, 8)
  assert.equal(sac.length, 4)
  assert.equal(before.url, facts.december.source)
  for (const value of [facts.december.pages, facts.december.groupPages])
    assert.ok(Number.isSafeInteger(value) && value > 0)
  assert.ok(facts.december.groupPages >= facts.december.pages)
  for (const url of Object.values(facts.sources)) assert.equal(new URL(url).protocol, 'https:')
  const { through, barsThrough, postCutoff, sources } = facts
  return {
    schemaVersion: 1,
    through,
    barsThrough,
    postCutoff,
    dates: days,
    announcement,
    release: press[announcement][2],
    snippets: press.map(([, title]) =>
      title.length <= 38 ? title : title.slice(0, 38).replace(/\s+\S*$/, '') + '…'
    ),
    october: {
      source: first.url,
      next: next.url,
      groups: new Set(first.papers.map((p) => p[0])).size,
      count: first.papers.length,
      withdrawn,
    },
    december: {
      source: before.url,
      count: december.length,
      volumes: sac.length,
      pages: facts.december.pages,
      groupPages: facts.december.groupPages,
      titles: december.map((p) => p.slice(1)),
    },
    yearEnd: {
      source: latest.url,
      count: latest.papers.length,
      added: latest.papers.length - before.papers.length,
      groups: changes,
    },
    sources,
  }
}

const path = new URL('../exports/math-2026.v1.json', import.meta.url)
export function serialize() {
  return JSON.stringify(edition(), null, 2) + '\n'
}

if (import.meta.main) {
  const action = process.argv[2]
  if (action === '--write') writeFileSync(path, serialize())
  else if (action === '--check')
    assert.equal(
      readFileSync(path, 'utf8').replaceAll('\r\n', '\n'),
      serialize(),
      'Run yarn sources:export and review the edition diff'
    )
  else throw Error('Choose --write or --check')
  console.log('Verified exports/math-2026.v1.json')
}
