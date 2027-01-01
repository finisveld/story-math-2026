import assert from 'node:assert/strict'
import {test} from 'node:test'
import {censorship,tidalReadings} from './censorship.mjs'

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

// Record the actual drawing operations without a DOM or a second renderer.
function frame(time,short){
  const commands=[]
  const gradient=(...args)=>{
    const stops=[]
    commands.push(['gradient',args,stops])
    return {addColorStop:(at,colour)=>stops.push([at,colour])}
  }
  const lens={
    en:true,word:id=>id,
    g:{createLinearGradient:gradient,createRadialGradient:gradient},
    fade(amount,draw){
      if(amount<=0)return
      commands.push(['fade',amount])
      draw()
    }
  }
  for(const method of ['start','dot','line','text','path','box'])
    lens[method]=(...args)=>commands.push([method,...args])
  censorship(lens,time,short)
  return JSON.stringify(commands)
}

for(const short of [false,true])test((short?'short':'full')+' closing returns to the same unlabelled night on a reverse seek',()=>{
  const end=short?38.04:46.06
  const split=short?22.7:28.7
  const times=short?[25,27,30,32,34,36]:[32,34,36,38,40,42,44]
  assert.notEqual(frame(0,short),frame(5,short))
  assert.doesNotMatch(frame(4,short),/"text"/)
  assert.match(frame(short?15.5:20,short),/Cauchy horizon/)
  assert.match(frame(split,short),/Different readings beyond the horizon/)
  const samples=times.map(t=>frame(t,short))
  assert.equal(new Set(samples).size,times.length)
  for(let i=times.length-1;i>=0;i--){
    assert.doesNotMatch(samples[i],/"text"/)
    assert.equal(frame(times[i],short),samples[i])
  }
  assert.equal(frame(end,short),samples.at(-1))
})
