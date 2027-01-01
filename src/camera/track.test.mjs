import {test} from 'node:test'
import assert from 'node:assert/strict'
import {track,passage,reelFor} from './track.mjs'
import {departure} from './coast.mjs'

// Original reel fixtures, before the question-led cut added interludes.
const sections=`answer-line arithmetic words cap silver aime inbox mail spheres gold library year-2026
first-pages footnote +shelves +coefficients exam +fel +runners curve +party unit-distance
unit-reveal +other-desk product +test-two +jacobian +perfect philadelphia +honors +more-awards
kinetic +volume +critical +lattice +pressure current +century +routes papers
closed +penalty +collatz +october +shorter unforced inbox-return riemann
why +tensor +december +powers +rank avalanche cohomology shtuka unity letter +calendar last-line year-2027`.split(/\s+/)
const long=sections.map(id=>id.replace(/^\+/,''))
const short=sections.filter(id=>!id.startsWith('+'))

const rows=[
  {id:long[0],top:0,height:1256,article:800},
  {id:long[1],top:1256,height:880.25,article:800},
  ...long.slice(2,10).map((id,i)=>({id,top:2136.25+i*880,height:880,article:800}))
]
const spheres=rows.find(row=>row.id==='spheres').top
const gold=rows.find(row=>row.id==='gold').top
test('camera keeps the hold, release point and start of the next scene distinct',()=>{
  const locate=track(rows)
  assert.equal(locate(628).t,.5)
  assert.equal(locate(1256).row.id,'arithmetic')
  assert.equal(locate(1336.25).t,0)
  assert.equal(locate(1736.25).t,.5)
  assert.equal(locate(gold+880),null)
  const backwards=locate(spheres+480)
  assert.equal(backwards.row.kind,'medal')
  assert.equal(backwards.t,.5)
  locate(0)
  assert.deepEqual(locate(spheres+480),backwards)
})
test('a forward nudge can complete a key move, never a jump, reverse or continuous text',()=>{
  const locate=track(rows)
  assert.equal(departure(locate(100),0,100).to,1256)
  assert.equal(departure(locate(1500),1300,1500),null)
  const y=spheres+134
  assert.equal(departure(locate(y),spheres+84,y),null)
  assert.equal(departure(locate(y),spheres+284,y),null)
  assert.equal(departure(locate(spheres+684),spheres,spheres+684),null)
  assert.equal(departure(locate(y),spheres,y).to,gold)
  assert.equal(departure(locate(y),0,y),null)
})
test('a taller than screen page keeps ordinary scrolling and suppresses coasting',()=>{
  const locate=track(rows,600),y=spheres+124
  assert.equal(locate(y).row.kind,'margin')
  assert.equal(departure(locate(y),spheres,y),null)
})
test('both editions land on the same page and equation after optional inserts',()=>{
  for(const id of ['routes','current'])assert.equal(passage(id,'papers'),'sheet')
  for(const id of ['calendar','letter'])assert.equal(passage(id,'last-line'),'sum')
  assert.equal(passage('spheres','gold'),'medal')
  assert.equal(passage('mail','gold'),'margin')
  assert.equal(passage('gold','library'),'archive')
  assert.equal(passage('library','year-2026'),passage('last-line','year-2027'))
})

// Expected public cuts and painter ownership, independent of the track registry.
const named={
  'answer-line':'six',inbox:'phrase',shelves:'margin',spheres:'medal',gold:'archive',library:'year','year-2026':'date',
  'unit-distance':'lattice',routes:'sheet',papers:'stamp','inbox-return':'phrase',riemann:'prime',
  avalanche:'intertitle',cohomology:'curve',calendar:'sum','last-line':'year'
}
const shots=(reel,ids)=>ids.split(' ').map(id=>[id,reel])
const owners=new Map([
  ...shots('dawn','answer-line arithmetic words cap silver aime mail'),
  ...shots('discovery','first-pages footnote shelves coefficients exam fel runners curve party'),
  ...shots('proof','unit-reveal other-desk product test-two jacobian perfect philadelphia honors more-awards'),
  ...shots('fluids','kinetic volume critical lattice pressure current century'),
  ...shots('manuscripts','closed penalty collatz october shorter unforced'),
  ...shots('finale','why tensor december powers rank avalanche shtuka unity letter')
])
for(const [edition,ids,count] of [['long',long,60],['short',short,34]]){
  test(`${edition}: ${count} direct entries, source reels and named cuts stay distinct`,()=>{
    assert.equal(ids.length,count+1)
    const cuts=edition==='short'?{...named,current:'sheet',letter:'sum'}:named
    const pages=ids.map((id,i)=>({id,top:960*i,height:960,article:800}))
    const locate=track(pages,800)
    assert.equal(locate(pages[count].top).row.kind,null)
    for(let i=count-1;i>=0;i--){
      const {id,top}=pages[i],next=pages[i+1]
      const kind=cuts[id]??id,y=top+240,hit=locate(y)
      assert.equal(hit.row.id,id)
      assert.equal(hit.next.id,next.id)
      assert.equal(passage(id,next.id),kind,id)
      assert.equal(hit.row.kind,kind,id)
      assert.equal(reelFor(hit.row),kind===id||kind==='six'?owners.get(id):undefined,id)
      // The same eligible nudge must never finish an ordinary reel, even
      // for sources named curve and lattice. Named cuts keep their timings.
      const ms=kind==='intertitle'?460:['six','medal'].includes(kind)?2350:1680
      assert.deepEqual(departure(hit,top,y),kind===id||kind==='margin'||id==='last-line'?null:{from:y,to:next.top,ms:ms*(1-hit.t)},id)
    }
  })
}

test('an unknown pair or either oversized article bypasses the reel and coast',()=>{
  for(const [id,next,a,b] of [['unknown','words',800,800],['arithmetic','words',804,800],['answer-line','arithmetic',800,804]]){
    const locate=track([
      {id,top:0,height:960,article:a},
      {id:next,top:960,height:960,article:b}
    ],800)
    const hit=locate(240)
    assert.equal(hit.row.kind,'margin')
    assert.equal(hit.row.start,960-a)
    assert.equal(reelFor(hit.row),undefined)
    assert.equal(departure(hit,0,240),null)
  }
})
