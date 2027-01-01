import {test} from 'node:test'
import assert from 'node:assert/strict'
import {reading} from '../src/lib/reading.ts'
import {all, scenes} from '../src/edition.mjs'
import en from '../src/lib/scenes.en.json' with {type:'json'}
import {lessonText, pie, working, addition} from '../src/lib/lesson.mjs'
import {closeups} from '../src/lib/closeups.mjs'
import {piePose} from '../src/film/pies.mjs'

const shared = ['arithmetic', 'words', 'steps', 'cap', 'silver', 'gold']
const settle = 400
for (const cut of [all, scenes]) {
  test(cut.length + ' scenes retain the lesson text and leave room to read it', () => {
    const performed = cut.filter(s => lessonText(s.id, s.title, s.body, false))
    assert.deepEqual(performed.map(s => s.id), cut === all
      ? [...shared.slice(0, 4), 'cap-limit', ...shared.slice(4)] : shared)
    for (const s of performed) for (const english of [false, true]) {
      const {title, body} = reading(english ? {...s,...en[s.id]} : s,english,cut===all)
      const parts = lessonText(s.id, title, body, english)
      for (const [group, value] of [[parts.headline, title], [parts.body, body]]) {
        assert.equal(group.map(c => c.value).join(''), value, s.id)
        assert.ok(group.every((c, i) => c.at >= (group[i-1]?.at ?? 0)), s.id)
        assert.ok(group.at(-1).at + settle <= s.duration - 1500, s.id)
      }
      if (s.id === 'words') {
        assert.equal(s.duration, 15440)
        assert.match(parts.body.at(-2).value, /60%/)
        assert.match(parts.body.at(-1).value, /55%/)
        assert.ok(parts.body.at(-1).at + settle <= 13710, 'both comparisons precede the end of the take')
      }
      if (s.id === 'steps') {
        assert.doesNotMatch(title, /26/)
        assert.match(parts.body.find(c => c.at === working.answer).value, /26/)
        assert.match(parts.body.at(-1).value, /14/)
      }
    }
  })
}

test('the dot arrays finish with each result, before the equation returns', () => {
  const frames = closeups.arithmetic
  assert.equal(frames[1][0], addition.all)
  assert.equal(frames[3][0], addition.last)
  assert.equal(frames[4][0], addition.sum)
  assert.ok(addition.start < addition.all && addition.all < addition.compare && addition.compare < addition.last)
})

test('the forty pieces come together before the operation and the total', () => {
  const pose = ms => piePose('words', ms)
  assert.equal(pose(pie.heading).count, 0)
  assert.ok(pose(3800).count > 0 && pose(3800).count < 26)
  assert.equal(pose(pie.left).count, 26)
  assert.equal(pose(pie.question).operation, 0)
  assert.ok(pie.join - pie.question - settle >= 2000)
  assert.equal(pose(pie.plus + settle).join, 1)
  assert.equal(pose(pie.plus + settle).result, 0)
  assert.equal(pose(pie.total + settle).result, 1)
  assert.ok(pie.total + settle < pie.study)
})

test('the correct subtraction survives the reversal, in either direction', () => {
  const pose = ms => piePose('steps', ms)
  assert.equal(pose(working.ask).result, 0)
  assert.equal(pose(working.tick).result, 1)
  assert.equal(pose(working.inspect).reverse, 0)
  const back = pose(working.written)
  assert.ok(back.reverse > 0 && back.reverse < 1)
  assert.equal(pose(working.end).reverse, 1)
  for (let t=20200; t>=working.tick; t-=20) {
    const {count, result} = pose(t)
    assert.equal(count, 40-14)
    assert.equal(result, 1)
  }
  assert.deepEqual(back, pose(working.written))
})
