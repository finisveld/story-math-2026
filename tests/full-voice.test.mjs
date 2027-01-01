import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {pentagon} from '../src/film/pentagon.mjs'

const copy = readFileSync(new URL('../narration/zh-full.txt',import.meta.url),'utf8')
const paragraphs = copy.trim().split(/\r?\n\r?\n/u)

test('the Mandarin feature retains the full prologue and ends before the letters', () => {
  assert.equal(paragraphs.length,151)
  assert.match(paragraphs[0],/二〇二〇年/)
  assert.match(paragraphs[17],/五百九十三个球.*再也塞不进一个/)
  assert.match(paragraphs[25],/一月四日/)
  assert.match(paragraphs[144],/什图卡/)
  assert.match(paragraphs[33],/保罗·纳尔逊负责评第二题/)
  assert.match(paragraphs.at(-2),/二月.*万能钥匙.*保罗·纳尔逊给机器改卷/)
  assert.match(paragraphs.at(-1),/十二月.*机器给他出题/)
  const short=readFileSync(new URL('../narration/zh-short.txt',import.meta.url),'utf8')
  assert.deepEqual(paragraphs.slice(-2),short.trim().split(/\r?\n\r?\n/u).slice(-2))
})

test('the English feature introduces Nelson before the callback and keeps the reveals separate', () => {
  const script = readFileSync(new URL('../narration/en-full.txt',import.meta.url),'utf8')
  const takes = script.trim().split(/\r?\n\r?\n/u)
  assert.equal(takes.length,133)
  assert.match(takes[0],/In 2020.*GPT-3/)
  assert.match(takes[1],/How many did you start with\? Nobody told you to add\./)
  assert.match(takes[16],/special case.*2016/)
  assert.match(takes[25],/February.*Paul Nelson marked the second one/)
  assert.match(takes[26],/master key/)
  assert.match(takes[55],/a little light reading/)
  assert.equal(takes[56],'Seven hundred and twenty-two papers.')
  assert.match(takes[125],/Shtuka\.$/)
  assert.match(takes.at(-2),/master key.*February.*Paul Nelson/)
  assert.equal(takes.at(-1),'In December, the machine gave him homework.')
  assert.doesNotMatch(script,/-->|^\d\d:\d\d/m)
})

test('December questions and the observer have their own bilingual recording cues', () => {
  const english=readFileSync(new URL('../narration/en-full.txt',import.meta.url),'utf8').trim().split(/\r?\n\r?\n/u)
  for (const [takes, start, cues] of [
    [paragraphs,122,[/三角形/,/正方形/,/四维球面/,/号码/,/拼片/,/五十七篇/,/七种/,/爆破/,
      /未来/,/强宇宙监督猜想/,/柯西视界/,/拉伸/,/不唯一/,/弱猜想/,/六个天体/]],
    [english,104,[/triangle/,/rectangle/,/four-sphere/,/number/,/tile/,/Fifty-seven/,/Seven/,/blowup/,
      /future/,/Strong cosmic censorship/,/Cauchy horizon/,/tidal stretch/,/ambiguity/,/weak conjecture/,/six bodies/]],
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
  assert.match(paragraphs[77],/五条边.*五条对角线.*十条线.*两个刻度/)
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
