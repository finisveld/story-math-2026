// Only the export stage loads this adapter. The reader owns every pose.
window.webFilmAdapter = async (page, {fps,density,data}) => {
  const doc = page.document
  if (doc.documentElement.lang.split('-')[0] !== data.lang || page.devicePixelRatio !== density)
    throw Error('Unexpected Mathematics language or capture density')
  const style = doc.createElement('style')
  style.textContent = '.recording .past-sources,.recording .voices-label a,.recording a[href="#riemann-press"]{visibility:hidden!important} .recording #titles{scrollbar-width:none}'
  doc.head.appendChild(style)
  await page.mathDirectorFrame(0)
  const {duration,cues} = page.mathTiming()
  if (duration !== data.clock.duration || cues.length !== data.clock.cues.length ||
    cues.some(({id,ms},i) => id !== data.clock.cues[i].id || ms !== data.clock.cues[i].ms))
    throw Error('Rebuild the offline readers and run node checks/projection.cjs')
  return {
    async seekFrame(frame) {
      // The director applies a complete pose. Electron performs the final paint.
      const raf = page.requestAnimationFrame
      page.requestAnimationFrame = fn => page.queueMicrotask(() => fn(page.performance.now()))
      try { await page.mathDirectorFrame(frame*1000/fps) }
      finally { page.requestAnimationFrame = raf }
    }
  }
}
