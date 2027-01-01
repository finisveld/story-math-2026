import test from 'node:test'
import assert from 'node:assert/strict'
import { createTitleRoll, roll } from './roll.mjs'

const hold = fraction => ({ id: 'title-roll', phase: 'hold', fraction })
const mid = hold(.54)
const away = { id: 'other' }

// Unequal item bottoms, shared row starts, gaps, padding and a border.
function grid(count = 722) {
  const listeners = new Set()
  const list = {
    clientTop: 3, scrollTop: 0, reads: 0, writes: 0,
    getBoundingClientRect: () => ({ top: 70 }),
    get max() { return this.scrollHeight - this.clientHeight },
    get listening() { return listeners.size },
    addEventListener(type, fn, options) {
      assert.equal(type, 'scroll')
      assert.equal(options.passive, true)
      listeners.add(fn)
    },
    removeEventListener(type, fn) {
      assert.equal(type, 'scroll')
      listeners.delete(fn)
    },
    scrollTo({ top, behavior }) {
      assert.equal(behavior, 'instant')
      this.writes++
      this.scrollTop = top
    },
    scroll(top) {
      this.scrollTop = top
      for (const fn of listeners) fn()
    },
    layout(columns, height, scale = 1) {
      this.clientWidth = 180 * columns
      this.clientHeight = height
      let y = 7, bottom = 7
      this.children.forEach((item, i) => {
        if (i && i % columns === 0) y = bottom + 5
        item.y = y
        item.height = scale * (28 + 10 * (i % 5))
        bottom = Math.max(bottom, y + item.height)
      })
      this.scrollHeight = Math.max(height, bottom + 7)
      this.scrollTop = Math.min(this.scrollTop, this.max)
    }
  }
  list.children = Array.from({ length: count }, () => ({
    getBoundingClientRect() {
      list.reads++
      const top = 73 + this.y - list.scrollTop
      return { top, bottom: top + this.height, height: this.height }
    }
  }))
  list.layout(1, 100)
  return list
}

test('hold has both stops; reverse seeks use only this frame and the live extent', () => {
  const list = { clientHeight: 100, scrollHeight: 900, scrollTop: 42 }
  roll(list, away)
  assert.equal(list.scrollTop, 42)
  for (const [time, top] of [[.14, 0], [.54, 400], [.94, 800], [1, 800], [.54, 400], [0, 0]]) {
    roll(list, hold(time))
    assert.equal(list.scrollTop, top)
  }
  list.clientHeight = 200
  roll(list, mid)
  assert.equal(list.scrollTop, 350)
  roll(list, { ...hold(0), phase: 'exit' })
  assert.equal(list.scrollTop, 700)
})

test('1 → 4 → 1 keeps the same title at 20%, despite clamp and delayed scroll events', () => {
  const list = grid()
  const reader = createTitleRoll(list)
  reader.update(mid, 'read')
  const title = list.children[551]
  list.scroll(title.y - 20)
  for (let i = 0; i < 60; i++) reader.update(mid, 'read')
  assert.equal(list.writes, 0)
  list.layout(4, 160)
  list.scroll(list.scrollTop) // native clamp before resize notification
  reader.reflow()
  assert.equal(list.scrollTop, title.y - 32)
  list.scroll(list.scrollTop) // our write must not replace 551 with 548
  list.layout(1, 120)
  reader.reflow()
  assert.equal(list.scrollTop, title.y - 24)
  assert.ok(list.reads < 30)
  reader.dispose()
  assert.equal(list.listening, 0)
})

test('prefer the first fully readable item, not a clipped row or a taller sibling', () => {
  const list = grid()
  list.layout(3, 75)
  list.scroll(list.children[9].y - 20) // #9 extends past the bottom, #10 fits
  const reader = createTitleRoll(list)
  reader.update(mid, 'read')
  list.layout(1, 150)
  reader.reflow()
  assert.equal(list.scrollTop, list.children[10].y - 40)
})

test('oversized title retains its clipped fraction when no title fits', () => {
  const list = grid()
  list.layout(1, 24)
  list.scroll(list.children[9].y + 17)
  const reader = createTitleRoll(list)
  reader.update(mid, 'read')
  list.layout(2, 96, 2)
  reader.reflow()
  assert.equal(list.scrollTop, list.children[9].y + 34)
})

test('bottom stays pinned through a non-scrolling layout; a manual return to top wins', () => {
  const list = grid(30)
  const reader = createTitleRoll(list)
  reader.update(mid, 'read')
  list.scroll(list.max - .5)
  list.layout(4, 1000)
  reader.reflow()
  list.layout(2, 120)
  reader.reflow()
  assert.equal(list.scrollTop, list.max)
  list.scroll(0)
  list.layout(1, 200)
  reader.reflow()
  assert.equal(list.scrollTop, 0)
})

test('clamp unreachable offsets at either edge', () => {
  for (const index of [1, 6]) {
    const list = grid(8)
    list.scroll(list.children[index].y - 10)
    const reader = createTitleRoll(list)
    reader.update(mid, 'read')
    list.layout(4, 100)
    reader.reflow()
    assert.equal(list.scrollTop, index === 1 ? 0 : list.max)
  }
})

test('projection never edits the manual bookmark; only a manual page return restores it', () => {
  const list = grid()
  const reader = createTitleRoll(list)
  reader.update(mid, 'read')
  const title = list.children[211]
  list.scroll(title.y - 20)
  const reads = list.reads
  for (const time of [.54, 1, .14, .54]) reader.update(hold(time), 'auto')
  assert.equal(list.listening, 0)
  list.scroll(list.scrollTop)
  reader.update(mid, 'read') // pause, not a page crossing
  assert.equal(list.scrollTop, list.max / 2)
  list.layout(3, 150)
  reader.reflow()
  assert.equal(list.scrollTop, list.max / 2)
  assert.equal(list.reads, reads)
  reader.update(away, 'read')
  reader.update(hold(0), 'auto')
  assert.equal(list.scrollTop, 0)
  reader.update(away)
  reader.update(mid, 'read')
  assert.equal(list.scrollTop, title.y - 30)
})

test('pause → explicit takeover → drag to 409 → two columns → manual return', () => {
  const list = grid()
  const reader = createTitleRoll(list)
  const here = hold(.56)
  reader.update(here, 'read')
  list.scroll(list.children[211].y - 20) // older bookmark
  reader.update(here, 'auto')
  const frame = list.scrollTop, writes = list.writes
  reader.update(here, 'read') // pause alone must not hand off
  assert.equal(list.listening, 0)
  assert.equal(list.writes, writes)
  reader.takeOver()
  assert.equal(list.listening, 1)
  assert.equal(list.scrollTop, frame)
  list.scroll(frame) // queued projection event
  const title = list.children[409]
  list.scroll(title.y - 20)
  reader.update(here, 'read')
  assert.equal(list.writes, writes)

  list.layout(2, 160)
  list.scroll(list.scrollTop) // browser clamp before reflow
  reader.reflow()
  assert.equal(list.scrollTop, title.y - 32)
  list.scroll(list.scrollTop)
  reader.takeOver() // already reading: do not re-anchor to 408
  reader.update(away)
  assert.equal(list.listening, 0)
  reader.takeOver() // late input off-page
  assert.equal(list.listening, 0)
  list.layout(1, 120)
  reader.update(here, 'read')
  assert.equal(list.scrollTop, title.y - 24)
})

test('takeover can follow the first movement; a new seek detaches and saves pending input', () => {
  const list = grid()
  const reader = createTitleRoll(list)
  reader.update(hold(.56), 'auto')
  list.scroll(list.children[409].y - 20) // native movement before host handoff
  reader.takeOver()
  list.layout(2, 150)
  reader.reflow()
  assert.equal(list.scrollTop, list.children[409].y - 30)

  list.scrollTop = list.children[300].y - 30 // scroll event not dispatched yet
  reader.update(mid, 'auto')
  assert.equal(list.listening, 0)
  assert.equal(list.scrollTop, list.max / 2)
  reader.update(hold(0), 'auto')
  assert.equal(list.scrollTop, 0)
  reader.update(away)
  list.layout(1, 100)
  reader.update(mid, 'read')
  assert.equal(list.scrollTop, list.children[300].y - 20)
})

test('reduced motion before rotation adopts the visible title without waiting for input', () => {
  const list = grid()
  list.layout(1, 464)
  const reader = createTitleRoll(list)
  reader.update(mid, 'auto')
  const frame = list.scrollTop, writes = list.writes
  const first = list.children.find(({ y, height }) =>
    y >= frame && y + height <= frame + list.clientHeight)
  const inset = (first.y - frame) / list.clientHeight

  // Preference change: stop automatic frames, hand off before any layout change.
  reader.takeOver()
  reader.update(mid, 'read')
  assert.equal(list.writes, writes)
  assert.equal(list.scrollTop, frame)
  list.layout(2, 215)
  reader.reflow()
  assert.equal(list.scrollTop, first.y - inset * list.clientHeight)
  reader.update(away, 'read')
  list.layout(1, 464)
  reader.update(mid, 'read')
  assert.equal(list.scrollTop, frame)

  // Motion allowed again: the next seek owns the viewport, not the bookmark.
  reader.update(hold(.34), 'auto')
  assert.equal(list.scrollTop, list.max / 4)
  assert.equal(list.listening, 0)
  reader.update(hold(1), 'auto')
  assert.equal(list.scrollTop, list.max)
  reader.update(away)
  reader.update(mid, 'read')
  assert.equal(list.scrollTop, frame)
})

test('without a bookmark a first screening does not leave the reader at the end', () => {
  const list = grid()
  const reader = createTitleRoll(list)
  reader.update(hold(1))
  assert.equal(list.scrollTop, list.max)
  reader.update(away)
  reader.update(mid, 'read')
  assert.equal(list.scrollTop, 0)
})

test('absent and empty lists do nothing', () => {
  const empty = grid(0)
  for (const list of [null, undefined, empty]) {
    roll(list, mid)
    const reader = createTitleRoll(list)
    reader.update(mid, 'read')
    reader.update(mid, 'auto')
    reader.takeOver()
    reader.reflow()
    reader.dispose()
  }
  assert.equal(empty.writes, 0)
  assert.equal(empty.listening, 0)
})
