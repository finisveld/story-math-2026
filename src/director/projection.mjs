// Milliseconds. Text turns quickly. Keep the time needed to follow a
// transformation, the early voice over the inbox, and the two detail moves.
// The edit stays identical across languages, viewports and reduced motion.
const joins={
  'answer-line':3200, cap:1100, silver:720, inbox:1850,
  mail:1200, spheres:1750, gold:1600, beyond:1180, 'year-2026':700, 'first-pages':650,
  aime:1210, exam:1100, runners:920, 'other-desk':1140, 'test-two':840,
  jacobian:890, perfect:950, honors:1020, 'more-awards':970, critical:1190,
  lattice:900, pressure:1180, century:860, closed:640, penalty:930, collatz:1140,
  october:1240, why:1050, tensor:1540, rank:1420,
  footnote:820, curve:1160, party:1250, 'unit-distance':2600, 'unit-distance-detail':1380,
  'unit-reveal':1450, product:840, philadelphia:820, kinetic:1250, current:1600,
  routes:1160, papers:4200, 'papers-detail':1040, 'inbox-return':1800, riemann:2200,
  unforced:1130, cohomology:3100, shtuka:520, everything:520, unity:2000,
  letter:1650, calendar:1720, 'last-line':0, 'year-2027':0, 'last-d':360,
  'last-e':360, 'last-f':360, 'last-g':360, 'last-h':360
}
const details={'unit-distance-detail':15520,'papers-detail':8260}
// The short route seals the February problems straight after page 46.
// In the feature, the same page turns into a library shelf instead.
const shortJoins={
  beyond:2080, 'year-2026':1200, 'first-pages':1350, footnote:3120,
  curve:2060, philadelphia:1520, papers:2000, 'papers-detail':760
}
export function shotLength(id,hold,short=false){
  const travel=(short?shortJoins[id]:undefined)??joins[id]??560
  return {hold:short&&id==='papers-detail'?4540:details[id]??hold,travel}
}
