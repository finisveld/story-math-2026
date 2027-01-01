// Use the same production command as the other Story editions.
import {spawnSync} from 'node:child_process'
import {existsSync} from 'node:fs'
import {join, resolve} from 'node:path'
import {parseArgs} from 'node:util'

const root = resolve(import.meta.dirname, '..')
const local = join(root, '.cache/tts', process.platform === 'win32' ? 'Scripts/python.exe' : 'bin/python')

export function command(args) {
  const flag = {type: 'boolean'}, string = {type: 'string'}
  const {positionals, values} = parseArgs({args, allowPositionals: true, options: {
    submit: flag, 'listen-only': flag, preview: flag, prepare: flag,
    workers: string, encoder: string, python: string, picture:string, candidate:flag
  }})
  const [lang, cut] = positionals
  if (positionals.length !== 2 || !['zh', 'en'].includes(lang) || !['short', 'full'].includes(cut))
    throw Error('Usage: node scripts/narrate.mjs <zh|en> <short|full> [--picture web-film|legacy] [--candidate | --listen-only | --preview] [--submit]')
  if (values.preview && values['listen-only']) throw Error('Choose listening or rehearsal')
  if (values.prepare && values.submit) throw Error('Preparation is offline')
  if (values.workers !== undefined && !/^(?:[1-9]|[12]\d|3[0-2])$/.test(values.workers))
    throw Error('Choose 1 to 32 capture workers')
  if (values.encoder !== undefined && !['x264', 'nvenc'].includes(values.encoder))
    throw Error('Choose x264 or nvenc')
  if (values.picture && !['web-film','legacy'].includes(values.picture))
    throw Error('Choose web-film or legacy as the picture provider')
  if (values.candidate && (values.preview || values['listen-only'] || values.prepare))
    throw Error('A candidate is a separate full-resolution screening')
  const argv = ['-X', 'utf8', 'scripts/'+cut+'_voice.py', lang]
  if (values.picture==='web-film') argv.push('--web-film')
  if (values.candidate) argv.push('--candidate')
  if (values.prepare) argv.push('--prepare')
  if (values.submit) argv.push('--record')
  if (values['listen-only']) argv.push('--audio-only')
  if (values.preview) argv.push('--preview')
  if (values.encoder === 'x264') argv.push('--software')
  return {python: values.python ?? (existsSync(local) ? local : 'python'), argv, workers: values.workers}
}

if (import.meta.main) {
  const {python, argv, workers} = command(process.argv.slice(2))
  const env = workers ? {...process.env, FILM_WORKERS: workers} : process.env
  const result = spawnSync(python, argv, {cwd: root, env, stdio: 'inherit', windowsHide: true})
  if (result.error) throw result.error
  process.exitCode = result.status ?? 1
}
