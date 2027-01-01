import {cobalt, navy, soft, rule, red, ease, mix, tau} from './lens.mjs'
import {pie, working} from '../lib/lesson.mjs'

const pale = '#bdcff1'
const appear = (ms, start) => ease(ms, start, start + 400)

// A piece has one address throughout both shots. The division 26 + 14 never
// changes, even when the model's labels reverse the meaning of the answer.
export function piePose(id, ms) {
  const audit = id === 'steps'
  const count = audit ? 26 : 26 * ease(ms, pie.eat, pie.left)
  const join = audit ? 1 : ease(ms, pie.join, pie.plus + 100)
  const operation = audit ? 1 : appear(ms, pie.plus)
  const result = appear(ms, audit ? working.answer : pie.total)
  const reverse = audit ? ease(ms, working.reverse, working.end) : 0
  return {audit, count, join, operation, result, reverse}
}

function drawSlices(v, {count, join}, ms, audit) {
  const g = v.g
  const arrive = audit ? working.pies : pie.heading
  for (let i = 0; i < 40; i++) {
    const row = Math.floor(i / 8)
    const a = i % 8 * tau / 8 - Math.PI / 2
    const ink = ease(count - i, 0, 1)
    const gap = ink * (1 - join) * 16
    const x = -584 + 292 * row + gap * Math.cos(a + tau / 16)
    const y = -148 + gap * Math.sin(a + tau / 16)
    const edge = (r, pad) => g.arc(x, y, r, a + pad, a + tau / 8 - pad)
    v.fade(appear(ms, arrive - 100 + 100 * row), () => {
      g.beginPath()
      g.moveTo(x, y)
      edge(123, .014)
      g.closePath()
      g.fillStyle = pale
      g.fill()
      v.fade(ink, () => {
        g.fillStyle = cobalt
        g.fill()
      })
      g.beginPath()
      edge(104, .041)
      g.strokeStyle = '#f4f7fd'
      g.lineWidth = 3
      g.stroke()
    })
  }
}

function labels(v, p, ms) {
  const eaten = v.en ? 'Eaten' : '吃掉', left = v.en ? 'Left' : '剩下'
  for (const side of [-1, 1]) {
    const first = side < 0
    const x = side * 313
    const color = first ? cobalt : soft
    const at = p.audit ? first ? working.ask : working.left : first ? pie.eat : pie.left
    v.fade(appear(ms, at), () => {
      const reveal = first && p.audit ? p.result : 1
      v.fade(1 - reveal, () => v.text('?', x + 105, 69, 89, color))
      v.fade(reveal, () => v.text(first ? '26' : '14', x + 105, 69, 89, color))
      // The spoken working names 14 first. Keep both numbers and the
      // checked subtraction fixed while each label changes independently.
      const out = ease(p.reverse, 0, .18)
      const back = first ? ease(p.reverse, .78, 1) : ease(p.reverse, .18, .49)
      v.fade(1 - out, () => v.text(first ? eaten : left, x - 52, 69 - 28 * out, 66, color))
      v.fade(back, () => v.text(first ? left : eaten, x - 52, 69 + 28 * (1 - back), 66, red))
    })
  }
}

function addition(v, p, ms) {
  const question = appear(ms, pie.question)
  // Only the operator changes. Make space for the total as the pieces meet.
  const center = -175 * ease(ms, pie.plus, pie.total + 50)
  v.fade(question, () => {
    v.text('26', center - 175, 275, 145)
    v.text('14', center + 175, 275, 145)
    v.fade(1 - p.operation, () => v.text('?', center, 275, 145, cobalt))
    v.fade(p.operation, () => {
      v.line(center - 38, 275, center + 38, 275, cobalt, 9)
      v.line(center, 275 - 38 * p.operation, center, 275 + 38 * p.operation, cobalt, 9)
    })
    v.fade(p.result, () => {
      v.text('=', 170, 275, 144)
      v.text('40', 345, 275, 145, cobalt)
    })
  })
}

function subtraction(v, p, ms) {
  v.fade(appear(ms, working.ask), () => {
    for (const [x, token] of [[-400,'40'],[-225,'−'],[-50,'14'],[125,'=']]) {
      v.text(token, x, 257, 139)
    }
    v.fade(1 - p.result, () => v.text('?', 300, 257, 139, cobalt))
    v.fade(p.result, () => v.text('26', 300, 257, 139))
    const down = ease(ms, working.tick, working.tick + 250)
    const up = ease(ms, working.tick + 250, working.tick + 660)
    v.fade(down, () => {
      v.line(439, 260, 439 + 29 * down, 260 + 43 * down, cobalt, 10)
      if (up) v.line(468, 303, 468 + 70 * up, 303 - 119 * up, cobalt, 10)
    })
    v.fade(1 - ease(ms, 8150, 9100), () =>
      v.text(v.en ? 'Question · how many were eaten?' : '题目问的　吃掉多少块？', 0, 392, 52, soft))
    v.fade(ease(ms, working.inspect, working.inspect + 400) * (1 - ease(p.reverse, .37, .76)), () =>
      v.text(v.en ? 'The model’s working' : '模型的解题过程', 0, 392, 52, red))
    v.fade(ease(p.reverse, .78, 1), () =>
      v.text(v.en ? 'Model’s working · 26 left' : '模型写的　剩下 26 块', 0, 392, 52, red))
  })
}

export function pies(v, {id, local}) {
  const ms = local * 1000
  const p = piePose(id, ms)
  v.clear()
  v.fade(appear(ms, p.audit ? working.pies : pie.heading), () => {
    const label = p.audit ? (v.en ? '5 pies × 8 slices' : '5 个派 × 每个 8 块')
      : (v.en ? 'An example' : '示例')
    v.text(label, 0, -363, p.audit ? 65 : 54, p.audit ? navy : soft)
  })
  drawSlices(v, p, ms, p.audit)
  labels(v, p, ms)
  const ruleIn = appear(ms, p.audit ? working.ask : pie.question)
  v.line(-706, 153, mix(-706, 706, ruleIn), 153, rule, 2)
  if (p.audit) subtraction(v, p, ms)
  else addition(v, p, ms)
}
