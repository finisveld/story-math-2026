import {ease,mix} from './track.mjs'
import {rect,node,write,carrier,exchange,rust,pine,blue,dark,glow,chalk,paper,iris,tint,reveal} from './stage.mjs'
import {desk} from '../wall/desk.mjs'
import {lattice,curve} from './geometry.mjs'

const words=el=>el.querySelector('.words')
const title=el=>el.querySelector('h2')
const diagram=el=>el.querySelector('figure svg')
const cap=el=>el.querySelector('figcaption')
function lift(el,t){ reveal(el,1-t,-innerHeight*.18) }
function enter(el,t){ reveal(el,t,innerHeight*.15) }

function handoff(a,b,flight,t,zoom){
  // Map exchange's .04–.95 travel to .132–.86 without moving the midpoint.
  // Fade both lines in place; keep the copy solid until it has stopped.
  const copy=flight((t-.045)/.9,0,zoom)
  const landed=ease(t,.79,.975)
  reveal(words(a),1-ease(t,.05,.22),0)
  reveal(words(b),landed,0)
  copy.style.opacity=1-landed
  return copy
}
function phrase({a,b,stage,stock}){
  const flight=exchange(stage,a.querySelector('.topic'),b.querySelector('.topic'))
  // The reprise can leave either the old page or the dark final question.
  const night=Number(a.querySelector('.dispatches[data-rolling]')?.style.getPropertyValue('--night'))||0
  return t=>{
    const copy=handoff(a,b,flight,t,3.2)
    if(a.id==='inbox'&&document.documentElement.classList.contains('screening')){
      // Keep the question legible until the borrowed words are large enough.
      reveal(words(a),1-ease(t,.21,.36),0)
    }
    if(b.classList.contains('blue')){
      const k=ease(t,.35,.65)
      stock.style.background=night>.5?tint('#0a1e43',blue,k):tint(paper,blue,k)
      if(night>0)copy.style.opacity*=ease(t,.08,.22)
      copy.style.color=night>.5||k>=.48?glow:pine
    }else copy.style.color=tint(pine,rust,ease(t,0,.26))
  }
}
function prime({a,b,stage,stock}){
  const flight=exchange(stage,a.querySelector('.two'),b.querySelector('.two'))
  const cells=Array.from(diagram(b).querySelectorAll('text'))
  const stagger=.06/Math.max(1,cells.length-1)
  return t=>{
    const copy=handoff(a,b,flight,t,Math.min(10,innerHeight*.46/parseFloat(getComputedStyle(a.querySelector('.two')).fontSize)))
    const k=ease(t,.36,.64)
    stock.style.background=tint(blue,paper,k)
    copy.style.color=k<.48?chalk:rust
    for(let i=0;i<cells.length;i++){
      const k=ease(t,.86+stagger*i,.94+stagger*i)
      cells[i].style.opacity=k*Number(cells[i].getAttribute('opacity'))
    }
    enter(cap(b),ease(t,.9,1))
  }
}
function year({a,b,stock,svg}){
  // Both dates are on one continuous canvas until the 2027 handoff.
  if(a.id==='last-line')return ()=>{words(b).style.opacity='0'}
  const head=title(b),label=b.querySelector('small')
  const zero=rect(b.querySelector('.zero'))
  const anchor=a.querySelector('blockquote .rule')??a.querySelector('small .rule')??title(a)
  const ring=node('circle',{fill:'none','stroke-width':2},svg)
  const from=rect(anchor)
  const cx=from.cx,cy=from.cy
  const endX=zero.cx,endY=zero.cy
  head.style.transformOrigin=(endX-rect(head).x)+'px '+(endY-rect(head).y)+'px'
  return t=>{
    const k=ease(t,.04,.67)
    const x=mix(cx,endX,k),y=mix(cy,endY,k)
    const open=ease(t,.29,.82)
    iris(stock,blue,x,y,open)
    lift(words(a),ease(t,.02,.4))
    write(ring,{cx:x,cy:y,r:mix(3,zero.w*.43,ease(t,.14,.76)),stroke:tint(rust,'#c2dbff',open),opacity:ease(t,.03,.21)*(1-ease(t,.53,.78))})
    head.style.transform='translate('+(x-endX)+'px,'+(y-endY)+'px) scale('+mix(.18,1,ease(t,.29,.96))+')'
    head.style.opacity=ease(t,.42,.7)
    label.style.opacity=ease(t,.61,.93)
  }
}
function archive({a,b,svg,stock}){
  const last=rect(a.querySelector('figure svg g:last-child rect'))
  const page=node('rect',{stroke:'#ffda80'},svg)
  const date=node('text',{'text-anchor':'middle',fill:rust,'font-family':'Times New Roman'},svg)
  // The earlier publication is a discovery inside the archive.
  date.textContent=b.id==='gold-review'?'35 / 42':'2025.12'
  const width=Math.min(innerWidth*.65,innerHeight*.52)
  const out=Math.max(innerWidth*1.06,innerHeight*.78)
  return t=>{
    const center=ease(t,.02,.54),open=ease(t,.52,.92)
    const w=mix(mix(last.w,width,center),out,open)
    const h=mix(last.h,width*Math.SQRT2,center)+(out-width)*Math.SQRT2*open
    const x=mix(last.cx,innerWidth/2,center),y=mix(last.cy,innerHeight/2,center)
    const fill=ease(t,.04,.35),end=ease(t,.82,.98)
    write(page,{x:x-w/2,y:y-h/2,width:w,height:h,fill:tint(dark,'#dcebff',fill),opacity:1-end})
    write(date,{x,y:y+w*.083,'font-size':w*.29,opacity:ease(t,.22,.45)*(1-ease(t,.54,.79))})
    stock.style.opacity=1-ease(t,.72,.89)
    a.firstElementChild.style.opacity=1-ease(t,.04,.27)
    enter(words(b),ease(t,.73,.97))
  }
}
function date({a,b,stock,svg,stage}){
  const source=carrier(stage,a.querySelector('.six'))
  const digit=source.r, mark=rect(b.querySelector('.rule'))
  const dot=node('circle',{fill:rust},svg)
  const x0=digit.cx,y0=digit.cy+.14*digit.h
  return t=>{
    const u=ease(t,.1,.91)
    const x=mix(x0,mark.cx,u),y=mix(y0,mark.cy,u)
    iris(stock,blue,x,y,1-ease(t,.21,.83))
    lift(words(a),ease(t,.02,.41))
    const scale=1-ease(t,.19,.8)
    source.at(x,y-.14*digit.h*scale,scale,1-ease(t,.47,.69))
    // The new dateline is printed outside the retreating pool of ink.
    reveal(words(b),ease(t,.61,.95),0)
    write(dot,{cx:x,cy:y,r:mix(4,12,Math.sin(t*Math.PI)),fill:tint('#c2dbff',rust,u),opacity:ease(t,0,.16)*(1-ease(t,.77,.97))})
  }
}
function sheet({a,b,stock,svg}){
  const canvas=b.querySelector('canvas'),frame=rect(canvas)
  const plate=a.classList.contains('blue')
  const first=desk(canvas.clientWidth,canvas.clientHeight,722).frame(0)[0]
  const box=node('rect',{fill:'#dcebff'},svg)
  const ink=Array.from({length:12},()=>node('rect',{fill:pine},svg))
  // Keep the actual previous paragraph in the sheet until type gets too small.
  const old=words(a),r=rect(old)
  const w=Math.max(innerWidth,innerHeight/Math.SQRT2)*1.04
  const targetX=frame.x+first.x+first.width/2,targetY=frame.y+first.y+first.height/2
  stock.style.background=dark
  a.firstElementChild.style.zIndex=2
  return t=>{
    const k=ease(t,0,.89)
    const W=w*Math.pow(first.width/w,k),H=W*Math.SQRT2
    const x=mix(innerWidth/2,targetX,k),y=mix(innerHeight/2,targetY,k)
    const alpha=1-ease(t,.84,.99)
    stock.style.opacity=plate?1:ease(t,0,.1)
    if(plate){
      stock.style.background=tint(blue,dark,ease(t,0,.1))
      old.style.color=t>.06?pine:chalk
      old.querySelector('small').style.color=t>.06?rust:chalk
      old.querySelector('p').style.color=t>.06?pine:chalk
    }
    write(box,{x:x-W/2,y:y-H/2,width:W,height:H,opacity:alpha*ease(t,0,.1)})
    old.style.transform='translate('+(x-innerWidth/2+(innerWidth/2-r.cx)*k)+'px,'+(y-innerHeight/2+(innerHeight/2-r.cy)*k)+'px) scale('+(W/w)+')'
    old.style.opacity=1-ease(t,.31,.5)
    ink.forEach((line,i)=>write(line,{x:x-W*.39,y:y+H*(-.31+i*.048),width:W*(i%4===3?.44:.73),height:H*(i?.009:.021),opacity:ease(t,.47,.65)*alpha}))
    enter(words(b),ease(t,.56,.92))
    canvas.style.opacity=ease(t,.84,.99)
    cap(b).style.opacity=ease(t,.76,.99)
  }
}
function stamp({a,b,stock,svg}){
  const c=a.querySelector('canvas'),r=rect(c)
  const camera=desk(c.clientWidth,c.clientHeight,722)
  const near=camera.frame(1)[camera.frame(0)[0].index]
  const box=node('rect',{},svg)
  const title=node('text',{'text-anchor':'middle',fill:'#dcebff','font-weight':600,'letter-spacing':'.2em'},svg)
  title.textContent=document.documentElement.lang==='en'?'Withdrawn':'撤回'
  stock.style.background=dark
  return t=>{
    const k=ease(t,.05,.84),peel=ease(t,.78,1)
    const W=mix(near.width,Math.max(innerWidth*1.1,innerHeight*.8),k),H=W*Math.SQRT2
    const x=mix(r.x+near.x+near.width/2,innerWidth/2,k)
    const y=mix(r.y+near.y+near.height/2,innerHeight/2,k)
    write(box,{x:x-W/2,y:y-H/2,width:W,height:H,fill:tint('#ff5a69','#dcebff',ease(t,.32,.76)),opacity:ease(t,0,.08)*(1-peel)})
    write(title,{x,y:y+.04*W,'font-size':W*.14,opacity:ease(t,.12,.29)*(1-ease(t,.47,.6))})
    stock.style.opacity=1-ease(t,.62,.85)
    a.firstElementChild.style.opacity=1-ease(t,.06,.41)
    enter(words(b),ease(t,.52,.96))
  }
}
function sum({a,b}){
  return t=>{
    lift(words(a),ease(t,.05,.62))
    const h=words(b)
    h.style.clipPath='inset(0 '+(1-ease(t,.26,.93))*100+'% 0 0)'
    h.style.transform='translateY('+((1-ease(t,.1,.85))*innerHeight*.18)+'px)'
  }
}
// Draw a pair of ruled axes across the incoming stock, then lift them off.
function blueprint({a,b,stock,svg,from,to}){
  const start=from==='transparent'?paper:from, end=to==='transparent'?paper:to
  // Move the page boundary and both prints together. Keeping the ink on
  // either side avoids a flat field of blue between successive questions.
  const edge=node('path',{stroke:glow,'stroke-width':2,fill:'none'},svg)
  const w=innerWidth,h=innerHeight
  return t=>{
    const k=ease(t,.08,.92),y=h*k
    a.firstElementChild.style.clipPath='inset('+(k*100)+'% 0 0)'
    b.firstElementChild.style.clipPath='inset(0 0 '+((1-k)*100)+'%)'
    stock.style.background='linear-gradient('+end+' '+y+'px,'+start+' '+y+'px)'
    write(edge,{d:'M0 '+y+'H'+w,opacity:ease(t,.08,.22)*(1-ease(t,.78,.92))})
  }
}
// Hold the blue field across the question. Only the type changes hands.
function intertitle({a,b,stock,from,to}){
  const ink=from==='transparent'?paper:from,ground=to==='transparent'?paper:to
  return t=>{
    a.firstElementChild.style.opacity=1-ease(t,0,.39)
    b.firstElementChild.style.opacity=ease(t,.39,1)
    stock.style.background=ink===ground?ink:tint(ink,ground,ease(t,.16,.54))
  }
}
export const cuts={intertitle,blueprint,phrase,prime,year,date,archive,sheet,stamp,sum,lattice,curve}
