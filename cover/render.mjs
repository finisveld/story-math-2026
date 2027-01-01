import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import {chromium} from 'playwright-core'

const cut = process.argv[2] ?? 'full'
assert.ok(['full', 'short'].includes(cut), 'Usage: node cover/render.mjs [full|short]')
const output = new URL('../.renders/covers/', import.meta.url)
await mkdir(output, {recursive: true})
const executablePath = process.env.BROWSER_PATH
const browser = await chromium.launch({channel: executablePath ? undefined : 'chrome', executablePath})
try {
  const page = await browser.newPage({offline: true, viewport: {width: 3840, height: 2160}})
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', message => {
    if (['error','warning'].includes(message.type())) errors.push(message.text())
  })
  for (const lang of ['zh', 'en']) {
    const url = new URL('./index.html?lang=' + lang, import.meta.url)
    url.searchParams.set('cut', cut)
    await page.goto(url.href)
    await page.evaluate(() => document.fonts.ready)
    assert.deepEqual(errors, [])
    assert.equal(await page.locator('svg g:visible').getAttribute('class'), lang)
    const label = lang === 'zh' ? '（概述）' : '(Overview)'
    assert.deepEqual(await page.locator('.overview:visible').allTextContents(), cut === 'short' ? [label] : [])
    if (lang === 'zh') {
      assert.equal(await page.evaluate(() => [...document.fonts].some(
        f => f.family === 'StorySong' && f.status === 'loaded')), true, 'Missing StorySong')
    }
    const stem = 'math-2026-' + lang + (cut === 'short' ? '-short' : '')
    for (const width of [3840, 1920]) {
      await page.setViewportSize({width, height: width * 9 / 16})
      assert.deepEqual(await page.locator('main').boundingBox(), {x: 0, y: 0, width, height: width * 9 / 16})
      const path = fileURLToPath(new URL(stem + (width === 3840 ? '.png' : '.jpg'), output))
      await page.screenshot({path, quality: width === 1920 ? 94 : undefined})
      console.log(path)
    }
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
