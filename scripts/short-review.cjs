// Range requests let a reviewer jump to a spoken line before the film downloads.
// Serve only the finished films and their captions, never the render directory.
const fs = require('node:fs')
const http = require('node:http')
const path = require('node:path')
const port = Number(process.argv[2] || 4418)
const out = path.resolve(__dirname, '../.renders')
const base = '/math-2026/'
const films = new Map([
  ['zh', ['short-zh','zh-Hans','2026 年的数学 · 短版']],
  ['en', ['short-en','en','Mathematics in 2026 · Short film']],
  ['zh/full', ['full-zh','zh-Hans','2026 年的数学 · 完整版']],
  ['en/full', ['full-en','en','Mathematics in 2026 · Full film']],
])
// Native controls lift a paused cue into the printed explanation on these
// shots. Anchor it in the clear margin or over the unlabelled part of the flow.
const placement = new Map([
  ['unit-distance','line:2%'],
  ['unit-reveal','line:2%'],
  ['kakeya','line:2%'],
  ['current','position:75% size:48%'],
])
function webCaptions(file,stem) {
  const [cut,lang]=stem.split('-')
  const mix=cut==='full'?'moss-full-'+lang:'moss-short-48/'+lang
  const timing=path.resolve(__dirname,'../.cache',mix,'timing.json')
  // A standalone MP4/SRT pair still plays without the local mix.
  let takes=[]
  try {
    const plan=JSON.parse(fs.readFileSync(timing,'utf8'))
    if(Array.isArray(plan?.takes))takes=plan.takes
  } catch(error) {
    if(error.code!=='ENOENT'&&!(error instanceof SyntaxError))throw error
  }
  const source=fs.readFileSync(file+'.srt','utf8')
  return 'WEBVTT\n\n'+source.replace(/^(\d\d):(\d\d):(\d\d),(\d{3}) --> (\d\d:\d\d:\d\d),(\d{3})/gm,
    (_,hours,minutes,seconds,ms,end,tail)=>{
      const start=Number(hours)*3600000+Number(minutes)*60000+Number(seconds)*1000+Number(ms)
      const shot=takes.find(t=>t.start<=start&&start<t.end)?.scene
      const layout=placement.get(shot)
      return hours+':'+minutes+':'+seconds+'.'+ms+' --> '+end+'.'+tail+(layout?' '+layout:'')
    })
}
// Portrait playback leaves room for captions below the picture. Restore each
// cue's original WebVTT settings when the viewer turns the screen back.
function fitCaptions() {
  const video=document.querySelector('video'),track=video.querySelector('track')
  const settings=new WeakMap()
  function fit() {
    const w=video.clientWidth,h=video.clientHeight
    if(!h||!track.track.cues)return
    const pictureHeight=w*9/16
    const below={snapToLines:false,line:Math.min(78,52+50*pictureHeight/h),position:50,size:96}
    for(const cue of track.track.cues) {
      const {snapToLines,line,position,size}=cue
      if(!settings.has(cue))settings.set(cue,{snapToLines,line,position,size})
      Object.assign(cue,w<=h?below:settings.get(cue))
    }
  }
  track.addEventListener('load',fit)
  video.textTracks.addEventListener('change',fit)
  new ResizeObserver(fit).observe(video)
}
const server = http.createServer((req,res) => {
  function stop(code) { res.writeHead(code); res.end() }
  if (!['HEAD','GET'].includes(req.method)) return stop(405)
  const pathname = new URL(req.url,'http://127.0.0.1').pathname
  const match = /^\/math-2026\/((?:zh|en)(?:\/full)?)\/(movie\.mp4|subtitles\.vtt)?$/.exec(pathname)
  if (!match) return stop(404)
  const [,edition,asset] = match
  const [stem,lang,title] = films.get(edition)
  const file = path.join(out,'math-2026-'+stem+'-moss')
  if (!fs.existsSync(file+'.mp4') || !fs.existsSync(file+'.srt')) return stop(404)
  res.setHeader('Cache-Control','private, no-store')
  res.setHeader('Cross-Origin-Resource-Policy','same-origin')
  res.setHeader('X-Content-Type-Options','nosniff')
  if (asset === 'movie.mp4') {
    const size=fs.statSync(file+'.mp4').size
    let start=0, end=size-1
    res.setHeader('Content-Type','video/mp4')
    res.setHeader('Accept-Ranges','bytes')
    if (req.headers.range) {
      const parts=/^bytes=(\d*)-(\d*)$/.exec(req.headers.range)
      if (parts && parts[1]) {
        start=Number(parts[1])
        if (parts[2]) end=Math.min(Number(parts[2]),size-1)
      } else if (parts && parts[2]) start=Math.max(0,size-Number(parts[2]))
      else start=size
      if (start>=size || start>end) {
        res.setHeader('Content-Range','bytes */'+size)
        return stop(416)
      }
      res.statusCode=206
      res.setHeader('Content-Range','bytes '+start+'-'+end+'/'+size)
    }
    res.setHeader('Content-Length',end-start+1)
    if (req.method==='HEAD') return res.end()
    const video=fs.createReadStream(file+'.mp4',{start,end})
    res.on('close',()=>video.destroy())
    video.on('error',()=>res.destroy())
    video.pipe(res)
    return
  }
  if (asset==='subtitles.vtt') {
    res.setHeader('Content-Type','text/vtt; charset=utf-8')
    return res.end(webCaptions(file,stem))
  }
  res.setHeader('Content-Type','text/html; charset=utf-8')
  res.end('<!doctype html><html lang="'+lang+'"><meta charset="utf-8">'+
    '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">'+
    '<title>'+title+'</title><style>body{margin:0;background:#080e1d}video{display:block;width:100%;height:100dvh}'+
    'video::cue{font-size:max(14px,min(1.95vw,3.46vh));background-color:rgba(7,15,33,.9)}'+
    '@media(orientation:portrait){video::cue{font-size:clamp(16px,4vw,3vh)}}</style>'+
    '<video controls playsinline preload="auto" src="movie.mp4" aria-label="'+title+'">'+
    '<track kind="subtitles" src="subtitles.vtt" srclang="'+lang+'"></video>'+
    '<script>('+fitCaptions.toString()+')()</script></html>')
})
server.listen(port,'127.0.0.1',()=>{
  for(const lang of films.keys())console.log('http://127.0.0.1:'+port+base+lang+'/')
})
