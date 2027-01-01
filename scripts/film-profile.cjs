// Keep the director's layout fixed. Chrome rasterizes type, paths and canvases
// at the requested device scale before the film image is captured.
const assert = require('node:assert/strict')
const {createHash} = require('node:crypto')
const fs = require('node:fs')
const settings = require('./film-profile.json')
// Both capture backends remove the same reading controls without altering layout.
const filmStyle = '.recording .past-sources,.recording .voices-label a,.recording a[href="#riemann-press"]{visibility:hidden!important} .recording #titles{scrollbar-width:none}'

function profile(preview = process.argv.includes('--preview')) {
  const {viewport} = settings
  const {width,height} = preview ? settings.preview : settings.master
  const deviceScaleFactor = width / viewport.width
  assert.equal(deviceScaleFactor, height / viewport.height)
  // CDP captures the compositor surface. On Windows the emulated DPR alone
  // can leave that surface at the desktop's 1x scale.
  const scaleArg = '--force-device-scale-factor=' + deviceScaleFactor
  const pageOptions = {viewport, deviceScaleFactor, offline:true}
  const cache = name => name + '-' + height + 'p'
  const revision = (reader, renderer) => {
    const hash = createHash('sha256')
    for (const file of [reader, renderer, __filename, require.resolve('./film-profile.json')])
      hash.update(fs.readFileSync(file))
    return hash.update(width + 'x' + height).digest('hex')
  }
  function checkFrame(jpeg) {
    assert.equal(jpeg.readUInt16BE(0),0xffd8,'Missing JPEG header')
    for (let i=2; i+9<jpeg.length;) {
      const marker=jpeg.readUInt16BE(i)
      if (marker===0xffc0 || marker===0xffc2 || marker===0xffc1) {
        assert.equal(jpeg.readUInt16BE(i+5),height,'Unexpected capture height')
        assert.equal(jpeg.readUInt16BE(i+7),width,'Unexpected capture width')
        return jpeg
      }
      if (marker===0xffda) break
      i += 2 + jpeg.readUInt16BE(i+2)
    }
    throw Error('Missing JPEG dimensions')
  }
  return {width, height, pageOptions, scaleArg, cache, revision, preview, checkFrame, filmStyle}
}
module.exports = profile
