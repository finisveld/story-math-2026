import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {bindPapers} from './archive.mjs'
import {affine} from './review.mjs'
import {hinge} from './distance.mjs'
import {pose} from './lens.mjs'
import {shotLength} from '../director/projection.mjs'

test('the four original pairs survive every frame up to the fifth pair',()=>{
  const approx=(x,y)=>assert.ok(Math.abs(x-y)<1e-7)
  const separation=([x,y],[u,v])=>Math.hypot(u-x,v-y)
  for(let n=0;n<=30*35;n++){
    const t=n/30,points=hinge(t)
    for(const [i,q] of points.entries())approx(separation(q,points[(i+1)%4]),420)
    if(t<14.95)assert.ok(separation(points[1],points[3])>420)
    if(t>=15.12)approx(separation(points[1],points[3]),420)
  }
})

test('the move holds on a subject and returns the same view on reverse seek',()=>{
  const stops=[[1,0,0,1100,0],[2,135,58,285,.8,35],[3,135,58,285,.8],[5,0,0,1100,0]]
  const first=pose(1.53,stops)
  assert.deepEqual(pose(4e3,stops),pose(-4e3,stops))
  assert.deepEqual(pose(2.92,stops),[135,58,285,.8])
  assert.deepEqual(pose(1.53,stops),first)
})

test('the three marked papers are the actual withdrawn titles on the launch day table',()=>{
  const [{papers}]=JSON.parse(readFileSync(new URL('../catalog/manuscripts.json',import.meta.url)))
  const table=bindPapers(papers)
  assert.equal(table.length,38*19)
  assert.equal(new Set(table).size,722)
  assert.deepEqual(new Set(table),new Set(papers))
  assert.deepEqual(table.filter(x=>x[3]),table.slice(9*38+18,9*38+21))
  assert.ok(table.filter(x=>x[3]).every(x=>x[0]==='032'))
  assert.equal(table[10*38+9][0],'158')
})

test('the examples include only affine points, before counting the point at infinity',()=>{
  for(const [p,n] of [[3,3],[5,7],[7,7]]){
    const points=affine(p)
    assert.equal(points.length,n)
    assert.equal(new Set(points.map(pair=>pair.join(','))).size,n)
    for(const [x,y] of points)assert.ok((y*y-x*x*x+x)%p===0)
  }
})

test('the illustrations leave the full travel interval for the page camera',()=>{
  assert.deepEqual(shotLength('shelves',11440),{hold:11440,travel:1100})
  for(const [id,travel] of [['arithmetic',2600],['spheres',3090],['lattice',2400],['last-c',560]])
    assert.equal(shotLength(id,0).travel,travel,id)
  assert.equal(shotLength('inbox-return',10200).travel,1800)
  assert.deepEqual(shotLength('unit-distance-detail'),{hold:15520,travel:1380})
  assert.deepEqual(shotLength('last-line',12100),{hold:12100,travel:0})
})
