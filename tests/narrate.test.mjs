import assert from 'node:assert/strict'
import test from 'node:test'
import {command} from '../scripts/narrate.mjs'

test('each Story selection defaults to a local master with no paid calls', () => {
  for (const lang of ['zh','en']) for (const cut of ['short','full']) {
    assert.deepEqual(command([lang,cut]).argv, ['-X','utf8','scripts/'+cut+'_voice.py',lang])
  }
})

test('recording, audition and preview are separate choices', () => {
  const options = (...flags) => command(['en','short',...flags]).argv.slice(4)
  assert.deepEqual(options('--submit'), ['--record'])
  assert.deepEqual(options('--submit','--listen-only'), ['--record','--audio-only'])
  assert.deepEqual(options('--prepare'), ['--prepare'])
  assert.deepEqual(options('--preview','--encoder','x264'), ['--preview','--software'])
  assert.throws(() => options('--submit','--prepare'))
  assert.throws(() => options('--listen-only','--preview'))
  assert.throws(() => options('--sub'))
  assert.throws(() => command(['short','en']))
})

test('Web Film selects a separate local screening without requesting speech', () => {
  for (const cut of ['short','full']) {
    const candidate = (...args) => command(['zh',cut,'--picture','web-film','--candidate',...args])
    assert.deepEqual(candidate().argv.slice(4), ['--candidate'])
    assert.equal(candidate('--workers','2').workers,'2')
    assert.deepEqual(candidate('--encoder','x264').argv.slice(4), ['--candidate','--software'])
    for (const flag of ['--listen-only','--preview','--prepare']) assert.throws(() => candidate(flag))
  }
  assert.deepEqual(command(['en','full','--picture','web-film']), command(['en','full']))
  for (const provider of ['legacy','missing','']) assert.throws(() => command(['en','full','--picture',provider]))
})
