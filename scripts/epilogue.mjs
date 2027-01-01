// Render only the shared ending, using the same projection and sound as
// the reader. Includes the silent Story mark. Stop before the credits.
import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import {spawn,execFileSync} from 'node:child_process'
import {once} from 'node:events'
import {writeFileSync,unlinkSync,renameSync,mkdirSync} from 'node:fs'
import {firstLength,lastLength} from '../src/lib/epilogue.mjs'
import {fadeOut} from '../src/lib/keystrokes.mjs'
import profile from './film-profile.cjs'
const {pageOptions,scaleArg,checkFrame,preview,width,height}=profile()
const chrome=process.env.BROWSER_PATH
const browser=await chromium.launch({channel:chrome?undefined:'chrome',executablePath:chrome,args:[scaleArg,'--disable-gpu','--hide-scrollbars','--disable-smooth-scrolling']})
const fps=30
async function render(lang){
  const page=await browser.newPage(pageOptions)
  const src=resolve('.renders/math-2026-short'+(lang==='en'?'-en':'')+'.html')
  const out=(preview?'.cache/':'.renders/')+'math-2026-epilogue-'+lang
  await page.goto(pathToFileURL(src).href+'?studio&film')
  const [start,change,end]=await page.evaluate(async()=>{
    await document.fonts.ready
    await window.mathDirectorFrame(0)
    const {cues,duration}=window.mathTiming()
    return [cues.at(-2).ms,cues.at(-1).ms,duration]
  })
  if(change-start!==firstLength||end-change!==lastLength)throw Error('Check epilogue timing')
  const session=await page.context().newCDPSession(page)
  mkdirSync('.cache',{recursive:true})
  const temp='.cache/epilogue-'+lang+'-'+height+'p'
  const keys=temp+'.f32'
  writeFileSync(keys,execFileSync(process.execPath,['scripts/ending-sound.mjs',lang],{maxBuffer:8000000}))
  const ff=spawn('ffmpeg',['-hide_banner','-loglevel','error','-y','-f','image2pipe','-framerate',String(fps),'-vcodec','mjpeg','-i','pipe:0',
    '-ss','90','-t','25','-i','src/assets/workbooks.mp3','-f','f32le','-ar','48000','-ac','1','-i',keys,
    '-filter_complex','[1:a]volume=0.6,afade=t=in:d=0.38,afade=t=out:st='+((fadeOut-2150)/1000)+':d=2.15[p];[p][2:a]amix=inputs=2:normalize=0[a]',
    '-map','0:v','-map','[a]','-vf','scale=in_range=pc:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p,'+
      'setparams=range=limited:color_primaries=bt709:color_trc=bt709:colorspace=bt709',
    '-c:v','libx264','-crf','16','-preset','veryfast','-threads','5','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',
    '-c:a','aac','-b:a','192k','-ar','48000','-movflags','+faststart',temp+'.mp4'],{stdio:['pipe','inherit','inherit'],windowsHide:true})
  const done=once(ff,'close')
  for(let n=0;n<(end-start)*fps/1000;n++){
    const t=start+n*1000/fps
    await page.evaluate(ms=>window.mathDirectorFrame(ms),t)
    const {data:jpg}=await session.send('Page.captureScreenshot',{format:'jpeg',quality:96})
    if(!ff.stdin.write(checkFrame(Buffer.from(jpg,'base64'))))await once(ff.stdin,'drain')
  }
  ff.stdin.end()
  if((await done)[0]!==0)throw Error('FFmpeg failed for '+out)
  unlinkSync(keys)
  const {streams:[video]}=JSON.parse(execFileSync('ffprobe',['-v','error','-select_streams','v:0',
    '-show_entries','stream=width,height,nb_frames,r_frame_rate,color_range,color_space,color_transfer,color_primaries','-of','json',temp+'.mp4']))
  if(video.color_range!=='tv'||[video.color_space,video.color_transfer,video.color_primaries].some(x=>x!=='bt709'))
    throw Error('Check the epilogue color tags')
  if(video.width!==width||video.height!==height||video.r_frame_rate!==fps+'/1'||
      Number(video.nb_frames)!==(end-start)*fps/1000) throw Error('Check epilogue size and frame count')
  renameSync(temp+'.mp4',out+'.mp4')
  console.log(out+'.mp4')
  await page.close()
}
try{for(const lang of ['zh','en'])await render(lang)}
finally{await browser.close()}
