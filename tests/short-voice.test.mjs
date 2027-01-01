import test from 'node:test'
import assert from 'node:assert/strict'
import {spoken} from '../narration/script.mjs'
import {scenes} from '../src/edition.mjs'
import {working} from '../src/lib/lesson.mjs'
import {piePose} from '../src/film/pies.mjs'
import opening from '../scripts/short-opening.cjs'

const {edit, length, sourceTime} = opening
const at = Object.fromEntries(scenes.map(({id},i) => [id,i*30000]))

test('the voice edit covers all 1,620 opening frames and keeps the reader in order', () => {
  assert.equal(length,54000)
  assert.equal(sourceTime(at,1500),1500)
  assert.equal(sourceTime(at,length)-at['year-2026'],2400)
  for (const [i,row] of edit.entries()) {
    const [start,scene,...marks] = row
    assert.ok(Object.hasOwn(at,scene))
    assert.equal(marks[0][0],0)
    assert.equal(start+marks.at(-1)[0],edit[i+1]?.[0]??length)
  }
  let previous=-1
  for (let frame=0;frame<length*30/1000;frame++) {
    const current=sourceTime(at,frame*1000/30)
    assert.ok(current>previous)
    previous=current
  }
})

test('the correct answer precedes the wrong explanation in the short recording', () => {
  const local=t=>sourceTime(at,t)-at.steps
  assert.equal(piePose('steps',local(13200)).result,0)
  assert.ok(local(14640)>working.tick)
  assert.equal(piePose('steps',local(14640)).reverse,0)
  assert.equal(piePose('steps',local(18000)).reverse,1)
  assert.ok(sourceTime(at,40000)-at.library<3520)
  assert.ok(sourceTime(at,42300)-at.library>5130)
})

for (const [lang,count,censorship] of [['zh',64,49],['en',59,45]]) {
  test(lang+' uses nine opening takes and resumes with the January proof', () => {
    const copy=spoken(lang,'short').trim()
    const paragraphs=copy.split(/\r?\n\r?\n/u)
    assert.equal(paragraphs.length,count)
    assert.match(paragraphs[3],lang==='zh'?/还剩二十六块/:/twenty-six were left/)
    assert.match(paragraphs[7],lang==='zh'?/九岁/:/nine years old/)
    assert.match(paragraphs[9],lang==='zh'?/一月四日/:/January the fourth/)
    assert.match(paragraphs[11],lang==='zh'?/二月.*保罗·纳尔逊/:/February.*Paul Nelson/)
    assert.match(paragraphs[censorship],lang==='zh'?/拉普拉斯.*一瞬/:/Laplace.*instant/)
    assert.match(paragraphs[censorship+1],lang==='zh'?/决定论.*存档/:/determinism.*same snapshot/)
    assert.match(paragraphs[censorship+2],lang==='zh'?/真空.*柯西视界.*未来/:/vacuum.*futures.*Cauchy horizon/)
    assert.match(paragraphs[censorship+3],lang==='zh'?/过去.*意识.*宇宙/:/mathematics.*mind.*universe/)
    assert.match(paragraphs[censorship+4],lang==='zh'?/^拉普拉斯妖，到底存不存在？$/:/^Does Laplace’s demon really exist\?$/)
    assert.match(paragraphs[censorship+5],lang==='zh'?/三十九篇/:/Thirty-nine papers/)
    assert.match(paragraphs.at(-3),lang==='zh'?/二月.*万能钥匙.*纳尔逊/:/master key.*February.*Nelson/)
    assert.match(paragraphs.at(-2),lang==='zh'?/十二月.*机器给他出题/:/December.*machine gave him homework/)
    assert.match(paragraphs.at(-1),lang==='zh'?/两本练习册.*BSD.*朗兰兹.*一道地做/:/Two workbooks.*BSD.*Langlands.*one problem at a time/)
    assert.doesNotMatch(copy,/-->|^\d\d:\d\d/m)
  })
}
