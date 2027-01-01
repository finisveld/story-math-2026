// The manuscript is a static document. Enhance its ordinary links without changing the film clock.
const find = selector => document.querySelector(selector)
const sections = [...document.querySelectorAll('article, footer')]
const chapters = [...document.querySelectorAll('aside li a')]
const menu = find('#jump')
const read = find('#continuous')
const back = find('#back-to-reader')
const other = find('#other-cut')
const translation = find('#translation')
const query = new URLSearchParams(location.search)
const initial = location.hash.slice(1)
const progress = query.get('progress')
const quiet = query.get('quiet') === '1'
let active, chapter

function toScene(link, id, reader) {
  const url = new URL(link.href)
  url.hash = id
  url.search = ''
  if (id === initial && progress) url.searchParams.set('progress', progress)
  if (quiet) url.searchParams.set('quiet', '1')
  if (!reader && document.body.classList.contains('continuous')) url.searchParams.set('read', '1')
  link.href = url.href
}

function update() {
  const line = Math.max(168, Math.min(innerHeight * .28, 235))
  const atEnd = innerHeight + scrollY >= document.documentElement.scrollHeight - 2
  const target = atEnd && sections.find(item => item.id === location.hash.slice(1))
  const current = atEnd ? (target && target.getBoundingClientRect().top >= 0 ? target : sections.at(-1)) :
    sections.findLast(item => item.getBoundingClientRect().top <= line) || sections[0]
  if (current === active) return
  active = current
  toScene(back, current.id, true)
  toScene(translation, current.id, false)
  toScene(other, current.dataset.shared || current.id, false)
  const index = atEnd ? chapters.length-1 : Math.max(0, chapters.findLastIndex(a => document.getElementById(a.hash.slice(1)).getBoundingClientRect().top <= line))
  if (chapter !== index) {
    chapters[chapter]?.removeAttribute('aria-current')
    chapter = index
    const link = chapters[index]
    link.setAttribute('aria-current', 'location')
    menu.selectedIndex = index
    const contents = find('aside')
    const y = link.getBoundingClientRect().top - contents.getBoundingClientRect().top
    if (y < 0 || y > contents.clientHeight - link.offsetHeight) contents.scrollTop += y - contents.clientHeight / 2
  }
}

function setView(continuous) {
  document.body.classList.toggle('continuous', continuous)
  read.setAttribute('aria-pressed', String(continuous))
  active = null
}

function switchView(continuous) {
  const here = scrollY > 30 ? active : null
  setView(continuous)
  if (here) here.scrollIntoView()
  update()
}
read.hidden = menu.hidden = false
setView(query.get('read') === '1')
read.onclick = () => switchView(read.getAttribute('aria-pressed') !== 'true')
find('#current-cut').onclick = event => {
  event.preventDefault()
  switchView(false)
}
menu.onchange = () => {
  if (location.hash === '#' + menu.value) document.getElementById(menu.value).scrollIntoView()
  else location.hash = menu.value
}
for (const link of document.querySelectorAll('a.return')) toScene(link, link.hash.slice(1), true)
addEventListener('scroll', update, {passive:true})
addEventListener('hashchange', update)
addEventListener('resize', () => { active = null; update() })
addEventListener('pageshow', update)
update()
