import assert from 'node:assert/strict'
import {mkdtempSync,readFileSync,rmSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import test from 'node:test'
import {prepareStudio,studioTiming} from '../scripts/studio.mjs'
import {validateEdits} from '../src/director/edits.mjs'
import {studio} from '../src/director/studio.mjs'

function timingFile(t){
  const dir=mkdtempSync(join(tmpdir(),'math-studio-'))
  t.after(()=>rmSync(dir,{recursive:true,force:true}))
  const file=join(dir,'timing.json')
  writeFileSync(file,JSON.stringify({full:{},short:{}},null,2)+'\n')
  return file
}

test('saving preserves adjacent edits and cuts, checks the revision and can restore the original',async t=>{
  const file=timingFile(t)
  const full=studioTiming(file,'full'),short=studioTiming(file,'short')
  const initial=full.getRevision()
  const baseline=full.currentClock()
  const shorter=short.currentClock()
  const afterDetail=await full.save({'papers-detail':{hold:5140,travel:760}},initial)
  assert.equal(afterDetail,full.getRevision())
  assert.equal(full.currentClock().duration,baseline.duration+600)
  assert.deepEqual(short.currentClock(),shorter)
  await assert.rejects(short.save({papers:{hold:3000,travel:900}},initial),/changed on disk/)
  const next=await short.save({papers:{hold:3000,travel:900}},afterDetail)
  assert.equal(full.currentClock().duration,baseline.duration+600)
  await full.save({'papers-detail':{hold:4540,travel:760}},next)
  assert.deepEqual(full.currentClock(),baseline)
  assert.deepEqual(JSON.parse(readFileSync(file,'utf8')),{full:{},short:{papers:{hold:3000,travel:900}}})
})

test('invalid or clipped cues cannot change playback or the saved file',async t=>{
  const timing=studioTiming(timingFile(t),'full')
  const rev=timing.getRevision()
  for(const edits of [
    {'last-line':{hold:100,travel:0}},
    {cohomology:{hold:5800,travel:12}},
    {censorship:{hold:41500,travel:0}},
    {papers:{hold:1,travel:-1}},
    {papers:{hold:1.5,travel:2000}},
    {papers:{hold:5200,travel:2000,other:0}},
    JSON.parse('{"__proto__":{"hold":1,"travel":2}}'),
    null,[]
  ])await assert.rejects(timing.save(edits,rev))
  assert.equal(timing.getRevision(),rev)
  const shorter={censorship:{hold:41500,travel:0}}
  assert.deepEqual(validateEdits(shorter,new Set(['censorship']),true),shorter)
})

test('timeline scenes preserve hold/travel and scroll has a reversible position',()=>{
  const rehearsal=studio([{id:'first',top:0,rest:10,hold:1000,travel:300},{id:'last',top:20,hold:500}])
  assert.deepEqual(rehearsal.scenes[1],{id:'last',ms:1300,hold:500,travel:0})
  const pose=rehearsal.frame(1150)
  assert.equal(rehearsal.fromScroll(pose.y),1150)
  rehearsal.scenes[0].hold=0
  assert.equal(rehearsal.scenes[0].hold,1000)
})

test('a cancelled export does not start the build',async()=>{
  await assert.rejects(prepareStudio('missing',AbortSignal.abort()),{name:'AbortError'})
})
