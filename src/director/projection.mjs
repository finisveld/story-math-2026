// Both ways of traversing the story use the same dwell and the same join.
const holds = {
  'title-roll': 21500, 'unit-distance': 12400, 'unit-distance-detail': 13800,
  papers: 6200, 'papers-detail': 7400, 'inbox-return': 16800, riemann: 31000,
  inbox: 12800, triple: 16500, 'year-2026': 4800
}
export function shotLength(id,hold,travel){
  if(id==='last-line'||id==='year-2027')return {hold,travel:0}
  if(travel&&(id==='shtuka'||id==='everything'))return {hold,travel:520}
  return {hold:holds[id]??hold,travel}
}
