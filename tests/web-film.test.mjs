import assert from 'node:assert/strict'
import test from 'node:test'
import {mkdtempSync,rmSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {checkTitleEdit} from '../scripts/web-film-picture.mjs'
import opening from '../scripts/short-opening.cjs'
import {pictureTimeline,matchesAudioClock} from '../web-film.config.mjs'

const cues = opening.edit.map(([,id],i)=>({id,ms:i*30000}))
const at = Object.fromEntries(cues.map(({id,ms})=>[id,ms]))
const body = opening.sourceTime(at,opening.length)
const clock = {
  cues:[...cues,{id:'first-pages',ms:body},{id:'why',ms:body+7000}],
  duration:body+9000
}
const dwell = {mail:2000,'first-pages':5000,why:2000}

test('only the narrated cut retimes the opening, then rejoins the same frame grid', () => {
  const reader = pictureTimeline(clock,dwell)
  const voice = pictureTimeline(clock,dwell,true)
  assert.equal(reader.intro,undefined)
  assert.equal(voice.intro.times.length,1620)
  for (const [f,ms] of voice.intro.times.entries())
    assert.equal(ms,opening.sourceTime(at,f*1000/voice.fps))
  assert.equal(voice.shots.at(-2).start,1620)
  assert.equal(voice.frameCount,1890)
  assert.equal(reader.frameCount-voice.frameCount,voice.intro.shift)
  assert.deepEqual(voice.holds,[])
  assert.deepEqual(pictureTimeline(clock,dwell,false,true).holds,reader.holds.slice(0,1))
  assert.equal(reader.holds.length,2)
  for (const [i,shot] of voice.shots.entries())
    assert.equal(shot.end,voice.shots[i+1]?.start ?? voice.frameCount)
})

test('a stale opening cannot silently shift the narration', () => {
  assert.throws(()=>pictureTimeline({...clock,cues},dwell,true),/first-pages/)
  const changed = clock.cues.map(c=>c.id==='first-pages' ? {...c,ms:c.ms+1} : c)
  assert.throws(()=>pictureTimeline({...clock,cues:changed},dwell,true),/first-pages/)
  assert.throws(()=>pictureTimeline({...clock,cues:clock.cues.slice(1)},dwell,true),/cue/)
})

test('the audition requires the recorded edit clock, including the narrated opening', () => {
  const short = {duration:63000,at:{'first-pages':54000,why:61000}}
  assert.ok(matchesAudioClock(short,clock,true))
  assert.ok(!matchesAudioClock(short,clock,false))
  assert.ok(!matchesAudioClock({...short,at:{...short.at,why:61001}},clock,true))
  const full = {duration:clock.duration,at:Object.fromEntries(clock.cues.map(c=>[c.id,c.ms]))}
  assert.ok(matchesAudioClock(full,clock,false))
  assert.ok(!matchesAudioClock({...full,duration:clock.duration+1},clock,false))
})

test('only a frame-aligned year trim can borrow the feature body', t => {
  const dir=mkdtempSync(join(tmpdir(),'year-edit-'))
  t.after(()=>rmSync(dir,{recursive:true,force:true}))
  function fixture(hold,copy='January',layout=[[0,1080]]){
    const entry=join(dir,'reader-'+hold+'.html')
    writeFileSync(entry,'<section id="year-2026" data-hold="'+hold+'"></section>'+copy)
    const cues=[{id:'year-2026',ms:0},{id:'first-pages',ms:hold+1200}]
    return {entry,fps:30,reader:{layout},data:{clock:{cues}}}
  }
  const prior=fixture(4800)
  checkTitleEdit(fixture(1200),prior)
  assert.throws(()=>checkTitleEdit(fixture(1201),prior),/frame-aligned/)
  assert.throws(()=>checkTitleEdit(fixture(1300,'February'),prior),/outside the year/)
  assert.throws(()=>checkTitleEdit(fixture(1200,'January',[[0,960]]),prior))
})
