// Scene-local milliseconds. The reader and the camera use these same marks
// for a scroll, a normal performance and a recording, including reverse seeks.
export const addition = {
  two: 680, start: 1100, all: 4550, four: 6920, compare: 7830, last: 9280, sum: 11000,
}
export const pie = {
  heading: 1200, eat: 2600, left: 4800, question: 6150,
  join: 9000, plus: 9850, total: 10480, study: 11100, children: 12400, machine: 13280,
}
export const working = {
  pies: 1200, left: 2440, ask: 3740, answer: 6900, tick: 7420,
  doubt: 9840, inspect: 11900, reverse: 15000, written: 15500, end: 17200,
}
export const grid = {
  first: 2750, second: 3520, third: 4300, strike: 5920, retry: 11350, finish: 15300,
}
export const silver = {team: 1100, marks: 2930, days: 4910, title: 7510}
export const gold = {sittings: 2040, solutions: 4170, marks: 5270, title: 7300}

// Recall the other side of the same desk before turning to the workbooks.
export const deskTurn = {leave: 5420, switchSide: 5840, settle: 6540}
export const grading = {
  en: ['February · First Proof', 'Paul Nelson was the grader.',
    'Remember the analogy for problem two? He asked for a master key. The machine gave him a different key for every door.'],
  zh: ['2 月 · First Proof', '纳尔逊给机器改卷。',
    '拿第二题打个比方。他要一把万能钥匙，机器却给每扇门各配了一把。'],
}

// The first array covers the headline, the second the sentences in the body.
// Language-specific phrasing can share a visual cue without changing the copy.
const prompts = {
  arithmetic: [addition.sum],
  words: [pie.heading, pie.left],
  steps: [working.pies, working.pies],
  cap: [5300],
  'cap-limit': [0],
  silver: [silver.title],
  gold: [gold.title],
}
const sentences = {
  arithmetic: [
    [addition.two, addition.four, addition.last],
    [addition.two, addition.all, addition.four, addition.last],
  ],
  words: [
    [pie.left, pie.question, pie.plus, pie.plus, pie.study, pie.children, pie.machine],
    [pie.question, pie.plus, pie.study, pie.children, pie.machine],
  ],
  steps: [
    [working.pies, working.left, working.ask, working.answer, working.doubt, working.inspect, working.written],
    [working.pies, working.left, working.answer, working.doubt, working.inspect, working.written],
  ],
  cap: [
    [5300, 9430, 11650, 14100],
    [5300, 9430, 11650],
  ],
  'cap-limit': [[0, 600, 1450], [0, 600, 1450]],
  silver: [
    [silver.team, 1960, silver.marks, silver.days],
    [silver.team, 1960, silver.marks, silver.days],
  ],
  gold: [
    [320, 1160, gold.sittings, gold.solutions, gold.marks],
    [320, 1160, gold.solutions, gold.marks],
  ],
}

export function lessonText(id, title, body, en) {
  if (!Object.hasOwn(sentences, id)) return
  const heading = id === 'words' && !en ? title.split(/(?<=，)/u)
    : id === 'steps' ? title.split(/(?<=[.。])/u) : [title]
  // Preserve every character, including line breaks and the space between
  // English sentences. Neither a wrap nor a decimal point starts a new cue.
  const parts = body.split(en ? /(?<=[.?!])(?=\s)/u : /(?<=[。！？])/u)
  if (!en && id === 'words') {
    const last = parts.pop()
    parts.push(...last.split(/(?<=，)/u))
  }
  if (!en && id === 'gold') {
    const last = parts.pop()
    parts.push(...last.split(/(?=35 \/ 42)/u))
  }
  // The short reader stops on the first line of three, as the narrated cut does.
  const times = id === 'cap' && parts.length === 1 ? [5300] : sentences[id][en ? 0 : 1]
  if (parts.length !== times.length || heading.length !== (id === 'words' && en ? 1 : prompts[id].length)) {
    throw new Error('Review the sentence cues for ' + id)
  }
  const map = (text, marks) => text.map((value, i) => ({value, at: marks[i]}))
  return {headline: map(heading, prompts[id]), body: map(parts, times)}
}
