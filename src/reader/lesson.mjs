import {lessonText, pie, deskTurn, grading} from '../lib/lesson.mjs'
import {ease} from '../camera/track.mjs'
import {keepTerms} from './typesetting.mjs'

function workbooks(section, en) {
  const words = section.querySelector('.words')
  const recall = document.createElement('div')
  recall.className = 'desk-recall'
  recall.setAttribute('aria-hidden', 'true')
  const lines = en ? grading.en : grading.zh
  for (const [i, tag] of ['small', 'h2', 'p'].entries()) {
    const line = document.createElement(tag)
    line.textContent = lines[i]
    if (tag === 'small') line.prepend(words.querySelector('small .rule').cloneNode())
    if (tag === 'p' && !en) keepTerms(line, /万能钥匙|每扇门/gu)
    recall.append(line)
  }
  if (!en) keepTerms(words.querySelector('.plain .answer'), /两本练习册|朗兰兹|根据/gu)
  words.append(recall)
  const {leave, switchSide, settle} = deskTurn
  return {tail: settle, paint(ms) {
    const first = ms < switchSide
    section.classList.toggle('grading', first)
    const ink = first ? 1 - ease(ms, leave, switchSide) : ease(ms, switchSide, settle)
    if (ink === 1) section.style.removeProperty('--desk-ink')
    else section.style.setProperty('--desk-ink', ink)
  }}
}

// Place the final lines once. Each phrase has its own clock, independent of
// the line breaks, and remains readable in print and with reduced motion.
export function lesson(section, en, focusEnd) {
  if (section.id === 'unity') return workbooks(section, en)
  const heading = section.querySelector('.words .prompt')
  const copy = section.querySelector('.words .answer')
  const text = lessonText(section.id, heading?.textContent, copy?.textContent, en)
  if (!text) return
  const entries = []
  function place(el, parts) {
    const group = document.createDocumentFragment()
    for (const {value, at} of parts) {
      const span = document.createElement('span')
      span.className = 'phrase-cue'
      if (section.id === 'words' && !en && at === pie.plus) span.classList.add('operation')
      if (section.id === 'words' && at === pie.study) span.classList.add('study')
      const mark = value.match(/\d+%/)
      if (section.id === 'words' && mark) {
        const result = document.createElement('strong')
        result.textContent = mark[0]
        span.classList.add('study-score')
        span.append(value.slice(0, mark.index), result, value.slice(mark.index + mark[0].length))
      } else if (section.id === 'gold' && value.includes('35 / 42')) {
        const result = document.createElement('span')
        result.className = 'result'
        result.textContent = '35 / 42'
        const [before, after] = value.split(result.textContent)
        span.append(before, result, after)
      } else {
        span.textContent = value
        if (!en && el === copy) {
          keepTerms(span, /两位数加法题|四位数|四个半小时|刚才题里写着「＋」，|这回得自己想该怎么算。|读反|「客人吃了 14 块」|\d+ (?:个派|块|份|道)|[0-9.]+%/gu)
          keepTerms(span)
        }
      }
      group.append(span)
      // The close-up hides this line until the cut. Let it land already
      // inked, without a blank frame between the year and the question.
      const start = el === heading && at === focusEnd ? 0 : at
      entries.push({span, at: start})
      if (import.meta.env?.DEV) span.dataset.inkAt = start
    }
    el.replaceChildren(group)
  }
  place(heading, text.headline)
  place(copy, text.body)
  section.setAttribute('data-lesson', '')
  const underline = section.id === 'cap-limit'
  function paint(ms) {
    for (const entry of entries) {
      const opacity = entry.at === 0 ? 1 : ease(ms, entry.at, entry.at + 400)
      if (entry.opacity === opacity) continue
      entry.span.style.setProperty('--ink-in', opacity)
      entry.opacity = opacity
    }
    if (underline) heading.style.setProperty('--stroke', ease(ms, 1300, 3300))
  }
  return {paint, tail: Math.max(underline ? 3300 : 0, entries.at(-1).at + 400)}
}
