// Render the original three cards with the final one-second fade on the frame clock.
window.webFilmAdapter = async (page, {data}) => {
  const doc = page.document
  doc.body.innerHTML = doc.body.innerHTML.replace('<!-- signature -->', data.logo)
    .replace('<!-- edition -->', data.edition)
  doc.documentElement.style.background = 'black'
  doc.body.style.overflow = 'hidden'
  const cards = [...doc.querySelectorAll('section')]
  if (cards.length !== 3 || !doc.querySelector('svg')) throw Error('Check credit card layout')
  await doc.fonts.ready
  return {
    seekFrame(frame) {
      cards.forEach((card, i) => { card.style.display = i === Math.floor(frame/180) ? 'flex' : 'none' })
      doc.body.style.opacity = String(Math.min(1, (540-frame)/30))
    }
  }
}
