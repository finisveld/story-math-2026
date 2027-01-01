import test from 'node:test'
import assert from 'node:assert/strict'
import {spoken} from '../narration/script.mjs'
import {edition} from '../src/edition.mjs'
import {manuscript} from '../src/manuscript/edition.mjs'
import {chapters} from '../src/manuscript/interface.ts'
import en from '../narration/en.json' with {type:'json'}
import zh from '../narration/zh-Hans.json' with {type:'json'}

test('manuscript prose belongs to a real scene in both languages', () => {
  const ids = edition(true).map(scene => scene.id)
  assert.deepEqual(Object.keys(en), ids)
  assert.deepEqual(Object.keys(zh), ids)
  for (const id of Object.keys(en)) {
    assert.ok(ids.includes(id), id)
    for (const row of [en[id], zh[id]]) {
      assert.ok(row.title, id)
      assert.ok(Array.isArray(row.voice), id)
      assert.doesNotMatch(Object.values(row).join(' '), /补页|令人不安|编辑校注|¶/u)
    }
  }
  const shared = edition(false).map(scene => scene.id)
  assert.deepEqual(shared.filter(id => id in chapters), Object.keys(chapters))
})

for (const full of [true, false]) {
  test((full ? 'full' : 'short') + ' manuscript keeps order, silences, references and the film clock', () => {
    const original = edition(full)
    const shared = new Set(edition(false).map(scene => scene.id))
    const silent = new Set(['answer-line', 'mail', 'year-2026', 'inbox-return', 'everything',
      'letter', 'last-line', 'year-2027', ...(full ? ['title-roll','calendar'] : ['cap','inbox','tensor','powers'])])
    for (const english of [true, false]) {
      const localized = original.map(scene => {
        const text = (english ? en : zh)[scene.id]
        return {...scene, label:text.label, title:text.title, display:text.display, body:text.body}
      })
      const pages = manuscript(localized, english, full)
      assert.equal(pages.flatMap(page => page.voice).join('\n\n') + '\n',
        spoken(english ? 'en' : 'zh', full ? 'full' : 'short'))
      assert.equal(pages.length, full ? 112 : 54)
      let nearest
      for (const [i, page] of pages.entries()) {
        const scene = original[i]
        if (shared.has(scene.id)) nearest = scene.id
        assert.equal(page.id, scene.id)
        assert.equal(page.shared, nearest)
        assert.equal(page.duration, scene.duration)
        assert.deepEqual(page.links, scene.links)
        assert.equal(!page.voice.length, silent.has(scene.id), page.id)
        assert.ok(page.title)
        assert.ok(page.lines.every(s => s.trim()))
      }
      assert.equal(pages.at(-2).lines[0], pages.at(-1).lines[0])
      assert.equal(pages.at(-1).lines.at(-1), 'Not yet.')
      assert.equal(pages.at(-2).lines.at(-1), '1967 + 60 =')
      const passage = pages.find(p => p.id === 'censorship')
      const july = pages.find(p => p.id === 'kinetic')
      const october = pages.find(p => p.id === 'kakeya')
      assert.match(july.title, english ? /Kakeya conjecture in 3D/ : /^三维挂谷猜想$/)
      assert.match(october.title, english ? /Kakeya conjecture in all dimensions/ : /^全维度挂谷猜想$/)
      assert.equal(chapters.kakeya[english ? 0 : 1], october.title)
      assert.match(october.voice.join(' '), english ? /Hong Wang/ : /王虹/)
      if (full) {
        const sample = pages.find(p => p.id === 'denominator')
        assert.equal(sample.duration, 6000)
        assert.match(sample.voice.join(' '), english ? /two hundred.*proposed solutions.*review/ : /两百条猜想.*候选解.*核验/)
        const gravity = pages.find(p => p.id === 'escape')
        assert.match(gravity.voice.join(' '), english ? /Newton.*six bodies/ : /牛顿引力.*六个天体/)
        const afterTitle = pages[pages.findIndex(p => p.id === 'everything') + 1]
        assert.equal(afterTitle.id, 'last-j')
        assert.match(afterTitle.voice[0], english ? /consecutive integers/ : /相邻整数/)
      }
      if (full) {
        const proof = pages.find(p => p.id === 'cap-limit')
        assert.match(proof.title, english ? /At least 512.*most/ : /至少 512.*最多/)
        assert.match(proof.lines.join(' '), /FunSearch.*512.*513/)
        assert.match(proof.voice.join(' '), english ? /machine.*twelve.*one more/ : /机器.*五百一十二.*多摆一个/)
      }
      const ending = (english ? en : zh).censorship.caption.split('\n').slice(-2)
      assert.deepEqual(passage.lines.slice(-2), ending)
      assert.match(ending[0], english ? /mathematics.*universe/ : /^生命由确定的过去渲染，通向拥有无数可能的未来。而在此时此刻，意识通过数学，窥视整个宇宙。$/)
      assert.equal(ending[1], english ? 'Does Laplace’s demon really exist?' : '拉普拉斯妖，到底存不存在？')
      assert.equal(passage.links.length, 3)
      assert.match(passage.lines.join(' '), english ? /Cauchy horizon/i : /柯西视界/)
    }
  })
}
