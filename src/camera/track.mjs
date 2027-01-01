// The distance between two typeset pages is our camera track, in CSS pixels.
// Nothing here consumes input or relies on a previous frame.
export const clamp=t=>Math.max(0,Math.min(1,t))
export const mix=(a,b,t)=>a+(b-a)*t
export function ease(t,a=0,b=1){
  const k=clamp((t-a)/(b-a))
  return k*k*(3-2*k)
}
// The reader needs the itinerary without importing any of the painters.
const bySource=new Map()
function reel(name,ids){
  for(const id of ids.split(' '))bySource.set(id,name)
}
reel('dawn','answer-line arithmetic words cap silver aime mail')
reel('discovery','first-pages footnote shelves coefficients exam fel runners curve party')
reel('proof','unit-reveal other-desk product test-two jacobian perfect philadelphia honors more-awards')
reel('fluids','kinetic volume critical lattice pressure current century')
reel('manuscripts','closed penalty collatz october shorter unforced')
reel('finale','why tensor december powers rank avalanche shtuka unity letter')

// Kind alone is ambiguous: curve and lattice are also legacy cut names.
// Only the opening reel keeps a named cut instead of its own source id.
export function reelFor({id,kind}){
  if(kind===id||kind==='six')return bySource.get(id)
}
// Illustrated reels measure specific receiving objects. New interludes use
// their own transitions rather than measuring unrelated text as a figure.
const originalPairs=new Map(Object.entries({
  words:['cap'],cap:['silver'],aime:['inbox'],coefficients:['exam'],exam:['fel','curve'],fel:['runners'],
  kinetic:['volume','current'],volume:['critical'],critical:['lattice'],shorter:['unforced'],
  why:['tensor','avalanche'],tensor:['december'],december:['powers'],powers:['rank'],
  rank:['avalanche'],avalanche:['cohomology'],shtuka:['unity']
}))
export function passage(from,to){
  if(from==='answer-line')return 'six'
  if(from==='shelves')return 'margin'
  if(/^last-[d-h]$/.test(from))return 'intertitle'
  if(to==='gold')return from==='spheres'?'medal':'margin'
  if(from==='gold')return 'archive'
  if(to==='mail'||to==='riemann')return 'phrase'
  if(to==='year-2026'||to==='year-2027')return 'year'
  if(from==='year-2026')return 'date'
  if(from==='unit-distance')return 'lattice'
  if(to==='papers')return 'sheet'
  if(from==='papers'&&['withdrawn','closed'].includes(to))return 'stamp'
  if(from==='cohomology')return 'curve'
  if(to==='everything'||from==='everything'||to==='cohomology')return 'intertitle'
  if(to==='why')return 'prime'
  if(to==='last-line')return 'sum'
  if(originalPairs.has(from)&&!originalPairs.get(from).includes(to))return 'margin'
  return bySource.has(from)?from:'margin'
}
export function track(sections,viewport=Infinity){
  const rows=sections.map((s,i)=>{
    const next=sections[i+1]
    // Never pin oversized articles, including when the reader increases type.
    const fits=next&&s.article<=viewport+2&&next.article<=viewport+2
    let kind=!next?null:fits?passage(s.id,next.id):'margin'
    if(fits&&(s.plate||next.plate)&&kind==='margin'){
      kind='blueprint'
    }
    const start=kind==='six'||(fits&&s.id==='last-line')?s.top:Math.max(s.top,s.top+s.height-s.article)
    return {...s,start,end:next?.top,kind}
  })
  return y=>{
    if(!Number.isFinite(y)||!rows.length||y<rows[0].top)return null
    let low=0,high=rows.length
    while(low+1<high){
      const mid=(low+high)>>1
      if(rows[mid].top<=y)low=mid
      else high=mid
    }
    const row=rows[low]
    if(y>=row.top+row.height)return null
    const t=row.kind?clamp((y-row.start)/(row.end-row.start||1)):0
    return {row,next:rows[low+1],t}
  }
}
