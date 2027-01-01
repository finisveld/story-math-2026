import {Lens,ease} from './lens.mjs'
import {nameLanding} from '../reader/geometry-names.mjs'
import {copy} from './copy.mjs'
import {exams} from './trays.mjs'
import {desk,folio} from './desk.mjs'
import {archive} from './archive.mjs'
import {magazine} from './people.mjs'
import {critical,fluids,pointTables} from './review.mjs'
import {december} from './december.mjs'
import {pies} from './pies.mjs'
import {returns} from './returns.mjs'
import {capSet} from './cap-set.mjs'
import {notebooks} from './notebooks.mjs'
import {yearEnd} from './year-end.mjs'

const directions=new Map()
function track(render,ids){
  for(const id of ids.split(' '))directions.set(id,render)
}
track(pies,'words steps')
track(capSet,'cap')
track(returns,'seven stability censorship escape tensor-curve')
track(notebooks,'reciprocity')
track(yearEnd,'last-a last-b last-c last-d last-e last-f last-g last-h')
track(pointTables,'cohomology')
track(exams,'aime gold-review library beyond')
track(desk,'exam unity')
track(folio,'footnote shtuka')
track(magazine,'philadelphia honors more-awards')
track(critical,'critical')
track(fluids,'pressure')
track(december,'december sphere-four resolution abc adams periods beal powers-two tate avalanche')
track(archive,'unit-again names numbers needle-again dots board gas half-plane withdrawn')

// Illustrations are part of the article, including during a join. Only
// the two pages touching the playhead need a backing store.
export function theatre(en,pages){
  const plates=new Map(),active=new Map()
  const short=document.documentElement.dataset.length==='short'
  let score,stationary
  for(const section of pages){
    if(!directions.has(section.id))continue
    const canvas=document.createElement('canvas')
    canvas.className='scene-art'
    canvas.setAttribute('aria-hidden','true')
    const diagram=section.querySelector('figure')
    if(diagram)diagram.append(canvas)
    else{
      section.classList.add('engraved')
      section.querySelector('article').append(canvas)
    }
    plates.set(section.id,canvas)
  }

  function paint(row,fraction,alpha){
    const id=row.id,canvas=plates.get(id)
    if(!canvas)return
    const render=directions.get(id)
    let v=active.get(id)
    if(!v){
      v=new Lens(canvas,en,copy,render===pies||render===capSet)
      // The film camera uses a 2x backing store even for large illustration panels.
      const limit=document.documentElement.classList.contains('recording')?Infinity:1600
      const width=Math.max(720,Math.min(limit,Math.ceil(canvas.clientWidth*Math.min(devicePixelRatio,2)/16)*16))
      v.resize(width,width*9/16)
      active.set(id,v)
    }
    // Start the original curve clock only after the name has landed.
    const progress=id==='cohomology'?Math.max(0,(fraction*row.hold-nameLanding)/(row.hold-nameLanding)):fraction
    if(id==='cohomology'){
      const reveal=ease(progress,.03,.16)*alpha
      canvas.parentElement.style.setProperty('--tables',reveal)
      canvas.style.opacity=String(reveal)
    }else canvas.style.opacity=String(alpha)
    if(v.position===fraction)return
    const local=fraction*row.hold/1000
    if(id==='seven'){
      const reveal=stationary?1:ease(local,short?4.04:8.36,short?4.63:8.95)
      canvas.parentElement.style.setProperty('--answer-ink',String(reveal))
    }
    const u=render===pointTables?4.34+Math.min(1,progress/.79)*9.56:local
    render(v,{id,local:u,time:local+(render===archive?12:0),left:(1-fraction)*row.hold/1000,next:row.next,short,fraction})
    v.position=fraction
  }

  function release(id){
    const v=active.get(id)
    v.canvas.parentElement.style.removeProperty('--tables')
    v.canvas.width=0
    v.canvas.style.opacity='0'
    active.delete(id)
  }

  function measure(rows,reduced){
    for(const id of active.keys())release(id)
    score=new Map(rows.map((row,i)=>[row.id,{...row,next:rows[i+1]?.id}]))
    stationary=reduced?[...score.values()].filter(r=>plates.has(r.id)).map(row=>{
      const section=plates.get(row.id).closest('section')
      return {row,end:row.top+section.offsetHeight}
    }):null
  }

  function still(y){
    if(!stationary)return
    for(const {row,end} of stationary){
      if(end>y-innerHeight&&row.top<y+2*innerHeight){
        if(!active.has(row.id)){
          // Choose the tidal plot before the closing sky, even if the reflection runs longer.
          const still = row.id==='censorship' ? .88*(short?20040:56060)/row.hold : .88
          paint(row,still,1)
          active.get(row.id).stock.clear()
        }
      }else if(active.has(row.id))release(row.id)
    }
  }

  function draw({id,phase,fraction}){
    const row=score.get(id)
    const next=phase==='travel'?score.get(row.next):null
    for(const key of active.keys())if(key!==id&&key!==next?.id)release(key)
    paint(row,next?1:fraction,next?1-ease(fraction,.05,.45):1)
    if(next)paint(next,0,ease(fraction,.52,.94))
  }

  return {measure,draw,still}
}
