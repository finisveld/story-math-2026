import assert from 'node:assert/strict'
import {test} from 'node:test'
import {all,scenes} from '../src/edition.mjs'
import {inserts} from '../src/long.mjs'
import books from '../src/catalog/manuscripts.json' with {type:'json'}
import month from '../src/catalog/december.json' with {type:'json'}
import annual from '../src/catalog/annual.json' with {type:'json'}
import {namePose,nameLanding} from '../src/reader/geometry-names.mjs'

test('the two rewrites keep the date and the curve off the opening plate',()=>{
  assert.equal(namePose(1200).euclidean,1)
  assert.equal(namePose(2100).arithmetic,1)
  assert.equal(namePose(2600).geometry,1)
  assert.equal(namePose(3350).synthetic,1)
  assert.equal(namePose(4800).toward,1)
  assert.equal(namePose(4800).dock,0)
  for(let ms=0;ms<=nameLanding;ms+=10){
    const p=namePose(ms)
    if(p.euclidean>0)assert.equal(p.shift,0)
    if(p.arithmetic>0)assert.equal(p.shift,1)
    if(p.geometry>0)assert.equal(p.carry,0)
    if(p.synthetic>0)assert.equal(p.carry,1)
    if(p.read>0)assert.equal(p.dock,1)
  }
  for(const cut of [all,scenes]){
    const at=cut.findIndex(s=>s.id==='shtuka')
    assert.equal(cut[at+1].title,'万物理论？')
    assert.equal(cut[at+1].duration,2500)
    assert.equal(cut.find(s=>s.id==='cohomology').duration-nameLanding,cut===all?21500:19600)
  }
})

test('the annual index, the last week and every shared scene are accounted for',()=>{
  assert.equal(scenes.length,56)
  assert.equal(all.length,112)
  assert.equal(all.length,scenes.length+inserts.length)
  assert.equal(new Set(all.map(row=>row.id)).size,all.length)
  assert.deepEqual(all.flatMap(r=>r.annual).sort((a,b)=>a-b),Array.from({length:81},(_,i)=>i+1))
  assert.equal(all.filter(r=>/^last-[a-h]$/.test(r.id)||['triple','last-j'].includes(r.id)).flatMap(r=>r.links).length,38)
  for(const {id,title,duration,links} of all){
    assert.match(id,/^[a-z0-9]+(-[a-z0-9]+)*$/)
    assert.ok(title&&Number.isInteger(duration)&&duration>0,id)
    if(!/^(year-|answer-line|last-line|everything$)/.test(id))assert.ok(links.length,id)
    for(const [text,href] of links)assert.ok(text&&new URL(href).protocol==='https:',id)
  }
})
test('four fixed bibliographies retain the original withdrawals and same-title papers',()=>{
  assert.deepEqual(books.map(b=>b.papers.length),[722,719,764,821])
  assert.deepEqual(books.map(b=>new Set(b.papers.map(r=>r[0])).size),[372,372,382,386])
  assert.equal(new Set(books[0].papers.map(r=>r[2])).size,721)
  assert.deepEqual(books[0].papers.filter(r=>r[3]).map(r=>r[0]),['032','032','032'])
  assert.equal(month.length,12305)
  assert.equal(month[0][0],'2612.12583v1')
  assert.equal(annual.length,574)
  for(const [date,title,url] of annual){
    assert.match(date,/^2026-\d{2}-\d{2}$/)
    assert.ok(title.trim()&&new URL(url).protocol==='https:')
  }
  assert.equal(new Set(month.map(r=>r[0].split('v')[0])).size,month.length)
  assert.ok(month.some(([id,title])=>id==='2612.11841v2'&&title.includes('Pythagorean')))
})
for(const edition of [scenes,all])test(edition.length+' scenes retain both callbacks, the October examples and major December questions',()=>{
  const ids=edition.map(row=>row.id)
  const order=['answer-line','mail','gold','year-2026','unit-distance','unit-reveal','philadelphia','kinetic','current','papers','unit-again','names','withdrawn','kakeya','unforced','inbox-return','riemann','tensor','december','sphere-four','abc','powers','beal','rank','cohomology','coefficient','seven','stability','tensor-curve','reciprocity','shtuka','everything','triple','last-line','year-2027']
  const item=id=>edition[ids.indexOf(id)]
  assert.deepEqual(ids.filter(id=>order.includes(id)),order)
  assert.equal(item('mail').title,item('inbox-return').title)
  assert.equal(item('answer-line').title,item('year-2026').label)
  assert.equal(item('last-line').title,item('year-2027').label)
  assert.ok(item('names').body.includes('希尔伯特第十问题'))
  assert.equal(ids.includes('title-roll'),edition===all)
})
