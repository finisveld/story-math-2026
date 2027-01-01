import assert from 'node:assert/strict'
import {test} from 'node:test'
import {tidalReadings} from './censorship.mjs'

test('the two schematic readings agree through the crossing and separate without a corner',()=>{
  const gap=time=>{
    const [a,b]=tidalReadings(time)
    return a-b
  }
  for(let i=-100;i<=0;i++)assert.equal(gap(i/100),0)
  // On approaching the horizon even the gap divided by t^6 decreases.
  // The flat exponential in the drawing gives the same limit at every order.
  for(const h of [.05,.025]){
    assert.ok(gap(h/2)>0)
    assert.ok(gap(h/2)<gap(h)/64)
  }
})

test('changing the common starting data preserves the comparison inside the chart',()=>{
  assert.notDeepEqual(tidalReadings(-1,0),tidalReadings(-1,1))
  for(const change of [0,.5,1])for(let i=-100;i<=82;i++){
    const [a,b]=tidalReadings(i/100,change)
    assert.ok(Math.abs(a)<235&&Math.abs(b)<235)
    if(i<=0)assert.equal(a,b)
    else assert.ok(a>b)
  }
})
