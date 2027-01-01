// One long list of titles, with the column count set by the viewport.
const isTitle = cursor => cursor?.id === 'title-roll'
const extent = list => Math.max(0, list.scrollHeight - list.clientHeight)
const innerTop = list => list.getBoundingClientRect().top + list.clientTop

function progress({ phase, fraction }) {
  if (phase !== 'hold' || fraction >= .94) return 1
  return fraction > .14 ? (fraction - .14) / .80 : 0
}

function jump(list, top) {
  if (list.scrollTo) list.scrollTo({ top, behavior: 'instant' })
  else list.scrollTop = top
}

function project(list, position) {
  if (!list?.clientHeight || list.children?.length === 0) return
  jump(list, position * extent(list))
}

// Stateless, including for out-of-order offline frames.
export function roll(list, cursor) {
  if (list && isTitle(cursor)) project(list, progress(cursor))
}

function capture(list, height, max) {
  if (list.scrollTop <= 0) return { edge: 0 }
  if (max - list.scrollTop <= 1) return { edge: 1 } // fractional scrollTop

  const y = innerTop(list)
  const items = list.children
  const rect = i => items[i].getBoundingClientRect()
  // Row starts are ordered; individual bottoms need not be. Include the
  // preceding row in case no title fits entirely in the viewport.
  let lo = 0, hi = items.length
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2)
    if (rect(mid).top < y) lo = mid + 1
    else hi = mid
  }
  if (lo) {
    const previous = rect(lo - 1).top
    while (lo && rect(lo - 1).top === previous) lo--
  }
  let partial
  for (let i = lo; i < items.length; i++) {
    const box = rect(i)
    const dy = box.top - y
    if (dy >= height) break
    if (box.bottom <= y) continue
    // Keep the top at the same viewport fraction, or the same fraction
    // clipped off an oversized title if there is no fully readable one.
    const mark = { index: i, offset: dy / (dy < 0 ? box.height : height) }
    if (dy >= 0 && box.bottom <= y + height) return mark
    partial ??= mark
  }
  return partial
}

function restore(list, mark, height, max) {
  if (mark.edge != null) return jump(list, mark.edge * max)
  const box = list.children[mark.index]?.getBoundingClientRect()
  if (!box) return
  const offset = mark.offset * (mark.offset < 0 ? box.height : height)
  const target = list.scrollTop + box.top - innerTop(list) - offset
  jump(list, Math.max(0, Math.min(max, target)))
}

// One controller per stable list. Feed update(cursor, 'read' | 'auto') on
// page changes too; use 'auto' for seeks. Call reflow after layout changes.
export function createTitleRoll(list) {
  let state = 'away', position, mark
  let width, height, max, seen
  const stops=list?.querySelectorAll?.('li:has(em)')
  function selection(cursor){
    if(!stops?.length||!document.documentElement.classList.contains('screening'))return progress(cursor)
    const t=cursor.phase==='hold'?cursor.fraction:1
    const card=stops[0]
    const distance=extent(list)
    if(!distance)return 0
    const at=card.getBoundingClientRect().top-innerTop(list)+list.scrollTop
    const end=Math.max(0,at-list.clientHeight*.17)/distance
    const u=Math.min(1,Math.max(0,(t-.27)/.36))
    for(const item of stops)item.classList.toggle('focus-paper',t>.64)
    return Math.min(1,end)*u*u*(3-2*u)
  }

  function remember() {
    if (state !== 'read' || list.scrollTop === seen) return
    // A resize can clamp scrollTop and dispatch scroll before reflow.
    if (list.clientWidth !== width || list.clientHeight !== height || extent(list) !== max) return
    seen = list.scrollTop
    if (height && max) mark = capture(list, height, max) ?? mark
  }

  // No target means adopt the current viewport without writing scrollTop.
  function readFrom(target) {
    width = list.clientWidth
    height = list.clientHeight
    max = extent(list)
    if (height && max) {
      if (target) restore(list, target, height, max)
      else mark = capture(list, height, max) ?? mark
    }
    seen = list.scrollTop // ignore queued projection/restore events, even after rounding
    if (state !== 'read') {
      state = 'read'
      list.addEventListener('scroll', remember, { passive: true })
    }
  }

  function reflow() {
    if (state === 'auto') project(list, position)
    else if (state === 'read') readFrom(mark)
  }

  // Explicit user intent after stopping playback, NOT pause or a raw scroll event.
  function takeOver() {
    if (state === 'auto' && list.children.length) readFrom()
  }

  function leave() {
    if (state === 'read') {
      remember()
      list.removeEventListener('scroll', remember)
    }
    if(stops)for(const item of stops)item.classList.remove('focus-paper')
    state = 'away'
  }

  function update(cursor, mode = 'auto') {
    if (!isTitle(cursor) || !list?.children?.length) return leave()
    if (mode === 'read') {
      if (state === 'away') readFrom(mark) // pausing on this page isn't a return
    } else {
      leave()
      state = 'auto'
      mark ??= { edge: 0 } // never seed a first reading from a projected frame
      position = selection(cursor)
      project(list, position)
    }
  }

  return { update, takeOver, reflow, dispose: leave }
}
