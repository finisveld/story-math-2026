import {mix,ease} from './track.mjs'
export const ns='http://www.w3.org/2000/svg'
export const node=(name,attrs={},parent)=>{
  const el=document.createElementNS(ns,name)
  write(el,attrs)
  parent?.append(el)
  return el
}
export function write(el,attributes){
  for(const [name,value] of Object.entries(attributes))el.setAttribute(name,value)
}
export function rect(el){
  const {x,y,width:w,height:h}=el.getBoundingClientRect()
  return {x,y,w,h,cx:x+w/2,cy:y+h/2}
}
export function drawing(el){
  const {x,y,w,h}=rect(el)
  const scale=Math.min(w/380,h/292)
  return {x:x+(w-scale*380)/2,y:y+(h-scale*292)/2,scale}
}
export function reveal(el,t,dy=24,dx=0){
  el.style.opacity=t
  el.style.transform='translate('+dx*(1-t)+'px,'+dy*(1-t)+'px)'
}
export const chalk='#f5f9ff', glow='#daff70', paper='#f4f7fd'
export const rust='#1647c0', gold='#ffda80', pine='#111d36', blue='#123ba3', dark='#0b1e45'
export function tint(a,b,t){
  const channels=[1,3,5].map(i=>Math.round(mix(parseInt(a.slice(i,i+2),16),parseInt(b.slice(i,i+2),16),t)))
  return 'rgb('+channels.join(',')+')'
}
export function iris(layer,color,x,y,t){
  const r=Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y))+2
  layer.style.background=color
  layer.style.clipPath='circle('+r*t+'px at '+x+'px '+y+'px)'
  return r*t
}
// Position a glyph at the place it occupied in the printed line. Only the
// temporary visual copy moves. Text in the document keeps its natural size.
export function carrier(host,el){
  const r=rect(el),font=getComputedStyle(el)
  const copy=document.createElement('span')
  copy.textContent=el.textContent
  Object.assign(copy.style,{position:'absolute',fontFamily:font.fontFamily,fontStyle:font.fontStyle,
    fontSize:font.fontSize,fontWeight:font.fontWeight,lineHeight:font.lineHeight,
    color:font.color,letterSpacing:font.letterSpacing,whiteSpace:'pre',transformOrigin:'center',
    top:r.y+'px',left:r.x+'px',width:r.w+'px',height:r.h+'px'})
  host.append(copy)
  el.style.opacity=0
  function at(x,y,scale=1,opacity=1){
    copy.style.transform='translate('+(x-r.cx)+'px,'+(y-r.cy)+'px) scale('+scale+')'
    copy.style.opacity=opacity
  }
  return {r,copy,at}
}
export function exchange(host,source,target){
  const {r,copy,at}=carrier(host,source)
  const b=rect(target)
  const factor=parseFloat(getComputedStyle(target).fontSize)/parseFloat(getComputedStyle(source).fontSize)
  target.style.opacity=0
  return (t,arc=0,closeUp=1)=>{
    const k=ease(t,.04,.95)
    const center=Math.sin(Math.PI*k)**2
    const scale=mix(1,factor,k)
    at(mix(mix(r.cx,b.cx,k),innerWidth/2,center),
      mix(mix(r.cy,b.cy,k),innerHeight/2-arc,center),
      mix(scale,Math.min(innerWidth*.72/r.w,closeUp),center),1-ease(t,.85,1))
    target.style.opacity=ease(t,.85,1)
    return copy
  }
}
