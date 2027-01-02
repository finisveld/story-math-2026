import {createHash,randomUUID} from 'node:crypto'
import {execFile} from 'node:child_process'
import {promisify} from 'node:util'
import {existsSync,readFileSync,renameSync,rmSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {edition} from '../src/edition.mjs'
import {authoredLength} from '../src/director/projection.mjs'
import {validateEdits} from '../src/director/edits.mjs'

export const sources=[
  'src/edition.mjs','narration/scenes.json','src/lib/epilogue.mjs',
  'src/director/projection.mjs','src/director/timing.json'
]

// Build the saved edit and check its portable clock before Studio exports a
// preview. The full film:prepare review still requires the approved cut.
export async function prepareStudio(root,signal){
  const env={...process.env,NODE_ENV:'production',MATH_READERS:'.web-film/editions',
    ASTRO_TELEMETRY_DISABLED:'1',ASTRO_DISABLE_UPDATE_CHECK:'true'}
  for(const args of [
    ['node_modules/astro/bin/astro.mjs','build','--outDir','.web-film/dist'],
    ['scripts/portable.mjs','.web-film/dist',env.MATH_READERS],
    ['checks/live-studio.mjs','--portable']
  ]){
    signal?.throwIfAborted()
    await promisify(execFile)(process.execPath,args,{cwd:root,env,signal,windowsHide:true})
  }
}

// Use the same source lengths as the page without building or launching Chrome.
function authoredScenes(short){
  const lengths=new Map()
  for(const {id,duration} of edition(!short)){
    lengths.set(id,authoredLength(id,duration,short))
    if(id==='unit-distance'||id==='papers'){
      const detail=id+'-detail'
      lengths.set(detail,authoredLength(detail,undefined,short))
    }
  }
  return lengths
}

const digest=bytes=>createHash('sha256').update(bytes).digest('hex')
export function studioTiming(file,cut){
  const short=cut==='short'
  const base=authoredScenes(short)
  const getRevision=()=>digest(readFileSync(file))
  function currentClock(){
    const overlay=validateEdits(JSON.parse(readFileSync(file,'utf8'))[cut],base,short)
    const cues=[]
    let duration=0
    for(const [id,original] of base){
      const {hold,travel}=overlay[id]??original
      cues.push({id,ms:duration})
      duration+=hold+travel
    }
    return {cues,duration}
  }
  async function save(edits,expected){
    const text=readFileSync(file,'utf8')
    if(digest(text)!==expected)throw Error('Timing changed on disk. Reload Studio before saving.')
    const record=JSON.parse(text)
    const overlay=validateEdits(record[cut],base,short)
    for(const [id,patch] of Object.entries(validateEdits(edits,base,short))){
      const original=base.get(id)
      if(patch.hold===original.hold&&patch.travel===original.travel)delete overlay[id]
      else overlay[id]=patch
    }
    record[cut]=overlay
    const next=JSON.stringify(record,null,2)+'\n'
    if(next===text)return expected
    const temp=file+'.'+randomUUID()+'.tmp'
    try{
      writeFileSync(temp,next,{flag:'wx',flush:true})
      if(getRevision()!==expected)throw Error('Timing changed during save. Reload Studio.')
      renameSync(temp,file)
    }finally{rmSync(temp,{force:true})}
    return digest(next)
  }
  return {getRevision,currentClock,save}
}

export function studioAudio(root,lang,cut,clock,matchesAudioClock){
  const base=resolve(root,'.cache','moss-full-'+lang)
  const candidates=process.env.MATH_AUDIO?[resolve(process.env.MATH_AUDIO)]:
    cut==='full'?[resolve(base,'audio'),base]:[]
  for(const folder of candidates){
    const file=resolve(folder,'mix.wav')
    const timing=resolve(folder,'timing.json')
    if(!existsSync(file)||!existsSync(timing))continue
    const recording=JSON.parse(readFileSync(timing,'utf8'))
    if(matchesAudioClock(recording,clock,false))return [{file,label:'Mix'}]
  }
  return []
}
