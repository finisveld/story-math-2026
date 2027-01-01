import {mkdirSync, readFileSync, writeFileSync} from 'node:fs'
import {join, posix} from 'node:path'
import {route} from '../src/lib/routes.mjs'

export const pages = []
for (const en of [false, true]) for (const short of [false, true]) for (const manuscript of [false, true]) {
  const edition = manuscript ? (short ? 'short-manuscript' : 'manuscript') : (short ? 'short' : 'reader')
  const local = route(en, short, manuscript)
  pages.push({
    local, manuscript, hosted: route(en, short, manuscript, true),
    path: local.slice(1) + 'index.html',
    file: 'math-2026-' + edition + (en ? '-en' : '') + '.html',
    release: (en ? 'en/' : 'zh-Hans/') + (short ? 'short/' : '') + (manuscript ? 'manuscript/' : '') + 'index.html',
    alternate: route(en, !short, manuscript),
    language: route(!en, short, manuscript),
    companion: route(en, short, !manuscript)
  })
}
const targets = new Map(pages.flatMap(page => [[page.local, page], [page.hosted, page]]))

export function linkPages(html, page, layout) {
  const seen = new Set()
  // Only replace the path of navigation anchors. Keep queries, fragments, metadata and data-route intact.
  const anchors = /<script\b[^>]*>[\s\S]*?<\/script>|(<a\b[^>]*?\shref\s*=\s*["'])(\/[^"'?#]*)(?=[?#"'])/gi
  const linked = html.replace(anchors, (tag, prefix, path) => {
    const target = targets.get(path)
    if (!target) return tag
    seen.add(target.local)
    if (layout === 'hosted') return prefix + target.hosted
    if (layout === 'flat') return prefix + target.file
    const nested = posix.relative(page.local, target.local + 'index.html')
    // makePageLink checks the literal full-to-short edge for local files.
    return prefix + (nested === 'short/index.html' ? './' : '') + nested
  })
  for (const path of [page.alternate, page.language, page.companion]) {
    if (!seen.has(path)) throw Error('Missing link to ' + path + ' in ' + page.path)
  }
  return linked
}

export function checkManuscript(html, path) {
  const styles = html.match(/<style\b[^>]*>[\s\S]*?<\/style>/gi) ?? []
  if (/<(?:audio|img|video|iframe|source|embed|object)\b|<script\b[^>]*\s(?:src\s*=|type\s*=\s*["']module["'])|rel=["'](?:modulepreload|stylesheet)["']/i.test(html) ||
      styles.some(css => /@font-face|@import\s|url\((?!\s*["']?#)/i.test(css)))
    throw Error('Unexpected manuscript assets in ' + path)
}

function portable(site = 'dist', output = '.renders') {
  mkdirSync(output, {recursive: true})
  for (const page of pages) {
    const path = join(site, page.path)
    let html = readFileSync(path, 'utf8')
    if (page.manuscript) {
      checkManuscript(html, path)
    } else {
      html = html.replace(/<script type="module" src="(\/_astro\/[\w.-]+\.js)"><\/script>/g, (_, src) => {
        const js = readFileSync(site + src, 'utf8')
        return '<script type="module">' + js.replace(/<\/script/ig, '<\\/script') + '</script>'
      })
      if (!html.includes('<script type="module">') || /<(script|img|video|iframe)\b[^>]*\bsrc=|rel="(modulepreload|stylesheet)"/i.test(html))
        throw Error('Unexpected asset layout in ' + path)
      if (!html.includes('src="data:audio/mpeg;base64,') || /<audio\b[^>]*src="(?!data:)/i.test(html))
        throw Error('Missing embedded score in ' + path)
    }
    writeFileSync(path, linkPages(html, page, 'nested'))
    const file = join(output, page.file)
    writeFileSync(file, linkPages(html, page, 'flat'))
    console.log(file)
  }
}

if (import.meta.main) portable(...process.argv.slice(2))
