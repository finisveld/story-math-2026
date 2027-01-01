// The project produces its continuous score and aligned voice at 48 kHz.
// Preserve float32 through the shared mix and quantize only once in SoundFile.
import {readFileSync, writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {mixDialogue} from '@finisveld/web-film'

function samples(file) {
  const b = readFileSync(file)
  if (!b.length || b.length % 4) throw Error('Expected complete float32 samples')
  return new Float32Array(b.buffer,b.byteOffset,b.length/4)
}

const folder = process.argv[2]
const {pcm,peak} = mixDialogue(
  samples(join(folder,'music.f32')),samples(join(folder,'voice.f32')),
  {normalizePeak:.87}
)
writeFileSync(join(folder,'mix.f32'),pcm,{flag:'wx'})
console.log(peak)
