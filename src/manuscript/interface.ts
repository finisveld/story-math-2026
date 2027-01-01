import {scripts} from '../../narration/script.mjs'
const {en, zh} = scripts

export const copy = {
  en: {
    open: 'Read the manuscript', title: 'Mathematics in 2026', manuscript: 'Manuscript',
    back: 'Back to the film', toc: 'Contents', top: 'Back to top', views: 'Reading options',
    read: 'Read through', full: 'Full edition', short: 'Short edition', switch: '中文',
    scenes: 'scenes', narration: 'Narration', silent: 'No narration', source: 'Notes and sources',
    moment: 'Open this scene', link: 'Link to this scene', seconds: 's',
    intro: 'Read the text and narration scene by scene, or follow the narration on its own. The narration follows the recording script. Times refer to the scenes on screen.',
    note: 'The letters at the start and the two closing exchanges are fictional. Research claims and checks reflect the records available at the time. Follow the source links for the original wording.',
    no: 'The reply pauses at “No” before the last letters appear.',
    credits: 'Sources and credits', prologue: 'Prologue', end: 'Epilogue', onScreen: 'On screen',
    horizon: ['Group 390', 'Vacuum gravitational collapse I · PDF', 'Dafermos on the conjecture']
  },
  'zh-Hans': {
    open: '阅读稿件', title: '2026 年的数学', manuscript: '全片稿件',
    back: '返回影片', toc: '目录', top: '回到篇首', views: '阅读方式',
    read: '连读旁白', full: '完整版分场', short: '短版分场', switch: 'English',
    scenes: '场', narration: '旁白', silent: '此处无旁白', source: '注释与出处',
    moment: '回看这一场', link: '本场链接', seconds: '秒',
    intro: '逐场读正文和旁白，也可以连着读完旁白。旁白与录音稿一致，时长为画面停留时间。',
    note: '开篇的两封来信和片尾的两段问答为虚构。论文主张与核验进度按当时的记录叙述，原文可从各场出处查阅。',
    no: '打到「No」时停顿，再补完最后几个字。',
    credits: '资料出处与致谢', prologue: '序幕', end: '尾声', onScreen: '画面文字',
    horizon: ['第 390 组', '《真空引力坍缩 I》原文 · PDF', 'Dafermos 讲强宇宙监督猜想']
  }
}

export const chapters: Record<string, [string, string]> = {
  'answer-line': ['1946 + 80 =', '1946 + 80 ='],
  'year-2026': ['January · Page 46', '一月 · 第 46 页'],
  exam: ['February · Sealed answers', '二月 · 封好的答案'],
  'unit-distance': ['May · The fifth line', '五月 · 第五条线'],
  philadelphia: ['July · Philadelphia', '七月 · 费城'],
  current: ['September · Starting at rest', '九月 · 从静止出发'],
  papers: ['October · 722 papers', '十月 · 722 篇'],
  kakeya: [en.kakeya.title, zh.kakeya.title],
  unforced: ['November · Letting go', '十一月 · 松手'],
  december: ['December · A sheet of paper', '十二月 · 从一张纸开始'],
  avalanche: ['December · Tomorrow’s class', '十二月 · 明天上课'],
  cohomology: ['Synthetic arithmetic cohomology', '合成算术上同调'],
  seven: ['Year end · Six colours?', '年末 · 六色够吗'],
  censorship: ['Strong cosmic censorship', '强宇宙监督猜想'],
  'tensor-curve': ['From one line to two notebooks', '从一条线到两本笔记'],
  triple: ['A form and two workbooks', '提交表与练习册'],
  letter: ['Epilogue · 1967 → 2027', '尾声 · 1967 → 2027']
}
