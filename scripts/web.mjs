import { build } from 'astro'
import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs'
import { dirname, resolve } from 'node:path'

const version = process.argv[2]
if (!/^v\d+\.\d+\.\d+$/.test(version)) throw Error('Use yarn build:web v1.0.2')
const root = resolve('.cache/web')
process.env.STORY_WEB = '1'
await build({ outDir: '.cache/web' })
const output = resolve('.release/math-2026', version)
rmSync(output, { recursive: true, force: true })
const files = new Map()
function write(name, data) {
  const file = resolve(output, name)
  mkdirSync(dirname(file), {recursive: true})
  writeFileSync(file, data)
  files.set(name, createHash('sha256').update(data).digest('hex'))
}
function asset(name, data) {
  const digest = createHash('sha256').update(data).digest('hex').slice(0,16)
  const path = 'assets/' + name.replace('.', '.' + digest + '.')
  if (!files.has(path)) write(path, data)
  return '/math-2026/_v/' + version + '/' + path
}
const media = new Map()
for (const name of ['workbooks','fifth-line','press','pressure','converge']) {
  const bytes = readFileSync('src/assets/' + name + '.mp3')
  media.set(bytes.toString('base64'), asset(name + '.mp3', bytes))
}
const font = readFileSync('public/press/reader.woff2')
media.set(font.toString('base64'), asset('reader.woff2', font))
for (const path of ['index.html','short/index.html','en/index.html','en/short/index.html']) {
  const html = readFileSync(resolve(root, 'math-2026', path), 'utf8')
    .replace(/data:(?:audio\/mpeg|font\/woff2);base64,([A-Za-z0-9+/=]+)/g, (_, data) => {
      if (!media.has(data)) throw Error('Unrecognized media in ' + path)
      return media.get(data)
    })
    .replace(/<audio\b([^>]*)preload="auto"/g,'<audio$1preload="none"')
    .replace(/src="\/_astro\/([\w.-]+\.js)"/g, (_, file) =>
      'src="' + asset('reader.js', readFileSync(resolve(root,'_astro',file))) + '"')
  if (/\/_astro\/|data:(audio|font)|localhost|127\.0\.0\.1|<video\b/i.test(html) ||
      !html.includes('type="module" src="/math-2026/_v/') ||
      (html.match(/preload="none"/g) || []).length !== 5)
    throw Error('Unexpected web assets in ' + path)
  write(path.startsWith('en/') ? path : 'zh-Hans/' + path,html.replaceAll('\r\n','\n'))
}
write('manifest.json',JSON.stringify({slug:'math-2026', version, files:Object.fromEntries(files)},null,2))
console.log('Checked web edition in ' + output)
