import test from 'node:test'
import assert from 'node:assert/strict'
import {spoken} from '../narration/script.mjs'
import {scenes} from '../src/edition.mjs'
import {working} from '../src/lib/lesson.mjs'
import {piePose} from '../src/film/pies.mjs'
import opening from '../scripts/short-opening.cjs'

const {edit, length, sourceTime} = opening
const at = Object.fromEntries(scenes.map(({id},i) => [id,i*30000]))

test('the voice edit covers all 1,440 opening frames and keeps the reader in order', () => {
  assert.equal(length,48000)
  assert.equal(sourceTime(at,1500),1500)
  assert.equal(sourceTime(at,length)-at['year-2026'],5500)
  for (const [i,row] of edit.entries()) {
    const [start,scene,...marks] = row
    assert.ok(Object.hasOwn(at,scene))
    assert.equal(marks[0][0],0)
    assert.equal(start+marks.at(-1)[0],edit[i+1]?.[0]??length)
  }
  let previous=-1
  for (let frame=0;frame<1440;frame++) {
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
  assert.ok(sourceTime(at,36000)-at.library<3520)
  assert.ok(sourceTime(at,38300)-at.library>5130)
})

for (const [lang,count,censorship] of [['zh',63,48],['en',58,44]]) {
  test(lang+' uses nine opening takes and resumes with the January proof', () => {
    const copy=spoken(lang,'short').trim()
    const paragraphs=copy.split(/\r?\n\r?\n/u)
    assert.equal(paragraphs.length,count)
    assert.match(paragraphs[3],lang==='zh'?/还剩二十六块/:/twenty-six were left/)
    assert.match(paragraphs[7],lang==='zh'?/九岁/:/nine years old/)
    assert.match(paragraphs[9],lang==='zh'?/一月四日/:/January the fourth/)
    assert.match(paragraphs[11],lang==='zh'?/二月.*保罗·纳尔逊/:/February.*Paul Nelson/)
    assert.match(paragraphs[censorship],lang==='zh'?/未来/:/future/)
    assert.match(paragraphs[censorship+1],lang==='zh'?/强宇宙监督猜想/:/Strong cosmic censorship/)
    assert.match(paragraphs[censorship+2],lang==='zh'?/柯西视界.*拉伸/:/tidal forces.*Cauchy horizon/)
    assert.match(paragraphs[censorship+3],lang==='zh'?/真空解.*我不同意/:/vacuum solutions.*I disagree/)
    assert.match(paragraphs[censorship+4],lang==='zh'?/来处.*去处.*宇宙/:/past.*future.*whole universe/)
    assert.doesNotMatch(copy,lang==='zh'?/前不见古人/:/I look back/)
    assert.match(paragraphs[censorship+5],lang==='zh'?/三十九篇/:/Thirty-nine papers/)
    assert.match(paragraphs.at(-3),lang==='zh'?/二月.*万能钥匙.*纳尔逊/:/master key.*February.*Nelson/)
    assert.match(paragraphs.at(-2),lang==='zh'?/十二月.*机器给他出题/:/December.*machine gave him homework/)
    assert.match(paragraphs.at(-1),lang==='zh'?/两本练习册.*BSD.*朗兰兹.*一道地做/:/Two workbooks.*BSD.*Langlands.*one problem at a time/)
    assert.doesNotMatch(copy,/-->|^\d\d:\d\d/m)
  })
}
