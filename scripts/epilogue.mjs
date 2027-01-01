// Render only the shared ending, using the same projection and sound as
// the reader. Includes the silent Story mark. Stop before the credits.
import {execFileSync} from 'node:child_process'
import {writeFileSync,renameSync,mkdirSync,mkdtempSync,rmSync} from 'node:fs'
import {capture,reader} from './web-film-picture.mjs'
import {firstLength,lastLength} from '../src/lib/epilogue.mjs'
import {fadeOut} from '../src/lib/keystrokes.mjs'
const preview=process.argv.includes('--preview')
const quality=preview?'preview':'master'
async function render(lang){
  const film=await reader(lang+'-short',quality)
  const {width,height,fps,data:{clock:{cues,duration:end}}}=film
  const start=cues.at(-2).ms, change=cues.at(-1).ms
  const out=(preview?'.cache/':'.renders/')+'math-2026-epilogue-'+lang
  if(change-start!==firstLength||end-change!==lastLength)throw Error('Check epilogue timing')
  mkdirSync(preview?'.cache':'.renders',{recursive:true})
  const dir=mkdtempSync((preview?'.cache/':'.renders/')+'epilogue-')
  try {
    const temp=dir+'/episode'
    await capture(film,temp+'-picture.mp4',quality,'auto',film.shots.at(-2).start)
    const keys=temp+'.f32'
    writeFileSync(keys,execFileSync(process.execPath,['scripts/ending-sound.mjs',lang],{maxBuffer:8000000}))
    execFileSync('ffmpeg',['-hide_banner','-loglevel','error','-y','-i',temp+'-picture.mp4',
      '-ss','90','-t','25','-i','src/assets/workbooks.mp3','-f','f32le','-ar','48000','-ac','1','-i',keys,
      '-filter_complex','[1:a]volume=0.6,afade=t=in:d=0.38,afade=t=out:st='+((fadeOut-2150)/1000)+':d=2.15[p];[p][2:a]amix=inputs=2:normalize=0[a]',
      '-map','0:v','-map','[a]','-c:v','copy',
      '-c:a','aac','-b:a','192k','-ar','48000','-movflags','+faststart',temp+'.mp4'],{stdio:'inherit',windowsHide:true})
    const {streams:[video]}=JSON.parse(execFileSync('ffprobe',['-v','error','-select_streams','v:0',
      '-show_entries','stream=width,height,nb_frames,r_frame_rate,color_range,color_space,color_transfer,color_primaries','-of','json',temp+'.mp4']))
    if(video.color_range!=='tv'||[video.color_space,video.color_transfer,video.color_primaries].some(x=>x!=='bt709'))
      throw Error('Check the epilogue color tags')
    if(video.width!==width||video.height!==height||video.r_frame_rate!==fps+'/1'||
        Number(video.nb_frames)!==(end-start)*fps/1000) throw Error('Check epilogue size and frame count')
    renameSync(temp+'.mp4',out+'.mp4')
    console.log(out+'.mp4')
  } finally { rmSync(dir,{recursive:true,force:true}) }
}
for(const lang of ['zh','en'])await render(lang)
