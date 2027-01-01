import {test} from 'node:test'
import assert from 'node:assert/strict'
import {edition} from '../src/edition.mjs'
import english from '../src/lib/scenes.en.json' with {type:'json'}
import {exchange,keystrokes,noAt,finishAt,identAt,firstLength,lastLength,enter} from '../src/lib/epilogue.mjs'
import {events,musicGain,fadeOut} from '../src/lib/keystrokes.mjs'
import {shotLength} from '../src/director/projection.mjs'

for(const long of [false,true])test('the '+(long?'full':'short')+' ending lasts 25 seconds on both clocks',()=>{
  const [first,last]=edition(long).slice(-2)
  assert.equal(first.id,'last-line')
  assert.equal(last.id,'year-2027')
  assert.equal(first.question,last.question)
  for(const screening of [false,true]){
    for(const [s,length] of [[first,firstLength],[last,lastLength]]){
      assert.deepEqual(shotLength(s.id,s.duration,3100,screening),{hold:length,travel:0})
    }
  }
  assert.equal(firstLength+lastLength,25000)
  assert.equal(firstLength+identAt,23400)
  assert.equal((lastLength-identAt)*30/1000,48)
  assert.ok(identAt>finishAt+2700)
})
const [a,b]=edition(false).slice(-2)
const zh={ask:a.question,early:a.body,late:b.body,sum:a.title}
const en={ask:english[b.id].title,early:english[a.id].body,late:english[b.id].body,sum:english[a.id].title}
for(const [lang,copy] of Object.entries({en,zh}))test(lang+' holds No for 1500 ms before the silent continuation',()=>{
  const first=keystrokes(copy,false),second=keystrokes(copy,true)
  const at=ms=>exchange(second,true,ms)
  assert.equal(copy.ask,lang==='en'?'Have you seen God?':'你见过上帝吗？')
  for(let i=0;i<copy.ask.length;i++)assert.equal(first[i].at+enter,second[i].at)
  for(const [keys,late] of [[first,false],[second,true]]){
    assert.ok(keys.every(k=>Number.isFinite(k.at)))
    assert.ok(exchange(keys,late,3900).waiting)
  }
  assert.equal(exchange(first,false,5200).reply,lang==='en'?'No.':'没有。')
  assert.equal(exchange(first,false,9100).sum,'1967 + 60 =')
  assert.equal(at(finishAt).reply,'Not yet.')
  assert.equal(at(noAt+1500).reply,'Not')
  assert.equal(at(noAt+1499).reply,'No')
  assert.equal(at(noAt).reply,'No')
  assert.equal(at(noAt-1).reply,'N')
  const flashes=Array.from({length:7},(_,i)=>at(finishAt+i*450).cursor)
  assert.deepEqual(flashes,[true,false,true,false,true,false,false])
  assert.equal(events(copy).at(-1).at,firstLength+noAt)
  assert.ok(fadeOut<firstLength+noAt+1500)
  assert.equal(musicGain(firstLength+noAt+1500),0)
})
