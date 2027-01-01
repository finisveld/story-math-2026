import assert from 'node:assert/strict'
import {test} from 'node:test'
import {notebooks} from './notebooks.mjs'

// Read what was actually written, including the coefficient in the q-series.
function ink(local,short,en){
  const labels=[]
  notebooks({
    en,start(){},sheet(){},line(){},grid(){},dot(){},box(){},mark(){},
    section(x,y,a,paint){paint()},
    fade(alpha,paint){if(alpha>0)paint()},
    text(label){labels.push(label)}
  },{local,short})
  return labels
}

test('at five the notebooks compare the trace with the coefficient, after counting eight points',()=>{
  for(const short of [true,false])for(const en of [true,false]){
    const end=ink(short?6.4:8.4,short,en)
    const first=ink(0,short,en)
    assert.ok(first.includes('p = 5')&&first.includes('q⁵'))
    assert.ok(first.includes('?')&&!first.includes('−2'))
    assert.ok(end.includes('7 + 1 = 8')&&end.includes('5 + 1 − 8'))
    assert.equal(end.filter(s=>s==='−2').length,3)
    assert.ok(end.includes('=')&&!end.includes('?'))
  }
})
