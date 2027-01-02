import timing from './timing.json' with {type:'json'}

// Milliseconds. Text turns quickly. Keep the time needed to follow a
// transformation, the early voice over the inbox, and the two detail moves.
// The edit stays identical across languages, viewports and reduced motion.
const joins={
  'answer-line':3200, arithmetic:2600, cap:1100, silver:1160, inbox:1850,
  mail:1200, spheres:3090, gold:1600, beyond:2080, 'year-2026':1200, 'first-pages':1350,
  aime:1210, exam:1100, runners:1540, 'other-desk':1140, 'test-two':1300,
  jacobian:1340, perfect:1340, honors:1520, 'more-awards':1520, critical:1190,
  lattice:2400, pressure:1180, century:860, closed:640, penalty:930, collatz:1140,
  october:1240, why:1050, tensor:1540, rank:1420,
  footnote:1860, curve:1640, party:2060, 'unit-distance':4200, 'unit-distance-detail':1380,
  'unit-reveal':1450, product:1400, philadelphia:1520, kinetic:1250, current:1600,
  routes:1160, papers:2000, 'papers-detail':760, 'inbox-return':1800, riemann:2200,
  unforced:1130, cohomology:3100, shtuka:520, everything:520, unity:2000,
  letter:1650, calendar:1720, 'last-line':0, 'year-2027':0, 'last-c':560, 'last-d':360,
  'last-e':360, 'last-f':360, 'last-g':360, 'last-h':360
}
const details={'unit-distance-detail':15520,'papers-detail':4540}
// The short route seals the February problems straight after page 46.
// In the feature, the same page turns into a library shelf instead.
const shortJoins={
  silver:760, footnote:3120, curve:2060, product:860
}
export function authoredLength(id,hold,short=false){
  const travel=(short?shortJoins[id]:undefined)??joins[id]??1100
  return {hold:details[id]??hold,travel}
}

// Saved timing belongs to the cut, independent of language or page geometry.
export function shotLength(id,hold,short=false){
  const patch=timing[short?'short':'full'][id]
  return patch ? {...patch} : authoredLength(id,hold,short)
}
