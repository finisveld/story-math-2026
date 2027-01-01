// No editorial source changes. Perturb disposable copies of one English reader.
import assert from 'node:assert/strict'
import { copyFileSync, readFileSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs'
import { resolve, join } from 'node:path'
import { analyze, render } from '@finisveld/web-film'
import { checkPartitions } from '@finisveld/web-film/story'
import edition from '../web-film.config.mjs'

const folder = resolve(process.env.MATH_READERS || '.web-film/editions')
process.env.MATH_READERS = folder
process.env.SEEK2MP4_GPU_RASTER ??= '0'
const checkVideo = process.argv.includes('--video')
const opts = { quality: 'master' }
const stats = {}
for (const lang of ['zh', 'en']) {
  const raw = await edition({ variant: lang + '-short' })
  const voice = await edition({ variant: lang + '-narrated-short' })
  const { start, from } = voice.tail
  const normal = analyze(raw, { from }, opts).blocks
  const replacement = analyze(voice, { from: start }, opts).blocks
  assert.deepEqual(
    normal.map((b) => b.action),
    replacement.map((b) => b.action)
  )
  assert.equal(start, 56 * voice.fps)
  stats[lang] = { ...checkPartitions(voice), sharedBodyBlocks: replacement.length }
  if (checkVideo) {
    const original = await render(
      raw,
      { output: '.web-film/' + lang + '-body.mp4', from, to: from + 120 },
      opts
    )
    const join = await render(
      voice,
      { output: '.web-film/' + lang + '-splice.mp4', from: voice.shots.find(s => s.id === 'year-2026').start, to: start + 120, check: true },
      opts
    )
    assert.equal(join.comparison?.exact, true)
    assert.ok(join.cachedFrames >= original.outputFrames - original.repeatedFrames)
    stats[lang].splice = { compared: join.comparison.frames, cached: join.cachedFrames }
  }
}

const temp = mkdtempSync(resolve('.web-film', 'scope-'))
try {
  const page = 'math-2026-reader-en.html'
  const file = join(temp, page)
  copyFileSync(join(folder, page), file)
  const source = readFileSync(file, 'utf8')
  process.env.MATH_READERS = temp
  const test = async (html) => {
    writeFileSync(file, html)
    const film = await edition({ variant: 'en-full' })
    const keys = analyze(film, {}, opts).blocks.map((b) => b.action)
    return { film, keys }
  }
  const original = await test(source)
  const boundary = source.indexOf('<section id="rank"')
  assert.ok(boundary > 0)
  const changed =
    source.slice(0, boundary) + source.slice(boundary).replace('The BSD conjecture', 'The BSD Conjecture')
  assert.notEqual(changed, source)
  const edit = await test(changed)
  const shots = original.film.shots
  const i = shots.findIndex((s) => s.id === 'rank')
  const affected = shots.slice(i - 1, i + 2).map((s) => s.id)
  const blocks = analyze(edit.film, {}, opts).blocks
  const invalidated = [
    ...new Set(blocks.filter((b, i) => b.action !== original.keys[i]).map((b) => b.shots[0])),
  ]
  assert.deepEqual(invalidated, affected)
  const shared = await test(source.replace('</head>', '<style>body{letter-spacing:0.005em}</style></head>'))
  assert.ok(shared.keys.every((key, i) => key !== original.keys[i]))
  writeFileSync(file, source)
  const measured = structuredClone(original.film)
  measured.reader.layout[i][2]++
  assert.ok(analyze(measured, {}, opts).blocks.every((b, i) => b.action !== original.keys[i]))
  stats.scope = { invalidated, sharedBlocks: shared.keys.length }
} finally {
  process.env.MATH_READERS = folder
  rmSync(temp, { recursive: true, force: true })
}
console.log(JSON.stringify(stats))
