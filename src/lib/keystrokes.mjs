// Dry key impacts only. A spring and a quieter release on paper, a short
// filtered tap on glass. Fixed samples keep offline captures repeatable.
import {keystrokes,firstLength,noAt} from './epilogue.mjs'
export const rate=48000
function strike(glass){
  const samples=new Float32Array(glass?1920:4560)
  let seed=17,low=0
  for(let i=0;i<samples.length;i++){
    seed=(seed*16807)%2147483647
    const noise=2*seed/2147483647-1
    low+=(noise-low)*.28
    const t=i/rate
    const hit=(frequency,decay)=>Math.sin(t*frequency*Math.PI*2)*Math.exp(-decay*t)
    samples[i]=glass
      ?.13*(low*1.9+hit(1270,265)+.5*hit(640,155))*Math.exp(-155*t)
      :.155*((noise-low)*Math.exp(-280*t)+.62*hit(212,90)+.32*hit(2530,157)
        +low*Math.exp(-140*Math.abs(t-.023))+.14*hit(860,52))
  }
  return samples
}
export const impacts=[strike(false),strike(true)]
export function events(copy){
  return [false,true].flatMap(late=>keystrokes(copy,late)
    .filter(k=>k.char!==' '&&(!late||k.at<=noAt))
    .map(k=>({at:k.at+(late?firstLength:0),index:+late})))
}
export const fadeOut=firstLength+noAt+1200
export function musicGain(ms){
  const f=Math.max(0,Math.min(1,(fadeOut-ms)/2150))
  return f*f*(3-2*f)
}
