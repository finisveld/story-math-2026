import {events,impacts,musicGain,rate} from '../lib/keystrokes.mjs'
import {firstLength} from '../lib/epilogue.mjs'

// Never queue sounds ahead of the picture. Seeks and reverse scroll stay quiet.
export function endingSound(copy,bed,piano){
  const strikes=events(copy)
  let context,buffers,previous=null
  function tap(index){
    if(!window.AudioContext||document.hidden||bed.paused||bed.muted)return
    if(!context){
      context=new AudioContext()
      buffers=impacts.map(samples=>{
        const buffer=context.createBuffer(1,samples.length,rate)
        buffer.copyToChannel(samples,0)
        return buffer
      })
    }
    const source=context.createBufferSource()
    source.buffer=buffers[index]
    source.connect(context.destination)
    source.start()
  }
  return cue=>{
    const ms=cue?cue.ms+(cue.id==='year-2027'?firstLength:0):null
    if(ms===previous)return
    piano.gain(ms===null?1:musicGain(ms))
    if(previous!==null&&ms>previous&&ms-previous<140){
      const key=strikes.findLast(k=>previous<k.at&&k.at<=ms)
      // A browser can allow the soundtrack while blocking Web Audio.
      if(key)try{tap(key.index)}catch{ /* Keep the picture running. */ }
    }
    previous=ms
  }
}
