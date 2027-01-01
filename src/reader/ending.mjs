import {Lens} from '../film/lens.mjs'
import {firstLength,lastLength,isClosing} from '../lib/epilogue.mjs'
import {clamp} from '../camera/track.mjs'

// The reader scrubs the same local time as the screening. On the final
// page the last viewport belongs to the natural scroll into the sources.
export function endingPages(paint){
  const lenses=new Map()
  const pages=[...document.querySelectorAll('section.closing')]
  let active,range,starts
  function measure(rows){
    const [a,b]=pages
    const total=rows.reduce((ms,row)=>ms+row.hold+row.travel,0)
    range=[a.offsetTop,b.offsetTop,b.offsetTop+b.offsetHeight-b.firstElementChild.offsetHeight]
    starts=[total-lastLength-firstLength,total-lastLength]
    active=null
  }
  function draw(id,ms){
    if(active?.id===id&&ms===active.ms)return
    const canvas=document.querySelector('#'+id+' canvas')
    if(!lenses.has(id))lenses.set(id,new Lens(canvas,document.documentElement.lang==='en',{}))
    const v=lenses.get(id),scale=Math.min(devicePixelRatio,2)
    v.resize(Math.round(innerWidth*scale),Math.round(innerHeight*scale))
    paint(v,id,ms)
    active={id,ms}
  }
  function at(y){
    const [first,last,end]=range
    if(y<first-1||y>end+1)return null
    const late=y>=last-.5
    const ms=late?lastLength*clamp((y-last)/(end-last)):firstLength*clamp((y-first)/(last-first))
    return {id:late?'year-2027':'last-line',ms,clock:starts[+late]+ms}
  }
  function read(hit,y){
    const id=hit?.row.id
    if(isClosing(id))draw(id,id==='last-line'?hit.t*firstLength:at(y)?.ms??lastLength)
    else if(hit?.next?.id==='last-line')draw('last-line',0)
  }
  function position(id,ms){
    const i=Number(id==='year-2027')
    return range[i]+(range[i+1]-range[i])*ms/(i?lastLength:firstLength)
  }
  return {read,measure,draw,at,position}
}
