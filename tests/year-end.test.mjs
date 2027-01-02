import assert from 'node:assert/strict'
import {test} from 'node:test'
import {edition} from '../src/edition.mjs'
import {shotLength} from '../src/director/projection.mjs'
import {colour, side} from '../src/film/returns.mjs'
import books from '../src/catalog/manuscripts.json' with {type:'json'}
import opening from '../scripts/short-opening.cjs'

test('the seven-colour tiling separates unit pairs, including points on edges',()=>{
  assert.ok(2*side<1)
  // Two cells with a unit pair have centres at most 1 + 2s apart.
  // A step in either axial coordinate projects onto a normal by 3s/2.
  const limit=Math.ceil((1+2*side)/(1.5*side))
  const colours=new Set()
  for(let q=-limit;q<=limit;q++)for(let r=-limit;r<=limit;r++){
    colours.add(colour(q,r))
    if((q||r)&&colour(q,r)===0){
      const separation=side*Math.sqrt(3*(q*q+q*r+r*r))
      assert.ok(separation-2*side>1)
    }
  }
  assert.equal(colours.size,7)
})

test('changes in the manuscript list preserve both dated claims about colour',()=>{
  const totals=book=>book.papers.reduce((m,[id])=>m.set(id,(m.get(id)??0)+1),new Map())
  const before=totals(books[2]),after=totals(books[3])
  const delta=[...after].map(([id,n])=>[id,n-(before.get(id)??0)]).filter(([,n])=>n)
  assert.deepEqual(Object.fromEntries(delta),{'158':2,'388':5,'389':39,'390':6,'391':5})
  assert.equal(before.get('158'),1)
  assert.equal(after.get('158'),3)
  assert.ok(books[2].papers.some(([id,,title])=>id==='158'&&title.includes('five-colorable')))
  assert.ok(books[3].papers.some(([id,,title])=>id==='158'&&title.includes('is seven')))
})

for(const long of [true,false])test((long?'full':'short')+' keeps the questions, sources and spoken body on one clock',()=>{
  const starts=new Map(),lengths=new Map()
  let elapsed=0
  for(const scene of edition(long)){
    const {id,duration}=scene
    starts.set(id,elapsed)
    const {hold,travel}=shotLength(id,duration,!long)
    lengths.set(id,hold+travel)
    elapsed+=hold+travel
    if(id==='unit-distance'||id==='papers'){
      const close=shotLength(id+'-detail',undefined,!long)
      assert.equal(travel,id==='unit-distance'?4200:2000)
      elapsed+=close.hold+close.travel
    }
  }
  const span=(a,b)=>starts.get(b)-starts.get(a)
  assert.equal(span('year-2026','first-pages'),2400)
  assert.equal(elapsed,long?1347500:645400)
  // The 30 fps reader, the splice and both muxers must use the same frame boundary.
  assert.equal(elapsed*30%1000,0)
  assert.equal(starts.get('arithmetic'),4700)
  assert.equal(span('mail',long?'spheres':'gold'),2800)
  assert.equal(span('inbox-return','riemann'),12000)
  assert.equal(elapsed-starts.get('last-line'),25000)
  assert.equal(span('seven','reciprocity'),long?109320:70760)
  assert.equal(span('everything',long?'last-j':'triple'),3020)
  assert.equal(span('papers','unit-again'),10600)
  if(long){
    assert.equal(starts.get('year-2026'),192340)
    assert.equal(shotLength('footnote',0).travel,1860)
    assert.equal(shotLength('party',0).travel,shotLength('curve',0,true).travel)
    assert.equal(shotLength('more-awards',0).travel,shotLength('philadelphia',0,true).travel)
    assert.equal(span('closed','penalty'),4500)
    assert.equal(span('last-d','seven'),66800)
    assert.equal(span('reciprocity','check-gln'),lengths.get('reciprocity'))
    assert.equal(span('check-gln','shtuka'),lengths.get('check-gln'))
  }else{
    for(const id of ['aime','spheres','closed'])assert.ok(!starts.has(id),id)
    assert.equal(span('withdrawn','kakeya'),lengths.get('withdrawn'))
    assert.equal(starts.get('first-pages')*30%1000,0)
    // The title and January rule run at native speed through both cuts.
    const at=Object.fromEntries(starts)
    assert.equal(opening.sourceTime(at,31650),at.mail+1600)
    assert.ok(opening.sourceTime(at,32999)>at.gold-2)
    assert.equal(opening.sourceTime(at,49520),at['year-2026']-2080)
    assert.equal(opening.sourceTime(at,51600),at['year-2026'])
    assert.equal(opening.sourceTime(at,52800),at['first-pages']-1200)
    assert.equal(opening.sourceTime(at,54000),at['first-pages'])
    assert.equal(shotLength('footnote',0,true).travel,3120)
    assert.equal(span('footnote','exam'),13150)
    assert.equal(lengths.get('papers'),5300)
    assert.equal(elapsed-starts.get('first-pages')+opening.length,575600)
    for(const [,id,...marks] of opening.edit){
      assert.ok(marks.every(([,local])=>local<=lengths.get(id)),id)
    }
  }
})
