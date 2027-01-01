// Milliseconds. Text turns quickly. Keep the time needed to follow a
// transformation, the early voice over the inbox, and the two detail moves.
// The edit stays identical across languages, viewports and reduced motion.
const joins={
  'answer-line':3200, cap:1100, silver:720, inbox:1850,
  mail:1200, spheres:1750, gold:1600, beyond:1180, 'year-2026':700, 'first-pages':950,
  aime:1210, exam:1100, runners:1190, 'other-desk':1640, 'test-two':1140,
  jacobian:1140, perfect:1130, honors:1020, 'more-awards':1340, critical:1190,
  lattice:1180, pressure:1180, century:1120, closed:1210, penalty:1230, collatz:1430,
  october:1240, why:1310, tensor:1540, rank:1420,
  footnote:1200, curve:1500, party:1250, 'unit-distance':4200, 'unit-distance-detail':1380,
  'unit-reveal':1450, product:1150, philadelphia:820, kinetic:1250, current:1600,
  routes:1850, papers:4200, 'papers-detail':1040, 'inbox-return':3100, riemann:2200,
  unforced:1250, cohomology:3100, shtuka:520, everything:520, unity:2000,
  letter:1900, calendar:2150, 'last-line':0, 'year-2027':0, 'last-d':360,
  'last-e':360, 'last-f':360, 'last-g':360, 'last-h':360
}
const details={'unit-distance-detail':15520,'papers-detail':8260}
export function shotLength(id,hold){
  return {hold:details[id]??hold,travel:joins[id]??560}
}
