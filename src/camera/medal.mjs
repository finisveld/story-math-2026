import {framing} from '../medal/framing.mjs'
import {formation} from '../medal/formation.mjs'
import {ease} from './track.mjs'
import {node,write,drawing,iris,reveal,pine,dark,gold,rust} from './stage.mjs'

export function medal({a,b,stock,svg}){
  const figure=s=>s.querySelector('figure svg')
  const left=drawing(figure(a)),right=drawing(figure(b))
  figure(a).style.opacity=figure(b).style.opacity=0
  const defs=node('defs',{},svg)
  const sheet=node('g',{id:'coins',fill:'none',stroke:'currentColor','stroke-width':1.5},defs)
  const mask=node('circle',{},node('clipPath',{id:'coin-pool'},defs))
  const group=node('g',{'data-coins':''},svg)
  node('use',{href:'#coins',color:pine},group)
  node('use',{href:'#coins',color:gold,'clip-path':'url(#coin-pool)'},group)
  const text=b.querySelector('.words').getBoundingClientRect()
  const gap=({x,y,scale})=>Math.max(x+15*scale-text.right,y+68*scale-text.bottom)
  const room=Math.max(1,Math.min(58,gap(right)*.93))
  const base=node('g',{},sheet)
  const center=node('circle',{},base),centerRing=node('circle',{'stroke-width':.65},base)
  const pin=node('circle',{r:2.5},base)
  const columns=Array.from({length:6},()=>{
    const g=node('g',{},sheet)
    const border=node('rect',{},g)
    const ring=node('circle',{'stroke-width':.65},g)
    const dot=node('circle',{r:2.5},g)
    const bars=Array.from({length:7},(_,i)=>node('rect',{x:-15,y:54-20*i,height:12,stroke:'none'},g))
    return {g,border,ring,dot,bars}
  })
  const diameter=node('path',{d:'M92 146h196','stroke-dasharray':'3 4'},sheet)
  return t=>{
    const v=formation(t)
    const {x:cx,y:cy,scale}=framing(left,right,{width:innerWidth,height:innerHeight},t)
    write(sheet,{transform:'translate('+cx+' '+cy+') scale('+scale+')'})
    write(diameter,{opacity:v.ruleOpacity})
    write(base,{opacity:v.core.opacity,stroke:rust,transform:'translate('+v.core.x+' '+v.core.y+')'})
    write(center,{r:v.core.r})
    write(centerRing,{r:v.core.r*44/49})
    write(pin,{fill:rust})
    v.pieces.forEach(({x,y,width,height,rx,bars,innerOpacity,dotOpacity},i)=>{
      const c=columns[i]
      write(c.g,{transform:'translate('+x+' '+y+')'})
      write(c.border,{x:-width/2,y:-height/2,width,height,rx})
      write(c.ring,{r:Math.max(0,width/2-5),opacity:innerOpacity})
      write(c.dot,{fill:'currentColor',opacity:dotOpacity})
      bars.forEach((size,j)=>write(c.bars[j],{width:b.classList.contains('in-focus')?0:30*size,fill:'currentColor'}))
    })
    const x=cx+190*scale,y=cy+146*scale
    write(mask,{cx:x,cy:y,r:iris(stock,dark,x,y,ease(t,.19,.67))})
    const ready=ease(gap({x:cx,y:cy,scale}),Math.min(16,room*.3),room)
    for(const selector of ['.words','figcaption']){
      reveal(a.querySelector(selector),1-ease(t,.01,.21),-54)
      reveal(b.querySelector(selector),ease(t,.77,.975)*ready,0)
    }
  }
}
