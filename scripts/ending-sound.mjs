// Emit mono float32 PCM for the local film mix and the two review clips.
import {events,impacts,rate} from '../src/lib/keystrokes.mjs'
import {firstLength,lastLength} from '../src/lib/epilogue.mjs'
import zh from '../src/lib/scenes.json' with {type:'json'}
import en from '../src/lib/scenes.en.json' with {type:'json'}
const first=zh.find(r=>r.id==='last-line'),last=zh.find(r=>r.id==='year-2027')
const copy=process.argv[2]==='en'
  ? {ask:en[last.id].title,early:en[first.id].body,late:en[last.id].body,sum:en[first.id].title}
  : {ask:last.q,early:first.reply,late:last.reply,sum:first.q}
const track=new Float32Array(rate*(firstLength+lastLength)/1000)
for(const {at,index} of events(copy))track.set(impacts[index],Math.round(at*rate/1000))
process.stdout.write(Buffer.from(track.buffer))
