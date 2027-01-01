// Keep the director's layout fixed. Chrome rasterizes type, paths and canvases
// at the requested device scale before the film image is captured.
const assert = require('node:assert/strict')
const settings = require('./film-profile.json')
// Remove the same reading controls without altering layout.
const filmStyle = '.recording .past-sources,.recording .voices-label a,.recording a[href="#riemann-press"]{visibility:hidden!important} .recording #titles{scrollbar-width:none}'

function profile(preview = process.argv.includes('--preview')) {
  const {viewport} = settings
  const {width,height} = preview ? settings.preview : settings.master
  const deviceScaleFactor = width / viewport.width
  assert.equal(deviceScaleFactor, height / viewport.height)
  return {width, height, pageOptions:{viewport,deviceScaleFactor,offline:true}, preview, filmStyle}
}
module.exports = profile
