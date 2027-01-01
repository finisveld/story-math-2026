'use strict'

// With Astro running on port 4398: node checks/overflow.cjs
const { chromium } = require('playwright-core')
const url = (process.env.STORY_PREVIEW||'http://127.0.0.1:4398')+'/math-2026/'

async function ready(page) {
  await page.waitForSelector('main.tracking')
  await page.evaluate(async () => {
    await document.fonts.ready
    await new Promise(requestAnimationFrame)
    await new Promise(requestAnimationFrame)
  })
}

function compact({ width, height }) {
  const size = `${width}x${height}`
  const main = document.querySelector('main.tracking')
  if (!main || innerWidth !== width || innerHeight !== height) {
    throw Error(`${size}: reader not tracking at requested viewport`)
  }
  const root = document.documentElement
  const scrollWidth = Math.max(root.scrollWidth, document.body.scrollWidth)
  if (scrollWidth > root.clientWidth) {
    throw Error(`${size}: document width ${scrollWidth} exceeds ${root.clientWidth}`)
  }

  const heights = {}
  for (const id of ['party', 'cohomology']) {
    const article = main.querySelector(`#${id} > article`)
    if (!article) throw Error(`${size}: missing #${id} article`)
    const h = article.getBoundingClientRect().height
    // Match the camera track's two-pixel tolerance, but don't accept clipped content.
    if (!h || h > height + 2 || article.scrollHeight > article.clientHeight + 1) {
      throw Error(`${size}: #${id} height ${h}, content ${article.scrollHeight}`)
    }
    if (article.scrollWidth > article.clientWidth) {
      throw Error(`${size}: #${id} width ${article.scrollWidth} exceeds ${article.clientWidth}`)
    }
    heights[id] = h
  }
  return heights
}

async function overflow() {
  const rect = el => el.getBoundingClientRect()
  const frame = () => new Promise(requestAnimationFrame)
  const check = (ok, message) => { if (!ok) throw Error(message) }
  const main = document.querySelector('main.tracking')
  const stock = document.querySelector('div.stock')
  check(main && stock && getComputedStyle(stock).position === 'fixed', 'Missing tracking reader or fixed stock')
  const H = rect(stock).height
  check(innerWidth === 430 && innerHeight === 740 && Math.abs(H - innerHeight) <= 1,
    `Expected 430x740 with full-height stock, got ${innerWidth}x${innerHeight}, stock ${H}`)

  const d = [...main.querySelectorAll('section.gold, section.wall')].find(s =>
    rect(s.firstElementChild).height > H + 2 &&
    [s.previousElementSibling, s.nextElementSibling].every(n => n?.matches('section:not(.gold,.wall,.year)')))
  check(d, 'Need an oversized dark section between two paper sections')
  check(getComputedStyle(d.querySelector('.words')).fontSize === '36px', 'Text override not applied')

  const paper = 'rgba(0, 0, 0, 0)'
  const dark = 'rgb(11, 30, 69)'
  const marks = s => Array.from(s.firstElementChild.children, rect).filter(r => r.height)
  for (const [a, b, from, to] of [
    [d.previousElementSibling, d, paper, dark],
    [d, d.nextElementSibling, dark, paper]
  ]) {
    // A tall article may span multiple screens. Target the physical section join,
    // not a fraction of the track, and revisit the same positions after jumps.
    const join = scrollY + rect(b).top - rect(stock).top
    const seen = new Map()
    for (const y of [H - 2, H / 2, 2, H / 2, H - 2, 2, H - 2, H / 2, 2]) {
      scrollTo({ top: join - y, behavior: 'instant' })
      await frame()
      await frame()

      const label = `${a.id} -> ${b.id}, y=${y}`
      const top = rect(stock).top
      check(Math.abs(rect(b).top - top - y) <= 1, `Join did not reach ${label}`)
      const { clipPath, backgroundImage: img, backgroundColor: color } = getComputedStyle(stock)
      check(clipPath === 'none', `Stale stock clip: ${label}`)
      if (y === H / 2) {
        const stops = [...img.matchAll(/([\d.]+)px/g)].map(m => Number(m[1]))
        check(stops.length === 2 && stops[0] === stops[1], `Missing hard seam: ${label}: ${img}`)
        check(img.indexOf(from) >= 0 && img.indexOf(to) > img.indexOf(from), `Wrong color order: ${label}: ${img}`)
        const seam = top + stops[0]
        const last = Math.max(...marks(a).map(r => r.bottom))
        const first = Math.min(...marks(b).map(r => r.top))
        check(seam >= last - 1 && seam <= first + 1, `Seam ${seam} outside gap [${last}, ${first}]: ${label}`)
      } else {
        check(img === 'none' && color === (y > H / 2 ? from : to), `Wrong endpoint: ${label}: ${img} ${color}`)
      }
      const signature = `${img}|${color}`
      check(!seen.has(y) || seen.get(y) === signature, `Reverse mismatch: ${label}`)
      seen.set(y, signature)
    }
  }
  return d.id
}

async function run() {
  const executablePath = process.env.BROWSER_PATH
  const browser = await chromium.launch({
    headless: true,
    ...(executablePath ? { executablePath } : { channel: 'chrome' })
  })
  try {
    const page = await browser.newPage({ viewport: { width: 375, height: 667 }, reducedMotion: 'no-preference' })
    const errors = []
    page.on('pageerror', error => errors.push(error))
    const response = await page.goto(url)
    if (!response?.ok()) throw Error(`${url}: HTTP ${response?.status()}`)

    for (const [width, height] of [[375, 667], [428, 740]]) {
      await page.setViewportSize({ width, height })
      await ready(page)
      const heights = await page.evaluate(compact, { width, height })
      console.log(`${width}x${height} compact fit, no horizontal overflow`, heights)
    }

    // Only enlarge text after the unmodified layouts pass. A real viewport
    // change lets the reader rebuild its measurements with the new type.
    await page.addStyleTag({ content: '.gold .words, .wall .words { font-size: 36px !important }' })
    await page.setViewportSize({ width: 430, height: 740 })
    await ready(page)
    const id = await page.evaluate(overflow)
    if (errors.length) throw errors[0]
    console.log(`430x740 36px #${id}: both stock directions, jumps and reversals passed`)
  } finally {
    await browser.close()
  }
}

run().catch(error => {
  console.error(error)
  process.exitCode = 1
})
