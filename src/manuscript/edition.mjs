import {scripts, voiceFor} from '../../narration/script.mjs'

export function manuscript(scenes, english, full) {
  const pages = scripts[english ? 'en' : 'zh']
  let shared
  return scenes.map(scene => {
    const {id, label, display, question, note, links, duration, extra} = scene
    if (!extra) shared = id
    const page = pages[id]
    if (!page) throw Error('Missing manuscript scene ' + id)
    const closing = id === 'last-line' || id === 'year-2027'
    const title = closing ? (id === 'last-line' ? '1967' : '2027') : page.readingTitle ?? scene.title
    const body = (full ? page.readingText : page.shortReadingText ?? page.readingText) ?? scene.body
    const lines = body.split(/[\n／]/).filter(Boolean)
    // The two closing captions also end the expanded prose in both cuts.
    if (id === 'censorship') lines.push(...page.caption.split('\n').slice(-2))
    if (question && !body.includes(question) && !title.includes(question)) {
      if (closing) lines.unshift(question)
      else lines.push(question)
    }
    if (id === 'last-line') lines.push(scene.title)
    const voice = voiceFor(page, full)
    return {
      id, shared, duration, links, note, title, lines, voice, credit: full ? page.credit : null,
      label: closing ? '' : label,
      heading: closing || display === title ? '' : display
    }
  })
}
