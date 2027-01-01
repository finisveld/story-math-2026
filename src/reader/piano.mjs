// Use the existing score element as the single mute, autoplay and visibility
// authority. The silent studio has neither a transport nor a second player.
export function pianoCues(bed,piano){
  let previous='',cue='',fade=0,level=0,lastTime=0,active=false
  const volume=bed.volume
  let master=1
  function mix(v){
    level=v
    bed.volume=master*volume*Math.cos(v*Math.PI*.5)
    piano.volume=master*volume*Math.sin(v*Math.PI*.5)
  }
  function cross(target){
    cancelAnimationFrame(fade)
    const start=performance.now(),from=level
    function step(t){
      const f=Math.min(1,Math.max(0,(t-start)/1400))
      mix(from+(target-from)*f)
      if(f<1)fade=requestAnimationFrame(step)
      else if(!target)piano.pause()
    }
    fade=requestAnimationFrame(step)
  }
  function stop(){
    cancelAnimationFrame(fade)
    piano.pause()
    mix(0)
  }
  function play(){
    if(!active||!cue||bed.paused||bed.muted||document.hidden)return
    piano.currentTime=lastTime
    const requested=cue
    piano.play().then(()=>{
      if(!active||bed.paused||document.hidden)stop()
      else if(requested===cue)cross(1)
    },stop)
  }
  function leave(){
    previous=cue=''
    active=false
    if(level>0)cross(0)
    else stop()
  }
  function frame({id}){
    if(id===previous)return
    previous=id
    if(id==='unit-distance'||id==='unity'){
      cue=id
      active=true
      lastTime=id==='unity'?49:0
      play()
    }else if(cue==='unit-distance'&&!['unit-distance-detail','unit-reveal'].includes(id))leave()
    else if(cue==='unity'&&!['letter','calendar','last-line','year-2027'].includes(id))leave()
  }
  bed.addEventListener('pause',()=>{if(!bed.paused)return;lastTime=piano.currentTime;stop()})
  bed.addEventListener('playing',play)
  piano.addEventListener('ended',leave)
  piano.addEventListener('error',stop)
  mix(0)
  return {frame,leave,gain(value){if(master!==value){master=value;mix(level)}}}
}
