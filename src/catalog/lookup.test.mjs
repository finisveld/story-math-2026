import test from 'node:test'
import assert from 'node:assert/strict'
import { fold, lookup } from './lookup.mjs'

function row(id, title, date = '') {
  return Object.freeze({ id, text: fold([date, id, title].join(' ')) })
}

// Structural equality alone would not catch cloning or swapping identical rows.
function check(data, query, mode, expected) {
  const hits = lookup(data, query, mode)
  assert.equal(hits.length, expected.length, query)
  expected.forEach((item, i) => assert.strictEqual(hits[i], item, query))
}

test('fold handles width, Latin accents, dashes and TeX control words', () => {
  assert.equal(fold('ＥＲＤŐＳ‑Re\u0301nyi'), 'erdos-renyi')
  assert.equal(fold('a‐b‑c‒d–e—f―g−h－i'), 'a-b-c-d-e-f-g-h-i')
  assert.equal(fold('कि'), 'कि') // the vowel sign is not a Latin accent
  const math = String.raw`\Pi(x) ＰＩ π \zeta(s) ZÉTA ζ \pi_{n}`
  assert.equal(fold(math), 'π(x) π π ζ(s) ζ ζ π_{n}')
  assert.equal(fold(fold(math)), fold(math))
  const words = String.raw`spin pion pi2 2zeta αpi zetaβ \piano \zetalike`
  assert.equal(fold(words), words)
})

test('TeX, English names and symbols work on either side of a search', () => {
  const a = row('101', String.raw`Estimates for $\pi(x)$ and $\zeta(s)$`)
  const b = row('102', 'Zeta(s) and π(x)')
  const c = row('103', 'Pi squared')
  const data = [a, b, c, row('104', 'pion zeta2 xπ(x) ζ(s)')]
  check(data, 'ＺＥＴＡ（ｓ） pi(x)', 0, [a, b])
  check(data, String.raw`\pi \zeta`, 0, [a, b])
  check(data, 'π', 0, [a, b, c])
})

test('unquoted Han fragments are contiguous, not necessarily whole titles', () => {
  const a = row('032', '曲面与霍奇猜想')
  const b = row('033', '三维局部光滑性')
  const c = row('034', '霍奇')
  const data = [a, b, row('035', '霍与奇、光与滑'), c]
  check(data, '霍奇', 0, [a, c])
  check(data, '猜想', 0, [a])
  check(data, '光滑', 1, [b])
  check(data, '猜想 #32 霍奇', 2, [a])
  check(data, '"霍奇"', 0, [c])
  check(data, '“光滑”', 1, [])

  const k3 = row('032', 'K3曲面')
  const mixed = row('007', '论Ｋ３曲面与Pythagorean定理')
  const titles = [k3, mixed, row('008', '论K30曲面、AK3及K3a，见编号032')]
  check(titles, 'K3', 0, [k3, mixed])
  check(titles, 'Ｋ３ 032', 0, [k3])
  check(titles, '032', 0, [k3])
  check(titles, 'Pythagor', 0, [mixed])
  check(titles, '"K3"', 0, [])
  check(titles, '"K3曲面"', 0, [k3])
  check(titles, '"K3 曲面"', 0, [])
})

test('at least four folded Latin letters enable search while typing', () => {
  const hits = [
    'Pythagorean triples', 'On Pythagorean numbers', 'ＰＹＴＨＡＧＯＲＥＡＮ sets',
    'Pýthagoréan curves', 'Pythagorean-type bounds', 'A (Pythagorean) model'
  ].map((title, i) => row(`10${i}`, title))
  const data = [...hits, row('200', 'Nonpythagorean Pythagor2')]
  check(data, 'Pyt', 0, [])
  check(data, 'Ｐｙｔｈ', 0, hits)
  check(data, 'Pythagor', 0, hits)
  check(data, 'Pythagor trip', 0, [hits[0]])
  check(data, '"Pythagor"', 0, [])
  check(data, '"Pythagorean"', 0, hits)
})

test('pi and zeta are whole symbols, not prefixes of words or identifiers', () => {
  const a = row('001', String.raw`\pi(x) and \zeta(s)`)
  const numbered = row('003', 'π2 ζ2')
  const b = row('004', '黎曼ζ函数与π的关系')
  const c = row('005', String.raw`黎曼zeta函数与\pi的关系`)
  const d = row('006', String.raw`黎曼\zeta函数与pi的关系`)
  const decoy = row('007', '黎曼ζ2函数与spin的关系')
  const data = [a, row('002', 'piano zetalike πword ζword'), numbered, b, c, d, decoy]
  check(data, 'pi', 0, [a, b, c, d])
  check(data, 'zeta', 0, [a, b, c, d])
  check(data, 'π ζ', 0, [a, b, c, d])
  check(data, 'ζ2', 0, [numbered, decoy])
  check(data, '"黎曼ζ函数与π的关系"', 0, [b, c, d])
})

test('prefixes start at a word boundary; quotes still require the whole word', () => {
  const a = row('101', 'Spring ring [a+b] .*')
  const b = row('102', 'Spring ringlet')
  const data = [b, row('103', '𐐀ring ringα'), row('104', 'Spring ring2 ringlet2'), a]
  check(data, 'ring', 1, [b, a])
  check(data, '"ring"', 1, [a])
  check(data, '[a+b] .*', 1, [a])
  check(data, '[', 1, [a])
  check(data, '(.+)+$', 1, [])
})

test('AND is unordered; quoted text is contiguous, ordered and bounded', () => {
  const a = row('101', 'Prime gaps via the Erdős–Rényi model')
  const b = row('102', 'Erdos-Renyi model for gaps between prime pairs')
  const c = row('103', 'Prime gaps')
  const d = row('104', 'Prime gapstone model')
  const data = [a, b, c, d]
  check(data, 'gaps\tmodel prime', 2, [a, b, d])
  check(data, '"gaps" model prime', 2, [a, b])
  check(data, '"prime gaps" erdos-renyi', 2, [a])
  check(data, '＂ＰＲＩＭＥ　ＧＡＰＳ＂', 2, [a, c])
  check(data, '“prime gaps” "erdos-renyi model"', 2, [a])
  check(data, '"gaps prime"', 2, [])
  check(data, 'model "prime gaps', 2, [a])
  check(data, '   ""  ', 2, data)
})

test('only unquoted group syntax selects manuscripts, not years or short numbers', () => {
  const a = row('032', 'Counting', '2024-03-01')
  const b = row('032', 'Counting', '2024-03-01')
  const c = row('007', 'Reference 032 for 32 cases', '2023-02-01')
  const data = Object.freeze([a, c, row('024', '12024 and 20240'), b])
  for (const mode of [0, 1, 2, 3, '3']) {
    check(data, '#32', mode, [a, b])
    check(data, '０３２', mode, [a, b])
    check(data, '＃０３２ counting', mode, [a, b])
    check(data, '#7', mode, [c])
    check(data, '32', mode, [c])
    check(data, '"032"', mode, [a, c, b])
    check(data, '2024', mode, [a, b])
    check(data, '#2024', mode, [])
    check(data, '#32 007', mode, [])
  }
})

test('month uses the raw ID, with an optional copied label and exact version', () => {
  const a = row('0000.12345v2', 'Series')
  const b = row('0000.12345V20', 'Curves')
  const c = row('0000.12345', 'Series')
  const ref = row('0000.12346v1', 'See 0000.12345v2 and #32 or 032')
  const data = [a, ref, b, c, row('0000.123450v2', 'Series')]
  check(data, '0000.12345', 'month', [a, b, c])
  check(data, 'hexagon: 0000.12345 series', 'month', [a, c])
  check(data, 'ＨＥＸＡＧＯＮ：００００．１２３４５Ｖ２', 'month', [a])
  check(data, '0000.12345v20', 'month', [b])
  check(data, 'hexagon:0000.12345v1', 'month', [])
  check(data, '"0000.12345v2"', 'month', [a, ref])
  check(data, '032 #32', 'month', [ref])
})

test('copied spaced month IDs match mixed-width raw IDs without truncating versions', () => {
  const a = row('２６１２．１２３４５Ｖ２', 'Ｐｙｔｈａｇｏｒｅａｎ sets')
  const b = row('2612.12345v2', 'Notes')
  const c = row('２６１２.123４５v２０', 'Other notes')
  const ref = row('2612.12346v2', 'See hexagon: 2612.12345v2')
  const data = [a, ref, c, b, row('2612.12345v2x', 'Malformed suffix')]
  check(data, 'hexagon: 2612.12345v2', 'month', [a, b])
  check(data, 'ＨＥＸＡＧＯＮ：　２６１２．１２３４５ｖ２ Ｐｙｔｈ', 'month', [a])
  check(data, 'hexagon: 2612.12345', 'month', [a, c, b])
  check(data, '2612.12345v20', 'month', [c])
  check(data, '2612.1234', 'month', [])
})

test('fullwidth groups, years and version words retain numeric boundaries', () => {
  const a = row('０３２', 'Series Ｖ２', '２０２４')
  const b = row('０３３', 'Series Ｖ２０', '２０２４０')
  check([a, b], '#32', 0, [a])
  check([a, b], '2024', 1, [a])
  check([a, b], 'v2', 2, [a])
  const annual = row('１２．２９', 'Series')
  check([annual, row('12.290', 'Other')], '12.29', 'annual', [annual])
})

test('annual IDs are exact only in annual mode; quotes force text search', () => {
  const a = row('12.29', 'Graphs')
  const b = row('12.30', 'Graphs in 12.29, part 032')
  const data = [b, a, row('12.31', '12.290')]
  check(data, '12.29', 'annual', [a])
  check(data, 'hexagon:12.29 graphs', 'annual', [a])
  check(data, '"12.29"', 'annual', [b, a])
  check(data, '032', 'annual', [b])
  const manuscript = row('032', 'Graphs in 12.29')
  check([manuscript], '12.29', 0, [manuscript])
})

test('a large pre-folded catalog retains separate equal entries in input order', () => {
  const data = Object.freeze(Array.from({ length: 10001 }, (_, i) =>
    row('032', i % 5000 === 0 ? 'Écart–type' : 'Other notes')))
  const expected = [data[0], data[5000], data[10000]]
  check(data, 'ecart-type #32', 0, expected)
  check(data, 'ecar #32', 0, expected)
})
