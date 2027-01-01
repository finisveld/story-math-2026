import {node, write, rect, pine, rust, glow} from './stage.mjs'
import {mix, ease, clamp} from './track.mjs'

const paper='#f4f7fd', leaf='#f5f9ff', ink='#111d36', edge='#81a0dc'
const times='"Times New Roman", Times, serif', pi=Math.PI
const group=parent=>node('g',{},parent)
const path=(parent,fill,d='',attrs={})=>node('path',{fill,d,...attrs},parent)
const rule=(parent,color,width,d='',attrs={})=>path(parent,'none',d,{stroke:color,'stroke-width':width,...attrs})
function label(parent,str,size,fill,font=times){
  const el=node('text',{'text-anchor':'middle','font-family':font,'font-size':size,fill,stroke:'none',y:'.34em'},parent)
  el.textContent=str
  return el
}
function place(g,x,y,sx=1,sy=sx,deg=0,opacity=1){
  write(g,{transform:`translate(${x} ${y}) rotate(${deg}) scale(${sx} ${sy})`,opacity})
}
const between=(a,b,t)=>({x:mix(a.x,b.x,t),y:mix(a.y,b.y,t)})
const box=(w,h)=>`M${-w/2} ${-h/2}h${w}v${h}h${-w}Z`
const arc=t=>Math.sin(pi*t)

// Index the printed runs once. Keep offsets into the original text nodes, even
// across inline emphasis; a wrapped expression isn't a single piece of type.
function page(section){
  const el=section.querySelector('article')||section, bounds=rect(el)
  const runs=[]
  for(const field of el.querySelectorAll('.words h2,.words p,.words blockquote,.visual,figcaption,.words small')){
    if(runs.some(r=>r.field.contains(field)))continue
    const walk=document.createTreeWalker(field,NodeFilter.SHOW_TEXT), offsets=[]
    let text='',n
    while((n=walk.nextNode())){
      if(n.parentElement.closest('style,script,defs,title,desc'))continue
      for(let i=0;i<n.length;i++)if(!/\s/.test(n.data[i])){
        text+=n.data[i]; offsets.push([n,i])
      }
    }
    if(text)runs.push({field,text,offsets})
  }
  const rank=f=>f.matches('h2')?0:f.matches('small')?3:f.matches('.visual')?2:1
  runs.sort((a,b)=>rank(a.field)-rank(b.field))
  const range=document.createRange()
  function type(run,i,len){
    const [first,j]=run.offsets[i], [last,k]=run.offsets[i+len-1]
    range.setStart(first,j); range.setEnd(last,k+1)
    const r=rect(range), style=getComputedStyle(first.parentElement), size=parseFloat(style.fontSize)||16
    if(!r.w||!r.h||r.h>1.95*size||r.cx<0||r.cx>innerWidth||r.cy<0||r.cy>innerHeight)return null
    return {x:r.cx,y:r.cy,w:r.w,h:r.h,size,text:run.text.slice(i,i+len),font:style.fontFamily}
  }
  function find(keys,except){
    for(const key of keys)for(const r of runs){
      for(const m of r.text.matchAll(new RegExp(key,'gu'))){
        const mark=type(r,m.index,m[0].length)
        if(mark&&(!except||Math.abs(mark.x-except.x)>(mark.w+except.w)*.48||Math.abs(mark.y-except.y)>.7*mark.h))return mark
      }
    }
  }
  function pick(keys,except){
    return find([...keys,'[一-鿿]','[A-Za-z0-9]'],except)||except||{
      x:bounds.cx,y:bounds.cy,w:28,h:28,size:24,text:'',font:'serif'}
  }
  return {el,bounds,pick,find,runs,type,clip:el.style.clipPath}
}
const stopWords=['关了','closed the comments','暂停','停止','关闭','不再','停收','投稿','提交','封']
// Resolve both literal choices before trying synonyms in the body. Use the
// same reservation at both ends of the penalty page, including on a seek.
function choices(p){
  const sheet=p.find(['白卷','白(?=卷)']), bet=p.find(['赌'])
  const guess=bet||p.pick(['猜','蒙','答错','错答','乱答','错误','冒险','惩罚','扣分','罚'],sheet)
  const blank=sheet||p.pick(['留白','空白','不答','不作答','不回答','不知道','放弃','弃答','拒答','空着','空','不'],guess)
  return {blank,guess}
}
const shortWords=['更短','缩短','最短','简短','短','删去','删掉','删','简化','证明']
const forceWords=['无外力','没有外力','外力','外部作用','外部','流体','方程']
const needleWords=['针','針','挂谷','十月','10月']

// Dock on the roomier side of the actual line. Keep that side clear for the
// first half of the reveal, including when the phone wraps the heading.
function ledge(at,c){
  const dir=at.y<c.y?1:-1
  return {dir,cut:dir>0?'below':'above',x:at.x,y:at.y+dir*(at.h/2+8)}
}

// A gate cuts down the real printing, not a screenshot. The two articles are
// never superimposed. Keep the host's positioning transforms untouched.
function gate(p,at,k,axis){
  const {el,bounds:r}=p
  el.style.opacity=k===1?'0':'1'
  if(k===0||k===1){el.style.clipPath=p.clip;return}
  const x=clamp((at.x-r.x)/r.w), y=clamp((at.y-r.y)/r.h)
  const fullLine=axis==='y'||axis==='above'||axis==='below'
  const left=fullLine?0:x*k, right=fullLine?0:(1-x)*k
  let top=axis==='x'?0:y*k, bottom=axis==='x'?0:(1-y)*k
  const pad=(at.h/2+2)/r.h
  if(axis==='above')top=Math.max(top,(y-pad)*ease(k,0,.5))
  if(axis==='below')bottom=Math.max(bottom,(1-y-pad)*ease(k,0,.5))
  el.style.clipPath=`inset(${100*top}% ${100*right}% ${100*bottom}% ${100*left}%)`
}
function set({a,b,svg,from,to,stock}){
  const A=page(a), B=page(b), w=innerWidth,h=innerHeight,c={x:w/2,y:h/2}
  const root=node('g',{stroke:'none'},svg)
  const ground=node('rect',{width:w,height:h,fill:paper},root)
  function shoot(start,finish,outCut,inCut,draw){
    return t=>{
      const out=ease(t,outCut[0],outCut[1]), into=1-ease(t,inCut[0],inCut[1])
      gate(A,start,out,outCut[2]); gate(B,finish,into,inCut[2])
      stock.style.background=(t<.5?from:to)||'transparent'
      const end=t===0||t===1
      root.style.display=end?'none':''
      if(!end){
        // Solid paper at the stock change, including on a backwards seek.
        write(ground,{opacity:Math.min(out,into)**2})
        draw(t)
      }
    }
  }
  return {A,B,w,h,c,root,shoot}
}

// A cut corner, an asymmetric double die and 7|2|2 small cuts identify the
// same packet without depending on the wording (or on a previous shot running).
function stack(parent){
  const g=group(parent), side=group(g)
  const sheet='M-150 -110H110L150 -70V110H-150Z'
  path(side,'#12254b',sheet,{transform:'translate(4 25)',opacity:.12})
  for(let j=7;j>0;j--)path(side,j%2?'#d8e1f3':'#bdcdeb',sheet,{
    transform:`translate(${-j*.8} ${j*2.65})`,stroke:'#5780ce','stroke-width':.86})
  path(g,leaf,sheet,{stroke:edge,'stroke-width':1})
  path(g,'#c1d0ee','M110 -110L150 -70H110Z',{stroke:edge,'stroke-width':1})
  rule(g,'#8aa6db',1,'M-125 -74H53M-125 -67H-36M-125 76H125M-125 81H125')
  path(g,pine,'M-125 -86h42v5h-42zM98 63h27v4H98Z',{opacity:.68})
  return (p,w,h,angle,alpha=1)=>place(g,p.x,p.y,w/300,h/220,angle,alpha)
}
function seal(parent,mark){
  const g=group(parent)
  const border=rule(g,rust,5,'M-116 -54H98L116 -36V54H-116Z')
  const inset=group(g)
  rule(inset,rust,1.6,'M-108 -46H94L108 -32V46H-108Z')
  let d=''
  for(let i=0;i<11;i++)d+=`M${-61+10*i+(i>=7?10:0)+(i>=9?10:0)} 41h5v16h-5Z`
  path(inset,rust,d)
  const word=label(inset,mark.text,Math.min(65,188/Math.max(mark.text.length,1)),rust,mark.font)
  write(word,{'font-weight':600,y:'.31em'})
  return (p,w,h,turn,alpha,detail=1)=>{
    place(g,p.x,p.y,w/232,h/108,turn,alpha)
    write(inset,{opacity:detail,transform:`scale(1 ${detail})`})
    write(border,{'stroke-width':mix(2,5,detail)})
  }
}
function packet(s,mark){
  const {w,h,c,root}=s, width=Math.min(.79*w,.84*h), height=Math.min(.58*h,.94*width)
  const body=stack(root), print=seal(root,mark)
  return {width,height,body,print,open(t){
    const k=ease(t,.045,.31), p=between(mark,c,k)
    const a=ease(t,.015,.11), b=ease(t,.045,.23)
    const turn=-6*k-3*arc(k), close=1+.045*arc(k)
    body(p,mix(mark.w+22,width,k)*close,mix(mark.h+16,height,k)*close,turn,b)
    print(p,mix(mark.w+14,.70*width,k),mix(mark.h+8,.325*width,k),turn-3*k,a,b)
  }}
}

// Two carbon copies separate. Their form fields, not the sheets, make the
// last few millimetres of the journey to the two alternatives in the line.
function answers(s){
  const {w,h,c,A,B,root,shoot}=s, start=A.pick(stopWords), {blank,guess}=choices(B)
  const wide=w>h*.94, width=Math.min(w*(wide ? .385 : .78),h*(wide ? .60 : .46))
  const height=Math.min(h*(wide ? .60 : .315),width*1.06)
  const order=(wide?guess.x-blank.x:guess.y-blank.y)<0?-1:1
  const back=stack(root), field=group(root)
  rule(field,pine,2.4,box(180,96))
  const q=label(field,'?',98,rust)
  const file=packet(s,start)
  const split=sign=>({x:c.x+order*sign*(wide?width*.57:0),y:c.y+order*sign*(wide?0:height*.594)})
  // Both frames must be parked and the question mark gone before any
  // printed question can enter the aperture, in either scroll direction.
  const seated=.835
  return shoot(start,blank,[.06,.32,'y'],[seated,.977,'x'],t=>{
    const fork=ease(t,.31,.604), land=ease(t,.635,seated), fold=ease(t,.628,.805)
    const ww=mix(file.width,width,fork), hh=mix(file.height,height,fork)
    const copies=(sign,dest,body)=>{
      const p=between(between(c,split(sign),fork),dest,land)
      const r=mix(-6,sign*3,fork)*(1-land)
      body(p,ww*(1-fold*.86),hh*(1-fold*.9),r,(sign<0?1:ease(t,.31,.35))*(1-fold))
      return {p,r,fw:mix(.58*width,dest.w+9,land),fh:mix(.40*height,dest.h+5,land)}
    }
    const right=copies(1,guess,back), fade=1-ease(t,.91,1)
    place(field,right.p.x,right.p.y,right.fw/180,right.fh/96,right.r,ease(t,.355,.485)*fade)
    write(q,{opacity:1-ease(t,.72,seated),transform:`scale(1 ${ease(t,.397,.562)})`})
    if(t<=.31){file.open(t);return}
    const left=copies(-1,blank,file.body)
    file.print(left.p,mix(.7*file.width,left.fw,fork),mix(.325*file.width,left.fh,fork),
      left.r-3*(1-fork),fade,1-ease(t,.32,.51))
  })
}

// Locate the nine *terms*, never the 6 in 16. A list can span inline tags.
const values=[6,3,10,5,16,8,4,2,1]
function orbit(p){
  // Adjacent visual spans may have no textual separator at all.
  const sequence=new RegExp('(?:^|\\D)('+values.join('\\D*')+')(?!\\d)')
  for(const run of p.runs){
    const match=sequence.exec(run.text)
    if(!match)continue
    let offset=match.index+match[0].length-match[1].length
    const terms=values.map(v=>{
      const i=run.text.indexOf(String(v),offset)
      offset=i+String(v).length
      return p.type(run,i,offset-i)
    })
    if(terms[0])return terms
  }
  for(const run of p.runs)for(const n of run.text.matchAll(/[0-9]+/g)){
    if(n[0]!=='6')continue
    const mark=p.type(run,n.index,1)
    if(mark)return [mark]
  }
  return []
}
const collatzWords=['考拉兹','科拉茨','考拉茨','冰雹','猜想','六']

// The guess is the first face. Orthographic projection keeps the type and
// engraved pips attached to their planes even when nearly edge-on.
function die(parent,guess){
  const shadow=node('ellipse',{rx:93,ry:12,fill:ink},parent)
  function face(color){
    const g=group(parent)
    path(g,color,box(200,200),{stroke:'#2652a6','stroke-width':1.3})
    rule(g,'#648cd8',1,box(183,183))
    return g
  }
  const first=face('#c6d4ef'), top=face(pine), six=face(leaf)
  label(first,guess.text||'?',Math.min(132,158/Math.max(1,guess.text.length)),rust,guess.font)
  const dots=[]
  function pip(face,x,y,color){
    const g=group(face)
    node('circle',{cy:1,r:19,fill:'#547fd4'},g)
    node('circle',{cy:-1,r:18,fill:color},g)
    place(g,x,y)
    return g
  }
  for(const n of [-1,0,1]){
    pip(top,53*n,53*n,paper)
    for(const sign of [-1,1])dots.push({g:pip(six,sign*48,n*57,pine),x:sign*48,y:n*57})
  }
  const type=label(parent,'6',200,pine)
  const print=[[-9,-43],[33,-61],[-39,1],[29,1],[-22,55],[22,53]]
  return (p,side,angle,k,stamp,clear,alpha)=>{
    const y=pi*k/2,x=-.57*arc(k),z=angle*pi/180
    const C=Math.cos,S=Math.sin
    function turn(a,b,d){
      const u=a*C(y)+d*S(y), v=b*C(x)-(-a*S(y)+d*C(y))*S(x)
      return [u*C(z)-v*S(z),v*C(z)+u*S(z)]
    }
    const X=turn(1,0,0),Y=turn(0,1,0),Z=turn(0,0,1), scale=side/200
    function plane(g,u,v,normal,sign){
      const tx=p.x+normal[0]*sign*side/2, ty=p.y+normal[1]*sign*side/2
      const area=u[0]*v[1]-v[0]*u[1]
      write(g,{transform:`matrix(${[...u,...v].map(n=>n*scale).join(' ')} ${tx} ${ty})`,
        opacity:Math.abs(area)<.0001?0:alpha*(1-clear)})
    }
    plane(first,X,Y,Z,1); plane(top,X,Z,Y,-1); plane(six,Z,Y,X,-1)
    place(shadow,p.x,p.y+side*(.58+.26*arc(k)),scale*(1-.3*arc(k)),scale,0,.17*alpha*(1-clear))
    dots.forEach(({g,x,y},i)=>place(g,mix(x,print[i][0],stamp),mix(y,print[i][1],stamp),1-stamp))
    place(type,p.x,p.y,scale,scale,angle,alpha*stamp)
  }
}
function chance(s){
  const {A,B,root,w,h,c,shoot}=s, {guess}=choices(A), first=orbit(B)[0], end=first||B.pick(collatzWords)
  const roll=die(root,guess), side=Math.min(.625*w,.52*h), dx=Math.min(.17*w,.39*side)
  // The face clears exactly as the 6 reaches its measured position. Only
  // the stationary impression can share the reveal with the real type.
  const seated=.873
  return shoot(guess,end,[.058,.321,'x'],[seated,.989,'y'],t=>{
    const enter=ease(t,.025,.336), turn=ease(t,.21,.639), land=ease(t,.737,seated)
    const p=between(between(guess,{x:c.x+(turn*2-1)*dx*(1-ease(t,.61,.769)),
      y:c.y+side*(.055-.17*arc(turn))},enter),end,land)
    roll(p,mix(mix(Math.max(guess.w,guess.h)+7,side,enter),end.size,land),
      -16*arc(turn),turn,ease(t,.595,.748),ease(t,.71,seated),
      ease(t,0,.109)*(1-ease(t,seated,.925)))
  })
}

// Polished bevel, eye and point. Local origin is always the point; the eye
// trails it. The same tool is re-seated on the same glyph in the next shot.
function needle(parent){
  const g=group(parent)
  const shape='M0 0Q-72 -6 -156 -6L-378 -9Q-410 0 -378 9L-156 6Q-72 6 0 0Z'
  path(g,'#203867',shape,{transform:'translate(-2 4)',opacity:.17})
  path(g,'#5c7ec0',shape,{stroke:ink,'stroke-width':1.4})
  path(g,'#fcfdfe','M0 0Q-77 -5 -156 -5L-377 -8L-389 -3Z')
  path(g,pine,'M0 0L-385 4L-378 8L-156 5Z')
  node('ellipse',{cx:-357,cy:0,rx:24,ry:3.3,fill:leaf,stroke:ink,'stroke-width':1.6},g)
  return (p,len,width,deg,alpha)=>place(g,p.x,p.y,len/395,width/18,deg,alpha)
}

// A press of nine metal sorts: height records the value, not the difference.
function columns(s){
  const {A,B,root,w,h,c,shoot}=s, marks=orbit(A), start=marks[0]||A.pick(collatzWords)
  const end=B.pick(needleWords), oct=B.find(['10(?=月)','十(?=月)'])
  const width=Math.min(.9*w,1.53*h), step=width/9, unit=Math.min(h*.49,w*.94)/16
  const floor=c.y+unit*7.7, size=Math.min(step*.60,unit*1.66)
  const bed=rule(root,edge,1.4), sorts=values.map((n,i)=>{
    const g=group(root), block=group(g), color=i===2?rust:pine
    path(block,color,box(1,1),{transform:'translate(-.5 -.5)'})
    const top=path(g,i===2?'#4881f0':'#7e9ad0'), side=path(g,i===2?'#082866':'#101829')
    const ticks=rule(g,paper,1,'',{opacity:.44})
    const numeral=label(root,String(n),size,color)
    return {g,block,top,side,ticks,numeral}
  })
  const point=needle(root), length=Math.min(.69*h,w*1.23), thickness=clamp(width/900)*9+8
  const seat=ledge(end,c), sign=end.x<c.x?1:-1
  const tip={x:c.x,y:c.y-seat.dir*9*unit}
  const reach=Math.min(.65*length,Math.max(end.x,w-end.x))
  // Finish the swing on clean stock. Only the tip stays by the type as the
  // opposite side opens; withdraw before the second half of the gate (.895).
  return shoot(start,end,[.08,.304],[.805,.985,seat.cut],t=>{
    const press=ease(t,.047,.347), close=ease(t,.518,.721), vanish=ease(t,.624,.712)
    write(bed,{d:`M${c.x-width*press*(1-close)/2} ${floor}h${width*press*(1-close)}`,opacity:1-close})
    sorts.forEach(({g,block,top,side,ticks,numeral},i)=>{
      const n=values[i], mark=marks[i]||start, date=i===2&&oct
      const k=ease(t,.015+.009*i,.326+.009*i), rise=ease(t,.106+.009*i,.358+.009*i)
      const x=mix(mark.x,c.x+(i-4)*step*(1-close),k)
      const y=mix(mark.y,floor,k), bw=step*.60*(1-close)*rise, bh=mix(unit*n,length*.78,close)*rise
      const d=bw*.205
      place(g,x,y,1,1,0,(1-vanish)*rise)
      place(block,bw/2,0,bw,bh)
      write(top,{d:`M${-bw/2} ${-bh}l${d} ${-d}h${bw}l${-d} ${d}Z`})
      write(side,{d:`M${bw/2} 0l${d} ${-d}v${-bh}l${-d} ${d}Z`})
      let cuts=''
      for(let j=1;j<n;j++)cuts+=`M${-bw/2} ${-bh*j/n}h${bw*.39}`
      write(ticks,{d:cuts,opacity:.54*(1-close)})
      const launch=date?ease(t,.51,.70):0, retire=ease(t,.522,.646)
      const font=mix(mix(mark.size,size,k),date?oct.size:size,launch)
      const at={x,y:y-bh-d-size*.76*rise}
      const pos=date&&t>.51?between({x:c.x-2*step,y:floor-unit*10-step*.123-size*.76},oct,launch):at
      place(numeral,pos.x,pos.y,font/size,font/size,0,
        (marks[i]?ease(t,.01,.114):ease(t,.106,.243))*(1-(date?ease(t,.699,.746):retire)))
    })
    const swing=ease(t,.693,.805), stow=ease(t,.805,.889)
    const p=between(tip,seat,swing), closeUp=arc(ease(t,.615,.806))
    p.x-=sign*.10*w*arc(swing)
    point(p,mix(length*(1+.09*closeUp),reach,swing)*(1-stow),thickness*(1+1.24*closeUp)*(1-stow),
      -seat.dir*(90+sign*58*swing),ease(t,.632,.697)*(1-ease(t,.855,.889)))
  })
}

// A legible five-line identity. Each third of the deletion lives on its
// own slip, so the mark breaks apart with the three redundant equalities.
function abridge(s){
  const {A,B,w,h,c,shoot,root}=s, start=A.pick(needleWords), end=B.pick(shortWords)
  const width=Math.min(.85*w,1.34*h), pitch=Math.min(.134*h,.238*width)
  const font=Math.min(.55*pitch,width/10.7)
  const strip=group(root)
  path(strip,'#bcccea',box(.94*width,1.22*pitch),{transform:`translate(0 ${pitch*.067})`})
  path(strip,leaf,box(.94*width,1.22*pitch),{stroke:edge})
  rule(strip,pine,1,box(.921*width,1.1*pitch))
  const lines=['(a + b)²','= (a + b)(a + b)','= a(a + b) + b(a + b)','= a² + ab + ba + b²','= a² + 2ab + b²']
  const slips=lines.map((str,i)=>{
    const g=group(root), body=group(g), text=label(g,str,font,ink)
    write(text,{'font-style':'italic'})
    path(body,'#12203d',box(width,.92*pitch),{opacity:.16,transform:`translate(0 ${pitch*.063})`})
    path(body,leaf,box(width,.92*pitch),{stroke:edge,'stroke-width':1})
    path(body,'#c7d4ee',`M${-width/2} ${-.46*pitch}h${width*.023}v${pitch*.92}h${-width*.023}Z`)
    node('circle',{cx:width*.457,r:pitch*.043,fill:paper,stroke:edge},body)
    const cut=path(g,rust)
    return {g,body,text,cut,row:i-2}
  })
  // Set the two pieces against a measured space, *then* close the leading.
  // The italic overhang and the width of the equals sign vary by platform.
  const lhs=rect(slips[0].text).w||3.3*font, rhs=rect(slips[4].text).w||6.5*font
  const space=.56*font, fit=Math.min(.94,(.84*width-space)/(lhs+rhs))
  const tool=needle(root), slope=Math.atan2(-2.76*pitch,.88*width)*180/pi
  const seat=ledge(start,c), dock=ledge(end,c)
  const angle=-seat.dir*(90+(start.x<c.x?58:-58))
  const inset=.48*width*.69, dockX=Math.max(inset,Math.min(w-inset,end.x))
  return shoot(start,end,[.054,.298,seat.cut],[.855,.989,dock.cut],t=>{
    const open=ease(t,.008,.289), strike=ease(t,.278,.57)
    const spread=ease(t,.59,.691), join=ease(t,.634,.774)
    const glide=ease(t,.784,.855), fold=ease(t,.855,.918)
    const scale=mix(1,.69,glide)*(1-.9*fold)
    const middle=between(c,{x:mix(dockX,end.x,fold),y:dock.y+dock.dir*.70*pitch*scale},glide)
    place(strip,middle.x,middle.y,scale,scale,0,join*(1-ease(t,.898,.918)))
    for(const {g,body,text,cut,row} of slips){
      const delay=.024*(row+2), inwards=ease(t,.061+delay,.26+delay), keep=Math.abs(row)===2
      const toss=keep?0:ease(t,.543+delay,.74+delay)
      const side=row===0?-1:1
      const x=middle.x+side*toss*w*1.18, y=middle.y+row*pitch*(1-join)*scale
      place(g,x,y,scale,scale*(inwards+.03*(1-inwards))*(1-.64*arc(toss)),
        -9*(1-inwards)+side*19*toss,inwards*(1-ease(t,.865,.898)))
      write(body,{opacity:keep?1-ease(t,.645,.73):1})
      if(keep){
        const dx=row<0?-(rhs*fit+space)/2:(lhs*fit+space)/2
        place(text,dx*spread,0,mix(1,fit,spread))
      }else{
        const k=clamp(3*strike-1+row), x0=-(row+.46)*.88*width/3
        const dx=.92*.88*width/3*k, dy=-.8464*pitch*k
        write(cut,{d:`M${x0} ${.37*pitch}l${dx} ${dy}v${pitch*.13*k}l${-dx} ${-dy}Z`})
      }
    }
    const exit=ease(t,.55,.695), swing=ease(t,.113,.278)
    const point=between(seat,{x:c.x+width*(.88*strike-.44)+exit*w*.3,
      y:c.y+(1-2*strike)*1.38*pitch-exit*h*.26},swing)
    const turn=((180+slope-angle+540)%360)-180
    tool(point,width*.72*open,pitch*.16*(.28+.72*open),
      angle+turn*swing+11*arc(strike),ease(t,0,.069)*(1-exit))
  })
}

// Upper and lower banks of the current. The local deflection follows the
// force; transport continues after it is gone. No frame-to-frame simulation.
function water(s){
  const {root,w,h,c}=s, field=group(root), width=Math.min(.91*w,1.69*h)
  const em=width/13, fx=width*.423, gap=Math.max(.082*h,.94*em)
  path(field,pine,box(w+2,h+2))
  const banks=[]
  for(const sign of [-1,1])for(let i=0;i<12;i++){
    const color=i===0?glow:i%4===0?'#b0c4e9':'#7194d7'
    const line=rule(field,color,i%4===0?1.65:.86,'',{opacity:i===0?.72:.55})
    const wake=rule(field,sign===1?'#9ab5e8':paper,i%3===0?4:2,'',{
      opacity:.56,'stroke-linecap':'round','stroke-dasharray':`${18+i} ${93+i*9}`})
    banks.push({sign,i,line,wake})
  }
  const main=group(field), equation=label(main,'∂',em,leaf)
  node('tspan',{'font-size':'.62em',dy:'.29em'},equation).textContent='t'
  node('tspan',{dy:'-.18em'},equation).textContent='u + (u · ∇)u = νΔu − ∇p'
  write(equation,{textLength:width*.836,lengthAdjust:'spacingAndGlyphs'})
  const key=group(field)
  path(key,'#0c3076',box(1.87*em,1.29*em),{transform:`translate(0 ${em*.063})`})
  path(key,paper,box(1.87*em,1.29*em))
  rule(key,rust,1.6,box(1.73*em,1.15*em))
  const force=label(key,'+ f',em,rust)
  write(force,{'font-style':'italic',textLength:1.27*em,lengthAdjust:'spacingAndGlyphs'})
  const vector=path(key,glow)
  return (t,p,sx,sy,alpha,short)=>{
    const remove=ease(t,.517,.705), freed=ease(t,.572,.739)
    const speed=t*2*pi, amplitude=Math.min(w*.08,(c.y-gap)*.19)
    for(const {sign,i,line,wake} of banks){
      const r=i/11, y=sign*mix(gap,.48*h,r)
      // Leave a quiet channel around the equation, and taper the disturbance
      // at the outside edges so no traces escape as the field folds down.
      const span=amplitude*(.25+.54*Math.sin(r*pi))*(1-.67*r), wave=Math.sin(speed*1.5+2.4*r+sign)
      const excursion=sign>0?Math.min(gap*.32,amplitude):amplitude*1.6
      const bend=(1-freed)*excursion*(1-r)
      const x=fx*.80
      const d=`M${-c.x-3} ${y+span*wave}C${-c.x*.63} ${y-span*1.2} ${-c.x*.51} ${y+span*1.44} 0 ${y}S${x*.57} ${y+span*wave-bend} ${x} ${y-bend}S${c.x*.91} ${y-span*wave} ${c.x+3} ${y}`
      write(line,{d}); write(wake,{d,'stroke-dashoffset':-t*(w*.37+20*i)+63*i})
    }
    const lift=remove*(c.y+em), arrow=Math.min(.20*h,w*.24)*ease(t,.37,.507)*(1-remove)
    const tip=.85*em, b=.13*em
    write(vector,{d:`M-1 ${-tip}v${-arrow}h${-b}l${b+1} ${-b*1.45}l${b+1} ${b*1.45}H1V${-tip}Z`,opacity:arrow>1?1:0})
    place(main,-width*.081*(1-freed),0,1,1,0,ease(t,short ? .353 : .182,short ? .458 : .309))
    place(key,fx,-lift,1,1,0,ease(t,short ? .382 : .225,short ? .445 : .325)*(1-ease(t,.69,.705)))
    place(field,p.x,p.y,sx,sy,0,alpha)
  }
}
function stream(s,short){
  const {root,A,B,c,w,h,shoot}=s, start=A.pick(short?stopWords:shortWords), end=B.pick(short?needleWords:forceWords)
  const current=water(s), file=short?packet(s,start):null
  const underline=rule(root,pine,2.5)
  const target={x:end.x,y:end.y+end.h*.5}
  return shoot(start,end,short?[.06,.32,'y']:[.084,.307,'y'],[.776,.958,'y'],t=>{
    const enter=short?ease(t,.304,.445):ease(t,.039,.304)
    const drain=ease(t,.758,.962), narrow=ease(t,.827,.974)
    const source=short?c:{x:start.x,y:start.y+start.h*.46}
    const middle=between(between(source,c,enter),target,drain)
    const sx=mix(short?1:mix(start.w/w,1,ease(t,.014,.161)),end.w/w,narrow)
    const sy=mix(mix(.003,1,enter),2/h,drain)
    current(t,middle,sx,sy,ease(t,short?.299:.001,short?.352:.061)*(1-ease(t,.925,.981)),short)
    write(underline,{d:`M${target.x-end.w/2} ${target.y}h${end.w}`,opacity:ease(t,.914,.96)*(1-ease(t,.96,1))})
    if(!short)return
    if(t<=.31){file.open(t);return}
    // Short edition: the cancelled submission itself contracts to the +f slug.
    const k=ease(t,.31,.437), width=Math.min(.91*w,1.69*h)
    const p=between(c,{x:c.x+width*.423,y:c.y},k), alpha=1-ease(t,.389,.444)
    file.body(p,mix(file.width,width*.144,k),mix(file.height,width*.1,k),-6*(1-k),alpha)
    file.print(p,mix(.70*file.width,width*.133,k),mix(.325*file.width,width*.088,k),-9*(1-k),alpha,1-k)
  })
}

// The current comes back on the recto of seven sheets. The lower edge of
// each wave lags its upper edge, then the leaves square up into a pocket.
function leaves(s){
  const {root,w,h,c}=s, rootOfLeaves=group(root)
  const sheets=Array.from({length:7},(_,i)=>{
    const g=group(rootOfLeaves)
    const body=path(g,i%2?leaf:'#d0dbf0','',{stroke:'#6c90d6','stroke-width':1})
    const stripe=rule(g,pine,i%2?1.1:2)
    const gleam=rule(g,pine,3.2,'',{'stroke-dasharray':'38 13 4 29',opacity:.67})
    return {body,stripe,gleam}
  })
  return (t,start,width,height)=>{
    const spread=ease(t,0,.249), gather=ease(t,.217,.443)
    const mid=between({x:start.x,y:start.y+start.h*.5},c,spread)
    const half=mix(mix(start.w*.5,.51*w,spread),width*.5,gather)
    const pitch=mix(Math.min(w*.134,.086*h)*spread,height/7,gather)
    const a=Math.min(.26*h,.36*w)*spread*(1-gather)
    sheets.forEach(({body,stripe,gleam},i)=>{
      const y=mid.y+pitch*(i-3.5), l=mid.x-half, r=mid.x+half, bottom=y+pitch*1.02
      const depth=a*Math.sin(t*11-i*.37), lift=a*Math.cos(t*8-i*.27)
      const u=l+half*.74,v=r-half*.68
      const wave=(y,scale)=>`M${l} ${y}C${u} ${y+depth*scale} ${v} ${y-lift*scale} ${r} ${y}`
      write(body,{d:`${wave(y,1)}V${bottom}C${v} ${bottom-lift*.89} ${u} ${bottom+depth*.89} ${l} ${bottom}Z`})
      write(stripe,{d:wave(y+pitch*.42,.95)})
      write(gleam,{d:wave(y+pitch*.60,.93),'stroke-dashoffset':-t*w*.8})
    })
    place(rootOfLeaves,0,0,1,1,0,ease(t,0,.048)*(1-ease(t,.358,.431)))
  }
}

function returned(s){
  const {root,A,B,h,c,shoot}=s, start=A.pick(forceWords)
  const end=B.pick(['黎曼猜想','黎曼假设','黎曼假說','黎曼','Riemann','证明','投稿'])
  const wash=leaves(s), back=group(root)
  path(back,'#81a0de',box(320,220))
  const triangle='M-160 0H160L12 135Q0 146 -12 135Z'
  const open=path(back,'#b1c4ea',triangle,{stroke:edge})
  const file=packet(s,end), {width,height}=file
  const front=group(root)
  path(front,'#d7e1f2','M-160 -110L0 33L160 -110V110H-160Z',{stroke:edge})
  path(front,leaf,'M-160 110L-25 15H25L160 110Z',{stroke:edge})
  const lid=path(front,paper,triangle,{stroke:'#5c83ce','stroke-width':1.1})
  rule(front,pine,3,'M-142 84h53m-53 7h38')
  return shoot(start,end,[.06,.318,'y'],[.766,.94],t=>{
    const crease=ease(t,.271,.416), fold=ease(t,.398,.527), pull=ease(t,.471,.691)
    const land=ease(t,.728,.939), dim=ease(t,.833,.936)
    wash(t,start,width*1.09,height)
    const y=c.y+pull*(h*.62+height), turn=3*arc(crease)+7*pull
    for(const g of [front,back])place(g,c.x,y,width*1.09/320,height/220,turn,crease)
    place(lid,0,-110,1,Math.max(0,1-2*fold))
    place(open,0,-110,1,Math.min(0,1-2*fold))
    const p=between({x:c.x,y:c.y-.14*height*arc(pull)},end,land)
    const alpha=ease(t,.407,.479), angle=-6*pull*(1-land)
    file.body(p,mix(width*.92,width,pull)*(1-.93*land),
      mix(.78*height,height,pull)*(1-.93*land),angle,alpha*(1-dim))
    file.print(p,mix(.70*width,end.w+10,land),mix(.325*width,end.h+7,land),
      angle-3*pull*(1-land),alpha*(1-ease(t,.936,1)),1-dim)
  })
}

export const manuscripts={
  closed:env=>env.b.id==='kakeya'?stream(set(env),true):answers(set(env)),
  penalty:env=>chance(set(env)),
  collatz:env=>columns(set(env)),
  october:env=>abridge(set(env)),
  shorter:env=>stream(set(env),false),
  unforced:env=>returned(set(env))
}

