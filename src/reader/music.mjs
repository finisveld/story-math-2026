// Keep the reader usable with blocked autoplay, missing storage or an interrupted play request.
export function music(audio,button,muted=false){
  const setting='finisveld:math-2026:score', transferKey=setting+':position'
  const en=document.documentElement?.lang==='en'
  const status=document.querySelector('#music-state')
  const prompt=document.querySelector('#sound-start')
  let enabled=true, localOnly=false, leaving=false
  let waitingForGesture=audio.preload==='none'
  let phase='idle', pending=null, resumeAt=null

  function readSetting(){
    // Don't undo a switch that couldn't be saved when returning from the page cache.
    if(localOnly)return
    try{enabled=localStorage.getItem(setting)!=='off'}catch{}
  }
  function validTime(time){
    return Number.isFinite(time) && time>=0 &&
      !(Number.isFinite(audio.duration) && audio.duration>0 && time>=audio.duration)
  }
  function seek(){
    if(resumeAt===null)return
    if(!validTime(resumeAt)){resumeAt=null;return}
    // Some players throw or ignore a seek until metadata is available.
    try{
      const before=audio.currentTime
      audio.currentTime=resumeAt
      if(audio.currentTime===resumeAt || audio.currentTime!==before)resumeAt=null
    }catch{}
  }
  function readPosition(){
    try{
      const raw=sessionStorage.getItem(transferKey)
      if(raw===null)return
      sessionStorage.removeItem(transferKey)
      const mark=JSON.parse(raw)
      if(!Number.isFinite(mark?.at) || mark.at<0 || !validTime(mark.time))return
      const age=Date.now()-mark.at
      if(age>=0 && age<30000){resumeAt=mark.time;seek()}
    }catch{}
  }

  const allowed=()=>enabled && !leaving && !document.hidden
  function reflect(){
    const state=!enabled?(en?'Off':'已关闭'):phase==='error'?(en?'Unavailable':'播放失败'):
      phase==='playing' && allowed() && !audio.paused?(en?'Playing':'播放中'):(en?'Tap to play':'点按页面播放')
    if(status&&status.textContent!==state)status.textContent=state
    if(prompt)prompt.hidden=!(phase==='blocked'&&allowed()&&!pending)
    button.setAttribute('aria-checked',String(enabled))
    button.setAttribute('aria-label',(en?'Music · ':'背景音乐 · ')+state)
  }
  function stopped(){
    pending=null
    if(phase==='playing')phase='idle'
    reflect()
  }
  function stop(){
    const shouldPause=pending || !audio.paused
    stopped()
    if(shouldPause)audio.pause()
  }
  function guard(){
    if(allowed() && phase!=='blocked' && phase!=='error')return true
    stop()
    return false
  }
  function playing(){
    if(!guard() || audio.paused)return
    pending=null
    seek()
    resumeAt=null
    phase='playing'
    reflect()
  }
  function mediaError(){
    phase='error'
    stop()
  }
  function sync(source='auto'){
    if(!allowed()){stop();return}
    // A hosted reader should not fetch the score before the first gesture.
    if(source!=='auto')waitingForGesture=false
    if(waitingForGesture){reflect();return}
    if(pending)return
    if(audio.error)phase='error'
    const retry=phase==='error'
    // Page gestures can unlock autoplay. Only switching back on retries a failed file.
    if((retry && source!=='switch') || (phase==='blocked' && source==='auto')){stop();return}
    if(!retry && !audio.paused){reflect();return}
    phase='idle'
    if(retry && audio.load){
      try{
        resumeAt??=audio.currentTime
        audio.load()
        seek()
      }catch{mediaError();return}
    }
    // paused can turn false before playback actually starts. Only a current
    // play promise or the playing event confirms playback, never the play event.
    const ticket={}
    pending=ticket
    reflect()
    function settle(ok,error){
      // Even obsolete requests must respect a subsequent stop, but must not
      // touch a newer request that is still allowed to play.
      if(!guard() || pending!==ticket)return
      pending=null
      if(ok){playing();return}
      if(!audio.error && error?.name==='NotAllowedError'){phase='blocked';stop()}
      else mediaError()
    }
    try{
      const request=audio.play()
      if(request?.then)Promise.resolve(request).then(()=>settle(true),err=>settle(false,err))
      else if(pending===ticket)pending=null // Legacy media relies on playing.
    }catch(err){settle(false,err)}
  }

  audio.volume=.46
  prompt?.addEventListener('click',()=>sync('gesture'))
  button.addEventListener('click',()=>{
    enabled=!enabled
    try{localStorage.setItem(setting,enabled?'on':'off');localOnly=false}catch{localOnly=true}
    sync('switch')
  })
  let clickSource=null
  function unlock(type,e){
    if(e.isTrusted===false || prompt?.contains(e.target) || button.contains(e.target) || e.target?.closest?.('#cut') ||
       e.ctrlKey || e.metaKey || e.altKey || e.repeat || e.button>0 ||
       (type==='pointerup' && e.isPrimary===false) ||
       ['Tab','Escape','Shift','Control','Alt','Meta'].includes(e.key))return
    // A rejection can settle between pointerup/keydown and its generated click.
    const source=clickSource
    clickSource=null
    if(type==='click' && source && (source.target===e.target ||
       (source.pointerId!=null && source.pointerId===e.pointerId)))return
    if(!allowed() || pending || !audio.paused || phase==='error')return
    if(type==='pointerup' || (type==='keydown' && (e.key==='Enter' || e.key===' '))){
      clickSource={target:e.target,pointerId:e.pointerId}
    }
    sync('gesture')
  }
  for(const type of ['click','keydown','pointerup'])document.addEventListener(type,e=>unlock(type,e),true)
  audio.addEventListener('loadedmetadata',seek)
  audio.addEventListener('play',guard)
  audio.addEventListener('playing',playing)
  // A queued pause may arrive after the next play() has already unpaused.
  audio.addEventListener('pause',()=>{if(audio.paused)stopped()})
  audio.addEventListener('ended',()=>{if(audio.ended || audio.paused)stopped()})
  audio.addEventListener('error',mediaError)
  document.addEventListener('visibilitychange',()=>sync())
  window.addEventListener('pagehide',()=>{leaving=true;stop()})
  window.addEventListener('pageshow',e=>{
    if(e.persisted){leaving=false;readSetting();readPosition()}
    sync()
  })
  window.addEventListener('storage',e=>{
    if(e.key!==setting)return
    enabled=e.newValue!=='off'
    sync()
  })
  readSetting()
  if(muted)enabled=false
  readPosition()
  sync()
  return {transfer(){
    leaving=true
    stop()
    try{
      const time=resumeAt??audio.currentTime
      if(validTime(time))sessionStorage.setItem(transferKey,JSON.stringify({time,at:Date.now()}))
      else sessionStorage.removeItem(transferKey)
    }catch{}
    return enabled
  }}
}
