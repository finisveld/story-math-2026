import test from 'node:test'
import assert from 'node:assert/strict'
import {spoken} from '../narration/script.mjs'
import {pentagon} from '../src/film/pentagon.mjs'

const paragraphs = spoken('zh','full').trim().split(/\r?\n\r?\n/u)
const script = spoken('en','full')
const english = script.trim().split(/\r?\n\r?\n/u)

test('the Mandarin feature retains the full prologue and ends before the letters', () => {
  assert.equal(paragraphs.length,158)
  assert.match(paragraphs[0],/二〇二〇年/)
  assert.match(paragraphs[17],/五百九十三个球.*再也塞不进一个/)
  assert.match(paragraphs[25],/一月四日/)
  assert.match(paragraphs[150],/什图卡/)
  assert.match(paragraphs[33],/保罗·纳尔逊负责评第二题/)
  assert.match(paragraphs[34],/每扇门.*换一把/)
  assert.match(paragraphs[35],/走廊.*答卷.*二十六/)
  assert.match(paragraphs[114],/学生.*怎么会想到这一步/)
  assert.match(paragraphs[115],/黑板.*厘米.*半辈子/)
  assert.match(paragraphs.at(-3),/二月.*万能钥匙.*保罗·纳尔逊给机器改卷/)
  assert.match(paragraphs.at(-2),/十二月.*机器给他出题/)
  assert.equal(paragraphs.at(-1),'两本练习册。一本讲 BSD，一本讲朗兰兹。他正一道，一道地做。')
  assert.deepEqual(paragraphs.slice(-3),spoken('zh','short').trim().split(/\r?\n\r?\n/u).slice(-3))
})

test('the English feature introduces Nelson before the callback and keeps the reveals separate', () => {
  const takes = english
  assert.equal(takes.length,140)
  assert.match(takes[0],/In 2020.*GPT-3/)
  assert.match(takes[1],/How many did you start with\? Nobody told you to add\./)
  assert.match(takes[16],/special case.*2016/)
  assert.match(takes[25],/February.*Paul Nelson marked the second one/)
  assert.match(takes[26],/master key.*change keys at every door/)
  assert.match(takes[27],/corridor.*school paper.*Twenty-six/)
  assert.match(takes[56],/a little light reading/)
  assert.equal(takes[57],'Seven hundred and twenty-two papers.')
  assert.match(takes[96],/hand goes up.*How did you know to try that/)
  assert.match(takes[97],/blackboard.*inches apart.*half a lifetime/)
  assert.match(takes[131],/Shtuka\.$/)
  assert.match(takes.at(-3),/master key.*February.*Paul Nelson/)
  assert.equal(takes.at(-2),'In December, the machine gave him homework.')
  assert.equal(takes.at(-1),'Two workbooks. One on BSD, one on Langlands. He is working through them, one problem at a time.')
  assert.deepEqual(takes.slice(-3),spoken('en','short').trim().split(/\r?\n\r?\n/u).slice(-3))
  assert.doesNotMatch(script,/-->|^\d\d:\d\d/m)
})

test('December questions and the observer have their own bilingual recording cues', () => {
  for (const [takes, start, cues] of [
    [paragraphs,124,[/三角形/,/正方形/,/四维球面/,/号码/,/拼片/,/五十七篇/,/七种/,/爆破/,
      /未来/,/强宇宙监督猜想/,/柯西视界/,/拉伸/,/不唯一/,/弱猜想/,/光.*曲率.*无穷远/,
      /拉普拉斯妖.*我不同意/,/前不见古人.*独怆然而涕下/,/陈子昂.*一千多年.*你/,/六个天体/]],
    [english,106,[/triangle/,/rectangle/,/four-sphere/,/number/,/tile/,/Fifty-seven/,/Seven/,/blowup/,
      /future/,/Strong cosmic censorship/,/Cauchy horizon/,/tidal stretch/,/ambiguity/,/weak conjecture/,
      /light.*curvature.*infinity/,/Laplace.*I disagree/,/I look back.*I weep/,/Chen Zi.ang.*thousand years.*you/,/six bodies/]],
  ]) cues.forEach((pattern,i) => assert.match(takes[start+i],pattern))
})

function drawing(seconds) {
  const lines=[], dots=[], labels=[]
  pentagon({
    line(x,y,u,v) { lines.push([x,y,u,v]) },
    dot(x,y) { dots.push([x,y]) },
    word(k) { return k },
    text(value) { labels.push(value) },
    fade(a, paint) { if (a>0) paint() },
  },seconds)
  return {dots,lines,labels}
}

test('the pentagon take counts five sides, five diagonals and two distances', () => {
  assert.match(paragraphs[78],/五条边.*五条对角线.*十条线.*两个刻度/)
  const sides = drawing(1.8)
  assert.equal(sides.dots.length,5)
  assert.equal(sides.lines.length,5)
  assert.ok(drawing(4.3).labels.includes('10'))
  const final = drawing(6.5)
  assert.ok(final.labels.includes('2'))
  assert.equal(final.lines.length,10)
  const lengths = new Map()
  const pairs = new Set()
  const index = (x,y) => final.dots.findIndex(([u,v]) => Math.hypot(x-u,y-v)<1e-8)
  for (const [x,y,u,v] of final.lines) {
    const vertices=[index(x,y),index(u,v)].sort()
    assert.ok(vertices[0]>=0 && vertices[0]!==vertices[1])
    pairs.add(vertices.join(','))
    const length=Math.hypot(x-u,y-v).toFixed(7)
    lengths.set(length,1+(lengths.get(length)??0))
  }
  assert.equal(pairs.size,10)
  assert.deepEqual([...lengths.values()],[5,5])
  assert.deepEqual(drawing(1.8),sides)
})
