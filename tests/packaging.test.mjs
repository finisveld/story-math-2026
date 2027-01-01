import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {dirname, join} from 'node:path'
import test from 'node:test'
import {fileURLToPath, pathToFileURL} from 'node:url'
import {checkManuscript, linkPages, pages} from '../scripts/portable.mjs'
import {makePageLink} from '../src/transfer/links.mjs'

const metadata = '<link rel="canonical" href="/math-2026/en/"><script>const example = \'<a href="/math-2026/">\'</script>'
const reference = '<a href="https://example.org/math-2026/#source">Reference</a>'
const suffix = '?view=print&amp;page=2#censorship'
const anchors = pages.map(p => '<a href="'+p.local+suffix+'">Scene</a>').join('')
const html = metadata + reference + anchors

test('eight hosted routes retain fragments and metadata in both language trees', () => {
  assert.deepEqual(pages.map(p=>p.release).sort(), ['en','zh-Hans'].flatMap(lang =>
    ['index.html','manuscript/index.html','short/index.html','short/manuscript/index.html'].map(file=>lang+'/'+file)))
  for (const page of pages) {
    const hosted = linkPages(html, page, 'hosted')
    assert.equal(linkPages(hosted, page, 'hosted'), hosted)
    assert.ok(hosted.startsWith(metadata + reference))
    assert.ok(hosted.includes('href="/en/math-2026/short/manuscript/'+suffix+'"'))
    assert.ok(hosted.includes('href="/zh-Hans/math-2026/manuscript/'+suffix+'"'))
  }
})

test('nested and flat offline navigation reaches all eight destinations and preserves reader progress', t => {
  const temp = mkdtempSync(join(tmpdir(), 'math-reader-'))
  t.after(() => rmSync(temp, {recursive: true, force: true}))
  const site = join(temp,'site'), out = join(temp,'portable')
  mkdirSync(join(site,'_astro'), {recursive: true})
  writeFileSync(join(site,'_astro/reader.js'), 'export {}')
  for (const page of pages) {
    const file = join(site, page.path)
    mkdirSync(dirname(file), {recursive: true})
    const resources = page.manuscript ? '<style>body{margin:auto}</style><script>new URL(location.href)</script>'
      : '<audio src="data:audio/mpeg;base64,AAA="></audio><script type="module" src="/_astro/reader.js"></script>'
    const links = [page.alternate, page.language].map(path=>'<a data-route="'+path+'" href="'+path+'">Read</a>').join('')
    writeFileSync(file, html + links + resources)
  }
  execFileSync(process.execPath, [fileURLToPath(new URL('../scripts/portable.mjs',import.meta.url)), site, out])
  assert.deepEqual(readdirSync(out).sort(), ['reader','short','manuscript','short-manuscript']
    .flatMap(name=>['','-en'].map(lang=>'math-2026-'+name+lang+'.html')).sort())
  for (const flat of [false, true]) {
    const path = p => flat ? join(out, p.file) : join(site, p.path)
    for (const page of pages) {
      const local = readFileSync(path(page), 'utf8')
      assert.ok(local.startsWith(metadata + reference))
      const current = pathToFileURL(path(page)).href
      const links = [...local.matchAll(/<a href="([^"]+)">Scene/g)]
      assert.deepEqual(links.map(([,link])=>new URL(link,current).href),
        pages.map(p=>pathToFileURL(path(p)).href+suffix))
      if (!page.manuscript) {
        const mark = {id:'censorship',fraction:0.25}
        const transfers = [...local.matchAll(/<a data-route="([^"]+)" href="([^"]+)">Read/g)]
        assert.equal(transfers.length,2)
        for (const [,route,link] of transfers) {
          const target = pages.find(p=>p.local===route)
          assert.equal(makePageLink(current,link,mark,[mark.id]),pathToFileURL(path(target)).href+'?progress=0.25#censorship')
        }
      }
    }
  }
})

test('the manuscript can ship without reader scripts, media or fonts', () => {
  for (const asset of ['<audio>', '<script type="module">', '<script src="reader.js">',
    '<link rel="stylesheet">', '<style>@font-face{}</style>', '<style>body{background:url(paper.jpg)}</style>'])
    assert.throws(() => checkManuscript(asset, 'manuscript/index.html'), /manuscript assets/)
})
