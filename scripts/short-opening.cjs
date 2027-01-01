// The voice cut samples the reader's existing animation clock at editorial marks.
// Each row starts with an output millisecond and a reader scene. The pairs that
// follow are [output offset, local reader time]. A new row is a cut.
const edit = [
  [0, 'answer-line', [0,0], [1500,1500], [3000,4700]],
  [3000, 'arithmetic', [0,0], [380,680], [1000,4550], [1940,6920], [2800,9280], [4400,10950]],
  [7400, 'words', [0,0], [450,1200], [1450,4800], [1900,6150], [2840,9000], [3110,9850], [3380,10900], [4100,11080]],
  [11500, 'steps', [0,0], [450,1200], [1320,4000], [2310,6800], [2940,8200], [4480,12100], [5080,15000], [6260,17200], [8100,19300]],
  [19600, 'cap', [0,0], [360,1150], [1050,4500], [1230,5900], [1610,7100], [1900,8000]],
  [21500, 'silver', [0,0], [450,1110], [1140,2950], [2300,4900], [4000,7500]],
  [25500, 'inbox', [0,0], [420,1050], [910,2740], [1440,4740]],
  [26940, 'mail', [0,20], [2060,2080]],
  [29000, 'gold', [0,0], [1240,2040], [2210,4170], [2760,5300], [5000,7280]],
  [34000, 'library', [0,0], [3370,3520], [4080,5170], [4330,5430], [8000,8240]],
  [42000, 'beyond', [0,2780], [2600,5820], [3500,7000]],
  [45500, 'year-2026', [0,0], [1490,4800], [2500,5500]],
]
const length = 48000
const auditAt = 14400
const questionEnd = {zh:2,en:3}
function sourceTime(at, t) {
  const [start,id,...marks] = edit.findLast(row => row[0] <= t)
  const x = t-start
  for (let i=1; i<marks.length; i++) {
    const [a,from] = marks[i-1], [b,to] = marks[i]
    if (x<=b) return at[id] + from + (to-from)*(x-a)/(b-a)
  }
  throw Error('No edit at '+t)
}

// Leave the full explanations and study notes in the reading editions.
// The opening film has room for one question or result alongside the picture.
const treatment = `
  .recording :is(#arithmetic,#steps,#cap,#silver,#gold,#library,#beyond) .answer,
  .recording:lang(zh) #words .answer .phrase-cue:nth-child(n+2),
  .recording:lang(en) #words .answer .phrase-cue:nth-child(n+3) { display:none!important }
  .recording :is(#arithmetic,#silver,#gold) .words { align-content:center }
  .recording #steps:not(.audited) .prompt .phrase-cue { display:none }
  .recording #steps:not(.audited):not(.in-focus) .prompt::before { content:attr(data-ask) }
  .recording #library h2 { text-wrap:balance }
`

module.exports={edit,sourceTime,length,treatment,auditAt,questionEnd}
