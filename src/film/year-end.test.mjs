import assert from 'node:assert/strict'
import test from 'node:test'
import {edition} from '../edition.mjs'
import {edges,fourRods,offset,parts,roads,walk,yearEnd} from './year-end.mjs'

const distance=([x,y],[u,v])=>Math.hypot(x-u,y-v)

test('all four rods keep their length as the square leans either way',()=>{
  for(let frame=0;frame<=9*30;frame++){
    const pins=fourRods(frame/30)
    for(const [i,pin] of pins.entries()){
      assert.ok(Math.abs(distance(pin,pins[(i+1)%4])-422)<1e-8)
      assert.ok(Math.abs(pin[0])+30<800)
    }
  }
  assert.notEqual(fourRods(0)[2][0],fourRods(3)[2][0])
})

test('the hundred-step walk comes within two units of home without a revisit',()=>{
  assert.equal(walk.length,101)
  assert.equal(new Set(walk.map(String)).size,101)
  for(let i=1;i<walk.length;i++)assert.equal(distance(walk[i-1],walk[i]),1)
  assert.equal(distance(walk[0],walk.at(-1)),2)
})

test('every junction has all three colours and every odd cut has three edges',()=>{
  for(let vertex=0;vertex<4;vertex++){
    const colours=roads.flatMap((edge,i)=>edge.includes(vertex)?[i%3]:[])
    assert.deepEqual(colours.sort(),[0,1,2])
  }
  for(let set=1;set<16;set++){
    const inside=i=>Boolean(set&(1<<i))
    if([0,1,2,3].filter(inside).length%2){
      assert.equal(roads.filter(([a,b])=>inside(a)!==inside(b)).length,3)
    }
  }
})

test('the increasing path in the complete graph stops before reusing its start',()=>{
  assert.equal(new Set(edges.map(([a,b])=>[a,b].sort().join())).size,6)
  assert.equal(new Set(edges.map(([,,label])=>label)).size,6)
  const path=edges.slice(0,3),visited=[path[0][0]]
  for(const [i,[a,b,label]] of path.entries()){
    assert.equal(a,visited.at(-1))
    assert.ok(!visited.includes(b))
    if(i)assert.ok(label>path[i-1][2])
    visited.push(b)
  }
  assert.deepEqual(edges.at(-1),[visited.at(-1),visited[0],6])
})

test('the wallpaper tile fills each row and row shifts cannot all use the same correction',()=>{
  const units=parts.flatMap(([a,b])=>Array.from({length:b-a},(_,i)=>(a+i)%3))
  assert.deepEqual(units.sort(),[0,1,2])
  assert.equal(offset(0),0)
  for(let shift=1;shift<=100;shift++){
    const first=offset(shift)-offset(0),next=offset(shift+1)-offset(1)
    assert.ok(0<next&&next<first&&first<1)
  }
})

// Record the actual drawing instructions at the theatre's reduced-motion
// sample, including fades. A new timing must leave the full answer visible.
function plate(id,local,en){
  const marks=[]
  const v={en,
    fade(alpha,draw){if(alpha>0){marks.push(['fade',alpha]);draw()}},
    section(x,y,a,draw){marks.push(['section',x,y,a]);draw()}
  }
  for(const name of ['start','line','text','path','dot','border','box','grid']){
    v[name]=(...args)=>marks.push([name,...args])
  }
  yearEnd(v,{id,local})
  return marks
}

test('the settled illustrations survive reverse seeks and reduced motion in both languages',()=>{
  const shots=edition(true).filter(s=>/^last-[a-h]$/.test(s.id))
  assert.equal(shots.length,8)
  for(const {id,duration} of shots)for(const en of [true,false]){
    const end=duration/1000,final=plate(id,end,en)
    assert.notDeepEqual(plate(id,end*.22,en),final,id)
    assert.deepEqual(plate(id,end*.88,en),final,id)
  }
})

test('a fixed globe introduces the four-sphere, whose Ricci condition survives every bound',()=>{
  const words=t=>plate('last-f',t,true).filter(([name])=>name==='text').map(([,text])=>text)
  assert.ok(words(5).includes('π'))
  assert.ok(!words(5).includes('S⁴'))
  for(const [time,bound] of [[11,'1'],[13,'0.01'],[17,'ε']]){
    const labels=words(time)
    assert.ok(labels.includes('S⁴')&&labels.includes('Ric(g) = 3g'))
    assert.ok(labels.includes('∃ g,  diam(g) < '+bound))
  }
})
