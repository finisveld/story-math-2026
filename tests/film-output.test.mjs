import {test} from 'node:test'
import assert from 'node:assert/strict'
import profile from '../scripts/film-profile.cjs'

test('the film camera doubles pixel density without moving the reader', () => {
  const master = profile(), preview = profile(true)
  assert.deepEqual(master.pageOptions.viewport, {width:1920, height:1080})
  assert.deepEqual(preview.pageOptions.viewport, master.pageOptions.viewport)
  for (const [camera, scale] of [[master,2], [preview,1]]) {
    assert.equal(camera.pageOptions.deviceScaleFactor, scale)
    assert.equal(camera.scaleArg, '--force-device-scale-factor='+scale)
    assert.equal(camera.width, 1920*scale)
    assert.equal(camera.height, 1080*scale)
    assert.equal(camera.cache('frames'), 'frames-'+camera.height+'p')
  }
  const inputs = [new URL(import.meta.url), new URL('../scripts/full-frames.cjs', import.meta.url)]
  assert.notEqual(master.revision(...inputs), preview.revision(...inputs))
})

function jpegHeader(width, height, type) {
  // Include a metadata segment before the frame header, as in a Chrome capture.
  const header = Buffer.from('ffd8ffe000064a464946ffc0000b080000000001011100', 'hex')
  header[11] = type
  header.writeUInt16BE(height,15)
  header.writeUInt16BE(width,17)
  return header
}

test('reject HD, cropped or unreadable frames before writing a master', () => {
  const master = profile(), preview = profile(true)
  for (const marker of [0xc0,0xc1,0xc2]) {
    const uhd = jpegHeader(3840,2160,marker), hd = jpegHeader(1920,1080,marker)
    assert.equal(master.checkFrame(uhd),uhd)
    assert.equal(preview.checkFrame(hd),hd)
    assert.throws(() => master.checkFrame(hd),/height/)
    assert.throws(() => preview.checkFrame(uhd),/height/)
    assert.throws(() => master.checkFrame(jpegHeader(3839,2160,marker)),/width/)
  }
  assert.throws(() => master.checkFrame(Buffer.from('ffd8ffd9','hex')),/dimensions/)
  assert.throws(() => master.checkFrame(Buffer.from('not an image')),/JPEG/)
})
