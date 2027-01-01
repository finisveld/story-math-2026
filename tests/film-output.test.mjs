import {test} from 'node:test'
import assert from 'node:assert/strict'
import profile from '../scripts/film-profile.cjs'

test('the film camera doubles pixel density without moving the reader', () => {
  const master = profile(), preview = profile(true)
  assert.deepEqual(master.pageOptions.viewport, {width:1920, height:1080})
  assert.deepEqual(preview.pageOptions.viewport, master.pageOptions.viewport)
  for (const [camera, scale] of [[master,2], [preview,1]]) {
    assert.equal(camera.pageOptions.deviceScaleFactor, scale)
    assert.equal(camera.width, 1920*scale)
    assert.equal(camera.height, 1080*scale)
  }
})
