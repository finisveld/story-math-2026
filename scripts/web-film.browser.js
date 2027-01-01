// Only the export stage loads this adapter. The reader owns every pose.
window.webFilmAdapter = async (page, {fps,density,data}) => {
  const doc = page.document
  if (doc.documentElement.lang.split('-')[0] !== data.lang || page.devicePixelRatio !== density)
    throw Error('Unexpected Mathematics language or capture density')
  const style = doc.createElement('style')
  style.textContent = data.filmStyle
  doc.head.appendChild(style)
  await page.mathDirectorFrame(0)
  const {duration,cues} = page.mathTiming()
  if (duration !== data.clock.duration || cues.length !== data.clock.cues.length ||
    cues.some(({id,ms},i) => id !== data.clock.cues[i].id || ms !== data.clock.cues[i].ms))
    throw Error('Rebuild the offline readers and run node checks/projection.cjs')
  const {intro} = data
  let steps,openingStyle
  if (intro) {
    openingStyle = doc.createElement('style')
    openingStyle.textContent = intro.style
    doc.head.appendChild(openingStyle)
    steps = doc.getElementById('steps')
    const phrases = Array.from(steps.querySelectorAll('.answer .phrase-cue'))
    steps.querySelector('.prompt').dataset.ask = phrases.slice(1,intro.questionEnd[data.lang])
      .map(p=>p.textContent).join('').trim()
  }
  return {
    async seekFrame(frame) {
      let ms = frame*1000/fps
      if (intro) {
        const inOpening = frame < intro.times.length
        // Change the treatment only at a cut, including out-of-order seeks.
        if (openingStyle.disabled === inOpening) openingStyle.disabled = !inOpening
        steps.classList.toggle('audited',inOpening && ms>=intro.auditAt)
        ms = inOpening ? intro.times[frame] : (frame+intro.shift)*1000/fps
      }
      await page.mathDirectorFrame(ms,true)
    }
  }
}
