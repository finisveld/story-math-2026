import {node,write,rect,drawing,pine,rust,glow,dark,tint} from './stage.mjs'
import {mix,ease,clamp} from './track.mjs'

const paper='#f4f7fd', ink='#111d36', brass='#2669ed', leaf='#d2dcf0'
const song='"Songti SC", SimSun, serif', times='"Times New Roman", serif'
const list=(n,f)=>Array.from({length:n},(_,i)=>f(i))
const pt=(x,y)=>({x,y})
const lerp=(p,q,t)=>pt(mix(p.x,q.x,t),mix(p.y,q.y,t))
const shift=(p,x,y)=>pt(p.x+x,p.y+y)
const via=(a,b,c,u,v)=>lerp(lerp(a,b,u),c,v)
const windowed=(t,a,b,c,d)=>ease(t,a,b)*(1-ease(t,c,d))
const group=(g,attrs)=>node('g',attrs,g)
const box=(g,fill,x,y,width,height,attrs)=>node('rect',{x,y,width,height,fill,...attrs},g)
const path=(g,fill,d,attrs)=>node('path',{fill,d,...attrs},g)
const rule=(g,stroke,width,d='')=>path(g,'none',d,{stroke,'stroke-width':width})
function type(g,str,x,y,size,fill=ink,family=song){
  // Shape at a readable em even when working in unit-square coordinates.
  const line=group(g,{'font-family':family,fill,stroke:'none'})
  const el=node('text',{transform:`translate(${x} ${y}) scale(${size/100})`,
    dy:'.35em','text-anchor':'middle','font-size':100,'letter-spacing':0},line)
  el.textContent=str
  return line
}
function put(el,p,k=1,r=0,opacity=1,ky=k){
  write(el,{transform:`translate(${p.x} ${p.y}) rotate(${r}) scale(${k} ${ky})`,opacity})
}
function bounds(el){
  const r=rect(el)
  return {...pt(r.cx,r.cy),w:r.w,h:r.h}
}

// Index actual print, including inline emphasis. Keep the node and UTF-16
// offset on both sides of a match; never wrap or split a text node.
function index(root){
  const walk=document.createTreeWalker(root,4), letters=[]
  let text='',n
  while((n=walk.nextNode())){
    for(let i=0;i<n.length;i++)if(!/\s/.test(n.data[i])){
      text+=n.data[i]; letters.push([n,i])
    }
  }
  function at(i,len=1){
    if(!letters[i])return null
    const range=document.createRange(),[end,j]=letters[i+len-1]
    range.setStart(...letters[i]); range.setEnd(end,j+1)
    const r=Array.from(range.getClientRects()).find(r=>r.width&&r.height)
    if(!r)return null
    return {x:r.left+r.width/2,y:r.top+r.height/2,w:r.width,h:r.height,
      text:range.toString().trim(),i}
  }
  function find(...patterns){
    for(const re of patterns){
      const m=text.match(re)
      if(m)return at(m.index,m[0].length)
    }
    return null
  }
  return {text,at,find}
}

// Docks belong to the host. Only move the contents inside the dock. An
// identity pose restores even a pre-existing inline origin or clip.
function part(el){
  if(!el)return {set(){}}
  const r=bounds(el),s=el.style
  const initial={opacity:s.opacity,transform:s.transform,transformOrigin:s.transformOrigin,clipPath:s.clipPath}
  function set(alpha,p,q=p,k=1,angle=0,clip=''){
    if(alpha===1&&!p&&!clip){ Object.assign(s,initial);return }
    s.opacity=alpha
    s.clipPath=clip||initial.clipPath
    s.transformOrigin=p?`${p.x-r.x+r.w/2}px ${p.y-r.y+r.h/2}px`:initial.transformOrigin
    s.transform=p?`translate(${q.x-p.x}px,${q.y-p.y}px) rotate(${angle}deg) scale(${k})`:initial.transform
  }
  return {el,r,set}
}
function page(section){
  const words=section.querySelector('.words'),head=words.querySelector('h2')||words
  const print=index(words), title=index(head), body=part(words)
  const art=part(section.querySelector('figure,.visual'))
  const pick=(fraction,...patterns)=>print.find(...patterns)||
    title.at(Math.floor((title.text.length-1)*fraction))||body.r
  return {body,art,words,print,pick,id:section.id}
}
function reel(plan){
  return ({a,b,svg,stock,from,to})=>{
    const A=page(a),B=page(b),W=innerWidth,H=innerHeight,C=pt(W/2,H/2)
    const g=group(svg,{stroke:'none'}),start=from||'transparent',end=to||'transparent'
    const first=start==='transparent'?paper:start,last=end==='transparent'?paper:end
    const hex=[first,last].every(c=>/^#[0-9a-f]{6}$/i.test(c))
    const paint=plan({A,B,W,H,C,g})
    return t=>{
      // An end stop is a real page, not the last frame of its facsimile.
      const stop=t<=0||t>=1
      g.style.visibility=stop?'hidden':'visible'
      if(stop){
        A.body.set(+(t<=0));A.art.set(+(t<=0));B.body.set(+(t>=1));B.art.set(+(t>=1))
        stock.style.background=t<=0?start:end
        return
      }
      if(A.id!=='perfect')A.art.set(1-ease(t,0,.22))
      if(B.id!=='perfect')B.art.set(ease(t,.8,1))
      const bg=paint(t)??ease(t,.35,.65)
      if(start===end||bg<=0||bg>=1)stock.style.background=bg>=1?end:start
      else stock.style.background=hex?tint(first,last,bg):
        `color-mix(in srgb, ${first} ${(1-bg)*100}%, ${last})`
    }
  }
}

// The arriving lattice has already closed to a dash. Take that exact
// measure, whether the dash is a ruled element or printed punctuation.
function dash(A,age){
  const el=A.words.querySelector('.dash,[data-dash],.unit-dash,hr')
  const mark=/[—―–⸺─━－−﹘]+/
  const r=el&&(index(el).find(mark)||bounds(el))
  if(r?.w)return r
  return A.print.find(mark,/-{2,}/,/-/)||{...age,y:age.y+age.h*.62,h:2}
}
function exams(P){
  return [P.pick(.22,/高考|中考|期末|校内|第一场|一张/),
    P.pick(.8,/奥赛|奥数|IMO|竞赛|第二场|另一张/)]
}
// Match within one block, label first. Separate one-character ranges keep
// both endpoints real even across emphasis, a <br>, or a soft line wrap.
function glyphPair(P,pattern){
  const label=P.words.querySelector('small')
  for(const block of [label,...P.words.querySelectorAll('h2,p,blockquote')]){
    if(!block)continue
    const run=index(block),m=run.text.match(pattern)
    if(!m)continue
    const first=run.at(m.index),last=run.at(m.index+m[0].length-1)
    if(first&&last)return [first,last]
  }
  return null
}
function operators(P){
  const pair=glyphPair(P,/和[与及、]?积/)
  if(pair)return pair
  // If the phrase is edited out, use one label centre, not two stray words.
  const label=bounds(P.words.querySelector('small')||P.words.querySelector('h2')||P.words)
  const center={...label,w:label.h}
  return [center,center]
}
function blade(g,i,n,label){
  const b=group(g),color=i?rust:pine
  box(b,ink,-.5,-.038,1,.092)
  box(b,color,-.5,-.046,1,.092)
  const face=group(b)
  let ticks=''
  for(let j=0;j<=n;j++){
    if(label&&Math.abs(j/n-.5)<.12)continue
    ticks+=`M${j/n*.94-.47} -.046v${j%5 ? .018 : .033}`
  }
  rule(face,glow,.003,ticks)
  rule(face,leaf,.002,'M-.5 .037h1')
  if(label)type(face,label,0,-.003,.055,paper)
  const cross=box(b,color,-.046,-.5,.092,1)
  return {b,face,cross}
}
function unfold({A,B,C,W,H,g}){
  const short=B.id==='product',ends=short?operators(B):exams(B)
  const age=A.pick(.5,/八十年|80年|80 years/,/八十|80/),start=dash(A,age)
  const L=Math.min(.59*W,.62*H,540),span=1.22*L
  const caption=shift(C,0,(age.y>start.y+age.h*.25?1:-1)*.31*L)
  const years=type(g,/八十|80/.test(age.text)?age.text:'',0,0,1,ink)
  const stroke=box(g,ink,-.5,-.5,1,1)
  const bars=ends.map((e,i)=>blade(g,i,i?15:25,short?'':e.text))
  return t=>{
    // Register in place first. Nothing travels across the live headline.
    const fade=ease(t,.025,.19),grow=ease(t,.235,.37),split=ease(t,.37,.405)
    const open=ease(t,.4,.655),land=ease(t,.635,short ? .83 : .96)
    const show=ease(t,.68,.99),m=lerp(...ends,.5),pivot=lerp(C,m,show),scale=mix(.87,1,show)
    const release=short?ease(t,.748,.855):ease(t,.82,.965)
    A.body.set(1-fade)
    const here=lerp(start,C,grow)
    const gap=mix(age.y-start.y,caption.y-C.y,ease(t,.19,.26))
    put(years,shift(here,(age.x-start.x)*(1-grow),gap),mix(.9*age.h,.155*L,grow),0,fade*(1-ease(t,.38,.49)))
    const thickness=mix(Math.max(1.5,Math.min(start.h,age.h*.06)),L*(short ? .056 : .092),grow)
    put(stroke,here,mix(start.w,span,grow),0,ease(t,0,.09)*(1-split),thickness)
    bars.forEach(({b,face,cross},i)=>{
      const side=i?1:-1,e=ends[i]
      // Split end to end for the operators, along the grain for the rulers.
      const seam=short?shift(C,side*span/4,0):shift(C,0,side*.023*L)
      const aim=short?shift(C,.36*L*side,(W<H?.28:.06)*L*side):
        shift(C,0,Math.min(.145*H,.38*L)*side)
      const len=short?span/2:mix(span,L*(i?1.04:1.34),open)
      // The incoming label is still moving. Use its painted pose, not its
      // final viewport coordinates, while the two signs release.
      const target=short?shift(pivot,(e.x-m.x)*scale,(e.y-m.y)*scale):shift(e,0,e.h*.52)
      const center=via(seam,aim,target,open,land)
      put(b,center,mix(len,Math.max(e.w,8)*(short?scale:1),land),short&&i?45*open:0,split*(1-release),
        mix(short?len:mix(.5*L,len,open),short?e.h*scale:9,land))
      write(face,{opacity:short?0:open*(1-land)})
      write(cross,{transform:`scale(1 ${short?open:0})`})
    })
    B.body.set(short?show*release:show,m,pivot,scale)
  }
}

// A ruler joint is the corner of the new area. Its far end describes a
// quarter circle; the plus in the legend turns independently into a times.
function area({A,B,C,W,H,g}){
  const [a,b]=exams(A),[sum,prod]=operators(B)
  const span=Math.min(.84*W,H*1.1,920),u=span*.56,v=span-u
  const plane=path(g,leaf,''),hatch=rule(g,brass,1)
  const rods=[rule(g,pine,1),rule(g,rust,1)]
  const pivot=node('circle',{fill:glow,stroke:ink},g)
  const legend=group(g)
  type(legend,'a',-.91,0,1,ink,times).setAttribute('font-style','italic')
  type(legend,'b',.91,0,1,ink,times).setAttribute('font-style','italic')
  const op=rule(legend,rust,.057,'M-.31 0h.62M0 -.31v.62')
  return t=>{
    const gather=ease(t,0,.31),turn=ease(t,.31,.64),end=ease(t,.65,.95)
    const theta=Math.PI/2*turn,dx=v*Math.cos(theta),dy=-v*Math.sin(theta)
    const home=pt(C.x+(u-dx)/2,C.y+mix(.09*span,v/2,turn))
    const j=via(lerp(a,b,.5),home,prod,gather,end)
    const left=via(a,shift(home,-u,0),sum,gather,end)
    const right=via(b,shift(home,dx,dy),prod,gather,end)
    const vis=windowed(t,.025,.2,.76,.95)
    const shape=`M${left.x} ${left.y}L${j.x} ${j.y}L${right.x} ${right.y}l${left.x-j.x} ${left.y-j.y}Z`
    write(plane,{d:shape,opacity:turn*(1-end)})
    let lines=shape
    for(let i=1;i<8;i++){
      const p=lerp(left,j,i/8),q=shift(left,right.x-j.x,right.y-j.y)
      lines+=`M${p.x} ${p.y}l${right.x-j.x} ${right.y-j.y}M${lerp(left,q,i/8).x} ${lerp(left,q,i/8).y}l${j.x-left.x} ${j.y-left.y}`
    }
    write(hatch,{d:lines,opacity:.55*turn*(1-end)})
    ;[left,right].forEach((p,i)=>write(rods[i],{d:`M${j.x} ${j.y}L${p.x} ${p.y}`,
      'stroke-width':mix(.026*span,2,end),opacity:vis}))
    write(pivot,{cx:j.x,cy:j.y,r:span*.021*vis,'stroke-width':1.5,opacity:vis})
    write(op,{transform:`rotate(${45*turn})`})
    put(legend,lerp(shift(C,0,-.038*span*(1-turn)),prod,end),mix(span*.165,prod.h,end),0,windowed(t,.12,.32,.71,.91))
    const out=ease(t,.02,.26),inc=ease(t,.72,1)
    A.body.set(1-out,lerp(a,b,.5),lerp(lerp(a,b,.5),C,gather),1+.15*out)
    B.body.set(inc,prod,lerp(C,prod,inc),mix(1.22,1,inc))
  }
}

// Two cuts of the same woodblock, on opposite sides of the page. Fingers
// behind the sheet, thumb in front: there is a moment of shared weight.
function hand(back,front,right){
  const under=group(back),over=group(front),coat=right?pine:ink
  path(under,coat,'M-245 165L-91 32L-67 67L-224 232Z')
  path(under,leaf,'M-105 45l16 -15 26 35 -17 16Z',{stroke:ink,'stroke-width':.65})
  path(under,'#99b7f0','M-91 32Q-86 24 -78 20L-64 7Q-61 4 -56 3L-32 -3Q-24 -3 -26 4L-21 5Q-14 8 -19 14L-16 18Q-14 22 -21 26Q-17 32 -29 35L-55 47Q-66 50 -71 60Z',{stroke:ink,'stroke-width':.72})
  rule(under,brass,.6,'M-100 56l-85 87M-96 60l-85 88M-92 64l-85 88M-88 68l-85 88')
  path(over,'#bacdf2','M-79 21Q-71 12 -63 11L-50 10Q-41 8 -37 11Q-33 16 -40 20L-56 25Q-59 36 -68 38',{stroke:ink,'stroke-width':.7})
  path(over,paper,'M-46 11Q-36 9 -38 15Q-40 18 -47 17Z',{stroke:brass,'stroke-width':.5})
  rule(over,brass,.55,'M-58 13l2 8M-61 14l2 7M-71 34l8 -6M-73 32l9 -7M-73 29l7 -5')
  return pull=>{
    const d=right?-1:1,offset=right?-42:0
    const transform=`translate(${-pull*d} ${offset+.38*pull}) scale(${d} 1)`
    write(under,{transform});write(over,{transform})
  }
}
function score(P){
  const svg=P.art.el?.querySelector('svg')
  if(!svg)return {p:P.pick(.5,/42/),k:1,color:glow}
  const {x,y,scale}=drawing(svg)
  const bar=svg.querySelector('path')
  const color=bar&&getComputedStyle(bar).stroke
  return {p:pt(x+190*scale,y+146*scale),k:scale||1,color:color&&color!=='none'?color:glow}
}
// Open the actual note about its left edge. The right thumb stays on the
// same corner, and the ink on the right leaf registers with the reader's line.
function reader(B,C,W,g,inside,cover,size,carry){
  const pair=glyphPair(B,/杂志/)
  const focus=pair?lerp(...pair,.5):magazine(B),spread=Math.min(.425*W,size)
  const marks=pair||[focus,focus]
  const verso=group(inside)
  box(verso,leaf,-50,-57,100,114,{stroke:ink,'stroke-width':.6})
  box(verso,'none',-46,-53,92,106,{stroke:brass,'stroke-width':.4})
  for(const page of [inside,verso]){
    // Narrow vertical print columns; the right page reserves a masthead.
    const top=page===inside?1:-37
    let d=''
    for(let i=0;i<12;i++)d+=`M${33-i*6} ${top}V${43-(i*11%9)}`
    write(rule(page,pine,1.2,d),{'stroke-dasharray':'2.2 .8 1.6 1'})
    box(page,ink,-50,-56,4,112,{opacity:.12})
    rule(page,brass,.65,'M-37 -43H37M-37 46H37')
  }
  rule(inside,rust,.7,'M-37 -6H37')
  const mast=group(g),letters=(document.documentElement.lang==='en'?['M','ag']:['杂','志']).map(c=>type(mast,c,0,0,1,rust))
  return t=>{
    const release=.84,open=ease(t,.48,.69),dive=ease(t,.745,release)
    const w=spread*(1+.4*dive)
    const head=lerp(shift(C,spread/2,-.23*spread),focus,dive)
    const {q,width,angle,pass}=carry(t,shift(head,0,.23*w),w,open,.78,.9,.75,.85)
    const k=Math.cos(Math.PI*open),rise=.18*Math.sin(Math.PI*open)
    const hinge=`matrix(${k} ${-rise} 0 1 ${50*(k-1)} ${-50*rise})`
    write(cover,{transform:hinge,opacity:+(k>0)})
    write(verso,{transform:hinge,opacity:+(k<=0)})
    const s=Math.max(width,1)/100
    // One set of type at a time. The paper remains through the exchange.
    const dock=pair?dive:0
    put(mast,q,s,angle,windowed(t,.58,.66,.8,release))
    letters.forEach((letter,i)=>{
      const p=marks[i],dest=pt((p.x-q.x)/s,(p.y-q.y)/s)
      put(letter,lerp(pt(i?12:-12,-23),dest,dock),mix(22,Math.min(p.w,p.h)/s,dock))
    })
    const show=ease(t,.82,1)
    B.body.set(ease(t,release,.92),focus,focus,1,0,slot(B.body.r,...marks,show))
    return pass
  }
}
function give({A,B,C,W,H,g}){
  const quote=A.words.querySelector('blockquote')
  const seed=A.print.find(/别人|对方|同学|分享|告诉|传给|另一个人/)||
    (quote&&bounds(quote))||A.pick(.5,/和积|积|乘/)
  const size=Math.min(.63*W,.48*H,436),swing=Math.min(.12*W,.36*size)
  const scene=group(g),back=group(scene),sheet=group(scene),front=group(scene)
  const left=hand(back,front,false),right=hand(back,front,true)
  box(sheet,'#000',-47,-53,100,114,{opacity:.15})
  box(sheet,paper,-50,-57,100,114,{stroke:ink,'stroke-width':.6})
  box(sheet,'none',-46,-53,92,106,{stroke:brass,'stroke-width':.4})
  const inside=B.id==='philadelphia'?group(sheet):null
  const face=group(sheet)
  if(inside){
    box(face,paper,-50,-57,100,114,{stroke:ink,'stroke-width':.6})
    box(face,'none',-46,-53,92,106,{stroke:brass,'stroke-width':.4})
  }
  box(face,pine,-43,-50,86,100)
  const en=document.documentElement.lang==='en'
  type(face,en?'+':'和',-19,0,32,paper);type(face,en?'×':'积',19,0,32,glow)
  rule(face,glow,.62,'M-32 -29h64M-32 29h64M0 -18v36')
  function carry(t,target,endSize,go,fade,gone,release,away){
    const out=ease(t,0,.24),lift=ease(t,0,.28),pass=ease(t,.22,.58)
    const desk=shift(C,mix(-swing,swing,pass),-size*.09*Math.sin(Math.PI*pass))
    const q=via(seed,desk,target,lift,go),angle=mix(-9,8,pass)*lift*(1-go)
    const width=mix(mix(Math.min(size,seed.w),size,lift),endSize,go)
    put(scene,q,width/100,angle,windowed(t,.035,.19,fade,gone),mix(mix(seed.h,size,lift),endSize,go)/100)
    const retreat=120*W/Math.max(width,1)
    left(retreat*(1-ease(t,.05,.29)+ease(t,.415,.58)))
    right(retreat*(1-ease(t,.225,.39)+ease(t,release,away)))
    A.body.set(1-out,seed,lerp(seed,q,.6),1+.1*out,-9*out)
    return {q,width,angle,pass}
  }
  if(inside)return reader(B,C,W,g,inside,face,size,carry)

  // Only the long edition's test-two has a verification side.
  const receive=B.pick(.5,/[七7](?=[项个道条种次篇])/,/七|7/,/验证|检验|核对/)
  const reverse=group(sheet),checks=[]
  type(reverse,'7',22,0,49,pine,times)
  rule(reverse,brass,.4,'M0 -42v84')
  for(let j=0;j<7;j++){
    const row=group(reverse,{transform:`translate(-36 ${-39+13*j})`})
    rule(row,brass,.4,'M-3 5h32')
    checks.push(path(row,'none','M0 -1l4 4Q9 -4 15 -7',{stroke:rust,'stroke-width':1.65,
      'stroke-linecap':'round',pathLength:1,'stroke-dasharray':1}))
  }
  return t=>{
    const turn=ease(t,.48,.64),go=ease(t,.74,.95)
    const {pass}=carry(t,receive,receive.h,go,.81,.95,.57,.76)
    write(face,{transform:`scale(${1-turn} 1)`})
    write(reverse,{opacity:turn})
    checks.forEach((el,i)=>write(el,{'stroke-dashoffset':1-ease(t,.55+i*.029,.61+i*.029)}))
    const arrive=ease(t,.77,1)
    B.body.set(arrive,receive,lerp(C,receive,arrive),mix(1.12,1,arrive))
    return pass
  }
}

// Normalised square coordinates. With y held fixed, x -> x + s(y) is
// undone by subtracting s(y). Only the inset gets that return journey.
function chartPatch(g,r,fill,stroke,width){
  const patch=group(g),edge=path(patch,fill,''),grid=rule(patch,stroke,width)
  return (s,opacity)=>{
    const f=y=>s*(.57*y+.14*y*y)
    const side=(x,y)=>`Q${x-s*.14*r*r} 0 ${x+f(y)} ${y}`
    const outline=`M${f(-r)-r} ${-r}h${2*r}${side(r,r)}h${-2*r}${side(-r,-r)}Z`
    let d=outline
    for(let i=1-r;i<r;i++){
      if(r===1)break // leave the function name clear
      d+=`M${i+f(-r)} ${-r}${side(i,r)}M${f(i)-r} ${i}h${2*r}`
    }
    write(edge,{d:outline});write(grid,{d});write(patch,{opacity})
  }
}
function inverse({A,B,C,W,H,g}){
  const origin=A.pick(.55,/验证|核验|检验|检算|正确/,/七|7/)
  const target=B.pick(.5,/逆|反|倒/,/局部|雅可比/)
  const field=group(g),outer=chartPatch(field,7,'none',brass,.012)
  const local=chartPatch(field,2,pine,glow,.017),patch=chartPatch(field,1,leaf,rust,.028)
  const f=type(field,'f',0,0,1.06,ink,times)
  f.setAttribute('font-style','italic')
  const minus=type(field,'−1',.53,-.45,.4,rust,times)
  const scale=Math.min(W/7,H/6,136)
  return t=>{
    const start=ease(t,0,.28),warp=ease(t,.19,.48),undo=ease(t,.49,.76),land=ease(t,.72,.96)
    const p=via(origin,C,target,start,land),k=mix(mix(origin.h*.26,scale,start),target.h*.52,land)
    put(field,p,k,0,windowed(t,.015,.17,.8,.965))
    outer(warp,windowed(t,.08,.27,.65,.88)*.7)
    local(warp-undo,1);patch(warp-undo,1)
    write(minus,{opacity:undo});write(f,{transform:`skewX(${25*(warp-undo)})`})
    const out=ease(t,.02,.21),inc=ease(t,.75,1)
    A.body.set(1-out,origin,p,1+.42*out)
    B.body.set(inc,target,lerp(p,target,inc),mix(1.35,1,inc))
  }
}

// Coordinates below are in the 380 x 292 score drawing. There are six
// frames; each mark in a frame is ONE point. No verification ticks here.
const column=i=>39+61*i-190
function points(n){
  let d=''
  for(let j=0;j<7;j++){
    const half=15*ease(n,j,j+1)
    d+=`M${-half} ${60-j*20}h${2*half}`
  }
  return d
}
function tally({A,B,C,W,H,g}){
  const start=A.pick(.5,/局部/,/逆|雅可比/),target=score(B),total=B.pick(.5,/42|四十二/)
  const board=group(g),k=Math.min(.87*W,1.32*H,1020)/380
  const columns=list(6,()=>{
    const frame=group(board)
    box(frame,dark,-24,-78,48,156,{stroke:target.color,'stroke-width':1.5})
    return {frame,marks:rule(frame,target.color,12)}
  })
  return t=>{
    const lift=ease(t,.01,.3),fan=ease(t,.23,.56),land=ease(t,.66,.91)
    const q=via(start,C,target.p,lift,land)
    const size=mix(mix(start.h/55,k/mix(.38,1,fan),lift),target.k,land)
    put(board,q,size,0,windowed(t,.01,.17,.924,.99))
    columns.forEach(({frame,marks},i)=>{
      const hinge=(i%2?1:-1)*22*Math.sin(Math.PI*fan)
      write(frame,{transform:`translate(${column(i)*fan} 0) skewX(${24*(1-fan)}) skewY(${hinge}) scale(${mix(1.45,1,fan)} ${mix(.45,1,fan)})`})
      write(marks,{d:points(i===5&&B.words.closest('section').classList.contains('in-focus')?0:(t-.405-i*.033)*32)})
    })
    const out=ease(t,0,.24),show=ease(t,.7,1)
    A.body.set(1-out,start,lerp(start,C,lift),1+.22*out)
    B.art.set(ease(t,.91,.94))
    B.body.set(show,total,lerp(target.p,total,show),mix(.76,1,show))
    return ease(t,.2,.47)
  }
}

// The scorecard has a ready-made gutter. Keep the centres of all 42
// marks, split their leading, and they become two three-column pages.
function read({A,B,C,W,H,g}){
  const chart=score(A),total=A.pick(.5,/42|四十二/)
  const title=B.pick(.5,/杂志|期刊|magazine/,/费城|读者|少年/)
  const book=group(g),under=group(book),print=group(book)
  const pages=[-1,1].map(side=>{
    const leaf=group(under)
    for(let i=3;i>=0;i--)box(leaf,i?'#adc1e9':paper,0,i*1.9-120,183+i*1.6,240,{stroke:brass,'stroke-width':.5})
    box(leaf,'#7196de',0,-120,4,240,{opacity:.45})
    rule(leaf,rust,1,'M14 -99H169')
    rule(leaf,ink,.65,'M14 -95H169M14 92H169')
    const page=group(print)
    const lines=list(3,j=>{
      const col=group(page,{transform:`translate(${Math.abs(column(j+(side>0?3:0)))} 0)`})
      const edge=box(col,'none',-24,-78,48,156,{stroke:chart.color,'stroke-width':1.5})
      const marks=group(col)
      const bars=rule(marks,chart.color,12,points(7))
      const lead=rule(marks,ink,1.6,points(7))
      let d=''
      for(let i=0;i<7;i++){
        const y=60-i*20
        d+=`M-15 ${y+4}h${24+(i+j)%3*4}M-15 ${y+8}h32M-15 ${y+12}h${(j+i)%2?32:19}`
      }
      return {edge,marks,bars,lead,type:rule(col,pine,1.4,d)}
    })
    return {side,leaf,page,lines}
  })
  const headline=type(g,title.text||'',0,0,1,rust)
  const scale=Math.min(.91*W/380,.71*H/250,2.75)
  return t=>{
    const lift=ease(t,.045,.41),open=ease(t,.15,.5),dive=ease(t,.54,.95)
    const s=mix(mix(chart.k,scale,lift),Math.max(W/175,H/230),dive)
    const spine=via(chart.p,C,shift(C,-91*s,0),lift,dive)
    const slope=.115*open*(1-dive)
    put(book,spine,s,0,windowed(t,0,.052,.68,.895))
    write(under,{opacity:ease(t,.16,.34)})
    for(const {side,leaf,page,lines} of pages){
      const transform=`matrix(${side},${-slope},0,1,0,0)`
      write(leaf,{transform});write(page,{transform,opacity:1-ease(t,.54,.76)})
      lines.forEach(({edge,marks,bars,lead,type},j)=>{
        const dissolve=ease(t,.12+j*.03,.38+j*.03)
        const drop=side===1?open:0,shift=`translate(0 ${drop*34}) scale(1 ${1-.4*drop})`
        write(edge,{opacity:1-dissolve})
        write(bars,{opacity:1-dissolve,'stroke-width':mix(12,1.6,dissolve)})
        write(lead,{opacity:dissolve})
        write(marks,{transform:shift})
        write(type,{opacity:open,transform:shift})
      })
    }
    const head=shift(spine,91*s,-(52+91*slope)*s)
    put(headline,lerp(head,title,dive),mix(s*34,title.h,dive),0,windowed(t,.31,.46,.75,.93))
    const out=ease(t,0,.21),inc=ease(t,.72,1)
    A.art.set(1-ease(t,.05,.1));A.body.set(1-out,total,lerp(total,chart.p,out),1-.2*out)
    B.body.set(inc,title,lerp(head,title,dive),mix(1.16,1,inc))
    return ease(t,.51,.79)
  }
}

function slot(r,first,last,open){
  const top=Math.min(first.y-first.h/2,last.y-last.h/2)
  const bottom=Math.max(first.y+first.h/2,last.y+last.h/2)
  const k=1-open
  return `inset(${Math.max(0,top-r.y+r.h/2)*k}px 0 ${Math.max(0,r.y+r.h/2-bottom)*k}px)`
}
function magazine(P){return P.pick(.45,/杂志|期刊|magazine/,/读者|少年|费城/)}
function byline(P){return P.pick(.7,/作者|署名|合著|撰写|authors/,/名字|论文|发表/)}

// Raised type, shown from the paper side. The side walls disappear at
// contact; what's left is a flat, registered impression.
function slug(g,label,width,size){
  const block=group(g),r=width/2
  const side=path(block,ink,''),foot=path(block,brass,'')
  const face=group(block)
  box(face,pine,-r,-.5,width,1)
  box(face,'none',-r+.045,-.455,width-.09,.91,{stroke:glow,'stroke-width':.008})
  type(face,label,0,0,size,glow,/^\d$/.test(label)?times:song)
  const imprint=type(block,label,0,0,size,rust)
  return (p,k,depth,contact,angle,alpha)=>{
    const x=depth*.48,y=depth,top=-.5-y
    put(block,p,k,angle,alpha)
    write(side,{d:`M${r} .5V-.5l${-x} ${-y}v1Z`,opacity:1-contact})
    write(foot,{d:`M${-r} .5h${width}l${-x} ${-y}h${-width}Z`,opacity:1-contact})
    write(face,{transform:`translate(${-x} ${top+.5})`,opacity:1-contact})
    write(imprint,{opacity:contact})
  }
}
function press({A,B,C,W,H,g}){
  const source=magazine(A),author=byline(B),may=B.print.find(/5月|五月|May/)
  const size=Math.min(W*.325,H*.31,268)
  const ends=may?[B.print.at(may.i)||may,B.print.at(may.i+1)||may]:[B.pick(.22),B.pick(.36)]
  const slugs=document.documentElement.lang==='en'
    ? [slug(g,'0',1,.72),slug(g,'5',1,.72),slug(g,'authors',4.4,.71)]
    : [slug(g,may?ends[0].text:'五',1,.72),slug(g,'月',1,.72),
    slug(g,author.text||'作者',4.4,.71)]
  const rests=[shift(C,-size*.53,-size*.22),shift(C,size*.53,-size*.22),shift(C,0,size*.72)]
  return t=>{
    const out=ease(t,.015,.24),hit=ease(t,.48,.57),contact=ease(t,.545,.62)
    A.body.set(1-out,source,lerp(source,C,out),1+.32*out)
    slugs.forEach((paint,i)=>{
      const up=ease(t,.02+.06*i,.29+.06*i),land=ease(t,.65+.025*i,.92+.025*i)
      const aim=i===2?author:ends[i],factor=i===2?.468:1
      const q=via(source,rests[i],aim,up,land)
      const s=mix(mix(source.h,size*factor,up),aim.h/.72,land)
      paint(q,s,(1-hit)*(.27+.12*i),contact,(i-1)*19*(1-up),windowed(t,.065*i,.18+.06*i,.8+.025*i,.95+.018*i))
    })
    const show=ease(t,.78,1)
    B.body.set(show,author,lerp(rests[2],author,ease(t,.7,.97)),1,0,slot(B.body.r,ends[0],author,show))
  }
}

// Only reprint a list when the edition actually delimits four entries.
// Otherwise use four reading positions and let the intact paragraph name
// the recipients. No guessed names or fragments of a name on the leaves.
function register(P){
  const emphasis=[...P.words.querySelectorAll('strong,em,b,[data-name]')]
  if(emphasis.length===4&&emphasis.every(el=>el.textContent.trim().length<=18)){
    return emphasis.map(el=>({...bounds(el),label:el.textContent.trim()}))
  }
  for(const block of P.words.querySelectorAll('p,blockquote,h2')){
    const run=index(block)
    const names=/^([^，。；、：]{2,16})、([^，。；、：]{2,16})、([^，。；、：]{2,16}?)[、和与及]([^，。；、：]{2,16})(?=[。；]|$)/
    const prefix=run.text.match(/^[^：、]*[：是有为含]/)
    let at=prefix?prefix[0].length:0
    const match=run.text.slice(at).match(names)
    if(match){
      return match.slice(1).map(entry=>{
        const i=run.text.indexOf(entry,at);at=i+entry.length+1
        const mark=run.at(i,entry.length)
        return mark?{...mark,label:mark.text}:P.pick(.5)
      })
    }
  }
  const copy=index(P.words.querySelector('p,blockquote')||P.words)
  return list(4,i=>copy.at(Math.floor(copy.text.length*(i+.5)/4))||P.pick(i/3))
}
function roll({A,B,C,W,H,g}){
  const name=byline(A),names=register(B),hasLabels=names.every(p=>p.label)
  const w=Math.min(W*.77,H*.92,810),h=Math.min(.14*H,.257*w)
  const strips=names.map((p,i)=>{
    const card=group(g),fill=i%2?leaf:pine,color=i%2?ink:glow
    box(card,ink,-w/2+4,-h/2+5,w,h,{opacity:.19})
    box(card,fill,-w/2,-h/2,w,h,{stroke:brass,'stroke-width':1})
    const x=hasLabels?-.39*w:0
    type(card,['I','II','III','IV'][i],x,0,h*.53,color,times)
    rule(card,brass,1,hasLabels?`M${-.28*w} ${-.31*h}v${.62*h}`:
      `M${-.44*w} 0h${.29*w}M${.15*w} 0h${.29*w}`)
    if(hasLabels)type(card,p.label,.1*w,0,Math.min(.44*h,.61*w/p.label.length),color)
    return card
  })
  return t=>{
    const out=ease(t,0,.23),land=ease(t,.58,.98),show=ease(t,.68,1)
    A.body.set(1-out,name,lerp(name,C,out),1-.09*out,4*out)
    strips.forEach((card,i)=>{
      const open=ease(t,.025+.042*i,.32+.052*i),close=ease(t,.55+.052*i,.81+.052*i)
      const mid=shift(C,(i-1.5)*.055*w,(i-1.5)*1.08*h)
      const p=names[i],k=mix(mix(name.h/h,1,open),Math.min(p.h/h,.6),close)
      const dest=shift(p,hasLabels?-.1*w*k:0,0)
      put(card,via(name,mid,dest,open,close),k,(i-1.5)*10*(1-open)-3*open*(1-close),
        windowed(t,.01+.04*i,.15+.04*i,.68+.052*i,.82+.052*i))
    })
    const center=lerp(names[0],names[3],.5)
    B.body.set(show,center,lerp(C,center,land),1,0,slot(B.body.r,names[0],names[1],show))
  }
}

// Three 60 degree turns, alternating the fixed end. The needle reverses
// inside a Reuleaux triangle. Save the exact release point of each grain.
const altitude=Math.sqrt(3)/2
const vertices=[pt(-.5,-altitude/3),pt(.5,-altitude/3),pt(0,2*altitude/3)]
function sweep(u){
  const dx=Math.cos(Math.PI*u),dy=Math.sin(Math.PI*u)
  const a=u<1/3?vertices[0]:u<2/3?shift(vertices[2],-dx,-dy):vertices[1]
  return [a,shift(a,dx,dy)]
}
function needle(g){
  const metal=group(g)
  path(metal,pine,'M-50 0Q-50 -3 -44 -2L29 -1.25L50 0L29 1.25L-44 2Q-50 3 -50 0ZM-48 0Q-47 -2 -40 0Q-47 2 -48 0Z',{'fill-rule':'evenodd'})
  path(metal,'#4e83eb','M-41 -1.6L28 -1L49 0L-40 0Z')
  path(metal,paper,'M-40 -.85L29 -.5L39 0H-40Z')
  rule(metal,brass,.31,'M-49 0Q-48 -2.4 -40 -1.7M-49 0Q-48 2.4 -40 1.7')
  return metal
}
function motion({A,B,C,W,H,g}){
  const short=A.id==='philadelphia',lines=short?[magazine(A)]:register(A)
  const source=lines[lines.length-1],tip=B.pick(.34,/针|needle/),gas=B.pick(.69,/气体|气|分子|gas/)
  const L=Math.min(.76*W,.68*H,710),center=shift(C,0,-.04*L)
  const screen=p=>shift(center,p.x*L,p.y*L)
  const envelope=group(g),paperwork=group(g)
  const arcs=list(3,i=>path(envelope,i===1?brass:pine,'',{stroke:pine,'stroke-width':.002}))
  const rules=lines.map(()=>rule(paperwork,brass,1.8))
  if(short){
    for(const x of [-.32,0]){
      box(paperwork,paper,x,-.42,.32,.84,{stroke:brass,'stroke-width':.004})
      let d=''
      for(let j=0;j<13;j++)d+=`M${x+.04} ${-.31+.05*j}h.24`
      rule(paperwork,ink,.005,d)
    }
  }
  const turn=t=>ease(t,.225,.675)
  const stream=group(g),bounce=x=>1-Math.abs(((x%2)+2)%2-1)
  const grains=list(34,i=>{
    const born=.405+.269*i/34,phi=2.399963*i
    const p=screen(lerp(...sweep(turn(born)),(i*13%34+.5)/34))
    const speed=Math.min(W,H)*(2.3+i%7*.55)
    const pos=t=>{
      const dt=Math.max(0,t-born)*speed
      return pt(W*bounce((p.x+Math.cos(phi)*dt)/W),H*bounce((p.y+Math.sin(phi)*dt)/H))
    }
    const color=i%4?pine:rust,r=Math.min(W,H)*(.005+.002*(i%5))
    const tail=rule(stream,color,r*.5)
    const dot=node('circle',{r,fill:i%3?color:paper,stroke:color,'stroke-width':1.4},stream)
    return (t,k)=>{
      const pull=ease(t,.74+.018*(i%5),.946+.009*(i%5))
      const q=lerp(pos(t),gas,pull),prev=lerp(pos(t-.005),gas,pull)
      const alpha=ease(t,born,born+.035)*(1-pull)
      write(tail,{d:`M${q.x} ${q.y}L${prev.x} ${prev.y}`,opacity:.32*alpha})
      write(dot,{cx:q.x,cy:q.y,opacity:alpha,r:r*(1-.68*k)})
    }
  })
  const metal=needle(g)
  return t=>{
    const open=ease(t,.005,.235),u=turn(t),land=ease(t,.69,.95)
    const [a,b]=sweep(u),mid=screen(lerp(a,b,.5))
    const q=via(source,mid,tip,open,land),length=mix(mix(source.w,L,open),tip.h,land)
    const angle=(short?-90:0)*(1-open)+180*u
    put(metal,q,length/100,angle,windowed(t,.07,.22,.81,.95))
    if(short){
      const fold=ease(t,.115,.235)
      put(paperwork,q,L*open*(1-fold),angle+90,windowed(t,.01,.105,.2,.24),length)
    }else{
      write(paperwork,{opacity:windowed(t,.01,.09,.16,.235)})
      rules.forEach((line,i)=>{
        const p=lerp(shift(lines[i],0,.55*lines[i].h),mid,open)
        write(line,{d:`M${p.x-length/2} ${p.y}h${length}`})
      })
    }
    put(envelope,center,L,0,1-ease(t,.57,.8))
    arcs.forEach((arc,i)=>{
      const [a,b]=sweep(i/3),[c,d]=sweep(clamp(u*3-i)/3+i/3)
      const [origin,start,end]=i===1?[b,a,c]:[a,b,d]
      write(arc,{d:`M${origin.x} ${origin.y}L${start.x} ${start.y}A1 1 0 0 1 ${end.x} ${end.y}Z`,opacity:u>i/3?.16:0})
    })
    for(const draw of grains)draw(t,land)
    const out=ease(t,0,.205),arrive=ease(t,.76,1)
    A.body.set(1-out,source,lerp(source,mid,open),1-.19*out)
    B.body.set(arrive,tip,lerp(q,tip,arrive),mix(1.13,1,arrive))
  }
}

export const proof={
  'unit-reveal':reel(unfold),
  'other-desk':reel(area),
  product:reel(give),
  'test-two':reel(inverse),
  jacobian:reel(tally),
  perfect:reel(read),
  philadelphia:reel(ctx=>ctx.B.id==='kinetic'?motion(ctx):press(ctx)),
  honors:reel(roll),
  'more-awards':reel(motion)
}




