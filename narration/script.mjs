import scenes from './scenes.json' with {type:'json'}
import en from './en.json' with {type:'json'}
import zh from './zh-Hans.json' with {type:'json'}

export const scripts = {en, zh}
export function voiceFor(page, full) {
  return full ? page.voice : page.shortVoice ?? page.voice
}

export function spoken(language, cut) {
  if (!['zh','en'].includes(language) || !['full','short'].includes(cut)) throw Error('Unknown narration edition')
  const full = cut === 'full'
  return scenes.filter(s => full || s.shared)
    .flatMap(({id}) => voiceFor(scripts[language][id], full)).join('\n\n') + '\n'
}

if (import.meta.main) {
  const {mkdirSync, writeFileSync} = await import('node:fs')
  const {join} = await import('node:path')
  const output = process.argv[2] || '.renders/narration'
  mkdirSync(output, {recursive:true})
  for (const language of Object.keys(scripts)) for (const cut of ['short','full']) {
    const file = join(output, language + '-' + cut + '.txt')
    writeFileSync(file, spoken(language, cut))
    console.log(file)
  }
}
