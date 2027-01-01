// Emit mono float32 PCM for the local film mix and the two review clips.
import {events,impacts,rate} from '../src/lib/keystrokes.mjs'
import {firstLength,lastLength} from '../src/lib/epilogue.mjs'
import {scripts} from '../narration/script.mjs'
const text=scripts[process.argv[2]==='en'?'en':'zh']
const first=text['last-line'],last=text['year-2027']
const copy={ask:last.title,early:first.body,late:last.body,sum:first.title}
const track=new Float32Array(rate*(firstLength+lastLength)/1000)
for(const {at,index} of events(copy))track.set(impacts[index],Math.round(at*rate/1000))
process.stdout.write(Buffer.from(track.buffer))
