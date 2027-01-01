import {node, write, rect, drawing, pine, rust, glow} from './stage.mjs'
import {clamp, ease as E, mix as L} from './track.mjs'

const paper='#f4f7fd', ink='#111d36', brass='#457ff0', cream='#d6e0f3'
const roman='"Times New Roman", Times, serif'
const {sin,cos,PI,min,max}=Math
const each=(n,fn)=>Array.from({length:n},(_,i)=>fn(i))
const group=(g,attrs)=>node('g',attrs,g)
const box=(g,x,y,width,height,fill,attrs)=>node('rect',{x,y,width,height,fill,...attrs},g)
const dot=(g,cx,cy,r,fill,attrs)=>node('circle',{cx,cy,r,fill,...attrs},g)
const path=(g,d,stroke='none',width=1,fill='none',attrs)=>node('path',{d,stroke,'stroke-width':width,fill,...attrs},g)
const alpha=(g,k)=>g.setAttribute('opacity',clamp(k))
const pose=(g,x,y,s=1,r=0,sy=s)=>g.setAttribute('transform',`translate(${x} ${y}) rotate(${r}) scale(${s} ${sy})`)
function print(g,str,x,y,size,fill,font=roman,attrs){
  const el=node('text',{x,y,fill,'text-anchor':'middle','dominant-baseline':'central',
    'font-size':size,'font-family':font,...attrs},g)
  el.textContent=str
  return el
}

// Read the ink, not the centre of a wrapping h2. Merge font runs on one
// line; for a line break take the first glyph's position, not the gutter.
function read(words){
  const walker=document.createTreeWalker(words,4), runs=[]
  for(let n=walker.nextNode();n;n=walker.nextNode())if(n.data.trim())runs.push(n)
  const range=document.createRange()
  function measure(n,i,text){
    range.setStart(n,i); range.setEnd(n,i+text.length)
    const rs=Array.from(range.getClientRects()).filter(r=>r.width>0)
    if(!rs.length)return null
    if(Array.from(text).length>1&&rs.some(r=>r.top>=rs[0].bottom||r.bottom<=rs[0].top)){
      const first=measure(n,i,Array.from(text)[0])
      return first&&{...first,text,w:rs.reduce((sum,r)=>sum+r.width,0)}
    }
    const {left,top,width:w,height:h}=rs.length===1?rs[0]:range.getBoundingClientRect(), f=getComputedStyle(n.parentElement)
    return {x:left+w/2,y:top+h/2,w,h,text,size:parseFloat(f.fontSize),font:f.fontFamily,
      weight:f.fontWeight,style:f.fontStyle,n,i}
  }
  function find(...patterns){
    for(const re of patterns)for(const n of runs){
      const m=re.exec(n.data)
      if(m){const r=measure(n,m.index,m[0]); if(r)return r}
    }
    return null
  }
  function key(...patterns){
    const exact=find(...patterns)
    if(exact)return exact
    for(const n of runs)if(n.parentElement.closest('h2')){
      const m=/\S{1,2}/u.exec(n.data), r=measure(n,m.index,m[0])
      if(r)return r
    }
    return find(/\S/u)
  }
  function letters(run){
    let i=run.i
    return Array.from(run.text,ch=>{
      const r=measure(run.n,i,ch); i+=ch.length
      return r||run
    })
  }
  return {find,key,letters}
}
function impression(g,r,color){
  return print(g,r.text,0,0,r.size,color,r.font,{'font-style':r.style,'font-weight':r.weight,
    textLength:r.w,lengthAdjust:'spacingAndGlyphs'})
}
function block(el){
  const r=rect(el), {transform,transformOrigin,opacity}=el.style
  // The article itself owns the host's docking transform. Only its children fly.
  function at(p,x,y,s=1,angle=0,k=1){
    const home=x===p.x&&y===p.y&&s===1&&angle===0
    el.style.transformOrigin=home?transformOrigin:`${p.x-r.x}px ${p.y-r.y}px`
    el.style.transform=home?transform:`translate(${x-p.x}px,${y-p.y}px) rotate(${angle}deg) scale(${s})`
    el.style.opacity=k===1?opacity:k
  }
  return {el,r,at}
}
function page(section){
  const article=section.querySelector('article'), words=article.querySelector('.words')
  return {article,...block(words),...read(words)}
}
// A single opaque cut under the set. No cross-fade between two articles.
function film(build){
  return ({a,b,svg,stock,from,to})=>{
    const A=page(a), B=page(b), g=group(svg,{fill:ink,stroke:'none'})
    const w=innerWidth,h=innerHeight
    const paint=build({A,B,g,w,h,x:w/2,y:h/2,d:min(w,h),next:b.id,source:a.id})
    return time=>{
      const t=clamp(time), cut=t>=.5
      stock.style.background=(cut?to:from)||'transparent'
      A.article.style.opacity=cut?'0':'1'; B.article.style.opacity=cut?'1':'0'
      g.setAttribute('visibility',t===0||t===1?'hidden':'visible')
      paint(t)
    }
  }
}
function ground({g,w,h},color){
  const field=box(g,0,0,w,h,color)
  return (t,a,b,c,d)=>alpha(field,E(t,a,b)*(1-E(t,c,d)))
}
// Cut the *entire* negative, lettering and all, against the live positive.
// On the way out there is no translucent dark layer over destination ink.
function negative({g,w,h},name,color){
  const id='discovery-'+name
  const clip=node('clipPath',{id,clipPathUnits:'userSpaceOnUse'},node('defs',{},g.parentNode))
  const mask=node('path',{'clip-rule':'evenodd','fill-rule':'evenodd'},clip)
  g.setAttribute('clip-path',`url(#${id})`)
  const field=box(g,0,0,w,h,color)
  const full=`M0 0H${w}V${h}H0Z`
  return (enter,release,hole='')=>{
    alpha(field,enter)
    mask.setAttribute('d',full+hole)
    alpha(g,release===1?0:1)
  }
}
// k is distance FROM the actual line. The page follows the anchor, but not
// the full magnification of the loose type (no giant composited text layers).
function dolly(page,r,k,x,y,s=1,angle=0,opacity=1){
  page.at(r,L(r.x,x,k),L(r.y,y,k),L(1,s,k),angle*k,opacity)
}
function loose(g,r,k,x,y,size,angle=0){
  pose(g,L(r.x,x,k),L(r.y,y,k),L(1,size/r.size,k),angle*k)
}
const note=p=>p.key(/IMO\s*(?:金牌|Gold)/i,/金牌/,/IMO/i,/脚注|注脚/)
const count=p=>p.key(/十三|13/,/解法|解答/)
const formula=p=>p.key(/公式/,/回到|回去|回来/)
const track=p=>p.key(/跑道/,/赛道|跑步|赛跑|跑者|选手/)
const question=p=>p.key(/[？?]/,/有限/,/有理点/)

// 01. Reflect the portion of a leaf beyond x + slope*y = z. The verso
// and the newly exposed foot of the paper share exactly the same crease.
function folio({A,B,g,w,h,x,y,d}){
  const book=A.key(/答案/,/旧书|书上|书里|书/), ref=note(B), num=B.find(/46|四十六/)
  const slope=.52*w/h, reach=w+slope*h
  const defs=node('defs',{},g)
  function half(id){
    const clip=node('clipPath',{id:'discovery-'+id},defs)
    const edge=node('polygon',{},clip)
    return {edge,layer:group(g,{'clip-path':`url(#discovery-${id})`})}
  }
  const face=half('recto'), back=half('verso'), leaf=face.layer
  const grad=node('linearGradient',{id:'discovery-curl',gradientUnits:'userSpaceOnUse'},defs)
  for(const [offset,color] of [[0,'#779ce5'],[.18,'#c1d1f0'],[.62,'#fcfcfe'],[1,cream]])
    node('stop',{offset,'stop-color':color},grad)
  const fold=node('polygon',{fill:'url(#discovery-curl)',stroke:'#6b92dd'},back.layer)
  // Back of the old, vertically ruled leaf. Reflect its frame with the paper.
  const verso=group(back.layer,{opacity:.32})
  for(const k of [0,4])box(verso,.067*w+k,.067*h+k,.866*w-k*2,.866*h-k*2,'none',{stroke:ink})
  const n=Math.round(w/(.065*d))
  for(let i=1;i<n;i++)path(verso,`M${(.067+.866*i/n)*w} ${.067*h+4}v${.866*h-8}`,ink,.65)
  const sheet=group(leaf), m=min(.438*w,.72*h), left=x-m, bottom=y+.338*h
  box(sheet,0,0,w,h,pine)
  for(let i=4;i>=0;i--)box(sheet,left+i*2,-16,2*m,bottom+16+i*2,i%2?'#86a3dd':paper)
  const rule=y-.042*d, inset=left+.115*m, col=.704*m
  // Broken lines of type above the foot rule, never a fabricated quotation.
  for(let j=0;j<2;j++)for(let i=0;i<11;i++){
    const yy=rule-(i+1.8)*.044*d, xx=inset+j*.94*m
    box(sheet,xx,yy,col*(i%5===0?.63:1),.012*d,ink,{opacity:.14+.045*(i%3)})
  }
  path(sheet,`M${inset} ${rule}h${m*.76}`,ink,1.5)
  const size=min(.14*d,1.34*m*ref.size/ref.w), fx=inset+size*ref.w/ref.size/2, fy=rule+.122*d
  const label=impression(leaf,ref,ink), fol=num?impression(leaf,num,ink):print(leaf,'46',0,0,.083*d,ink)
  const shadow=path(leaf,'','#1a376f',.042*d,'none',{opacity:.15})
  return t=>{
    const u=E(t,0,.47), z=reach*(1-u)
    const edge=`${z},0 ${z-slope*h},${h}`
    face.edge.setAttribute('points',`${edge} ${w+1},${h} ${w+1},0`)
    back.edge.setAttribute('points',`${edge} -1,${h} -1,0`)
    const f=2/(1+slope*slope)
    verso.setAttribute('transform',`matrix(${1-f} ${-f*slope} ${-f*slope} ${f-1} ${f*z} ${f*z*slope})`)
    const reflect=([a,b])=>{const q=f*(a+slope*b-z);return [a-q,b-q*slope]}
    fold.setAttribute('points',[[0,0],[w,0],[w,h],[0,h]].map(reflect).join(' '))
    const depth=.28*d/Math.hypot(1,slope)
    write(grad,{x1:z,y1:0,x2:z-depth,y2:-slope*depth})
    shadow.setAttribute('d',`M${z} 0l${-slope*h} ${h}`); alpha(shadow,.14*(1-E(t,.4,.47)))
    dolly(A,book,u,book.x-.1*d,book.y-.045*d,.95,-3)
    const k=1-E(t,.566,.883)
    alpha(sheet,1-E(t,.643,.884)); alpha(leaf,1-E(t,.847,.946))
    loose(label,ref,k,fx,fy,size)
    if(num)loose(fol,num,k,x,bottom-.092*d,.083*d)
    else pose(fol,x,bottom-.092*d)
    alpha(fol,1-E(t,.655,.81))
    B.at(ref,L(ref.x,fx,k),L(ref.y,fy,k),min(2,L(1,size/ref.size,k)),0,E(t,.721,.893))
  }
}

// 02. Shelf coordinates: the badge of volume 13 is the camera origin.
function library(c){
  const {A,B,g,w,h,x,y,d}=c, a=note(A), b=count(B), wash=ground(c,cream)
  const s=min(w*.94/650,h/345), H=max(220,.43*h/s), base=.63*H
  const rack=group(g), board=group(rack)
  path(board,'M-1060 0h1640l-36 24h-1640Z','none',0,'#6192f2')
  box(board,-1096,24,1640,21,'#164196'); box(board,-1096,43,1640,4,ink)
  const volumes=each(13,i=>{
    const spine=group(rack), height=H*(1-.042*((i*7)%5)), top=base-height
    const cloth=[pine,'#15377b','#1f3661','#1b2c4d'][i%4]
    path(spine,`M-23 ${top}l10 -10h44l-10 10Z`,'none',0,paper)
    path(spine,`M21 ${top}l10 -10v${height}l-10 10Z`,'none',0,ink)
    box(spine,-23,top,46,height,i===12?rust:cloth,{rx:4})
    box(spine,-20,top+2,3,height-4,paper,{opacity:.16})
    for(const z of [top+9,top+14,-24,24,base-20,base-14])box(spine,-18,z,36,1.5,glow)
    if(i<12)print(spine,i+1,0,0,29,glow)
    return spine
  })
  const badge=print(g,13,0,0,29,glow)
  return t=>{
    const open=E(t,0,.34), close=E(t,.48,.765), off=E(t,.715,.88)
    wash(t,.09,.34,.73,.91)
    const scale=s*L(1,min(5,.175*d/(29*s)),close)
    const X=x+300*s*(1-close),Y=L(a.y+a.h*.65,y-.072*d,open)+.072*d*close
    dolly(A,a,open,x,Y-.31*d,.85,0,1-E(t,.1,.31))
    pose(rack,X,Y,scale); alpha(rack,1-off)
    pose(board,0,base,E(t,0,.24),0,E(t,0,.22))
    volumes.forEach((el,i)=>{
      const rise=E(t,.035+i*.018,.277+i*.018)
      pose(el,(i-12)*50,base*(1-rise),1,0,rise)
    })
    const k=1-E(t,.755,.975)
    pose(badge,L(b.x,X,k),L(b.y,Y,k),L(b.size/29,scale,k))
    alpha(badge,E(t,.434,.498)*(1-E(t,.79,.89)))
    dolly(B,b,k,x,y,1.7,0,E(t,.76,.895))
  }
}

// 03. Pull the old sorts out of the forme, then press new ones into it.
function typecase(c){
  const {A,B,g,x,y,d}=c, a=A.key(/解法|解答|题解/,/十三|13/), b=B.key(/系数/,/重写|改写|写成/)
  const wash=ground(c,paper), bench=group(g), unit=.32*d
  const tray=group(bench,{stroke:'#5885db',fill:'none'})
  box(tray,x-unit*1.035,y-unit*.53,unit*2.07,unit*1.09,'#c9d5ee')
  box(tray,x-unit,y-unit*.495,unit*2,unit*1.055,'#dfe6f3')
  path(tray,`M${x-unit} ${y}h${2*unit}M${x} ${y-.495*unit}v${1.055*unit}`,'#7498de',1,'none',{'stroke-dasharray':'3 6'})
  for(const i of [-1,1])for(const j of [-1,1]){
    const tick=path(tray,'M-15 0H0V-15',rust,1.7)
    pose(tick,x+i*unit*1.15,y+j*unit*.68,i,0,j)
  }
  const types=(page,run,incoming)=>{
    const letters=page.letters(run), pitch=min(unit,2.1*unit/letters.length)
    return letters.map((r,i)=>{
      const piece=group(bench), block=group(piece)
      box(block,-48,-48,96,106,'#345ba8',{rx:3})
      box(block,-48,-49,96,96,incoming?'#dcebff':pine,{rx:3})
      box(block,-44,-45,88,88,'none',{stroke:incoming?'#95b1e6':'#375285','stroke-width':.65})
      const stamp=impression(piece,r,incoming?ink:cream)
      const dest=x+(i-(letters.length-1)/2)*pitch
      return t=>{
        const dock=incoming?1-E(t,.665,.95):E(t,0,.32)
        const lift=incoming?1-E(t,.338+i*.039,.606+i*.039):E(t,.311+i*.034,.56+i*.034)
        const scale=L(r.size/.72,pitch,dock)*(1+.33*lift)/100
        const dy=incoming?1:-1
        pose(piece,L(r.x,dest,dock)+dy*lift*.142*d,L(r.y,y,dock)+dy*lift*.56*d,scale,dy*lift*13)
        pose(stamp,0,0,72/r.size)
        alpha(block,E(dock,.2,.66)); alpha(piece,E(dock,.075,.46)*(1-E(lift,.58,.94)))
      }
    })
  }
  const old=types(A,a,false), fresh=types(B,b,true)
  // The insertion mark belongs to the proof, not to either finished page.
  const caret=path(bench,'M-21 13L0 -13L21 13',rust,4,'none',{pathLength:1,'stroke-dasharray':1})
  return t=>{
    wash(t,.06,.285,.717,.925)
    dolly(A,a,E(t,0,.32),x,y,1.8); dolly(B,b,1-E(t,.665,.95),x,y,1.8)
    alpha(tray,E(t,.1,.29)*(1-E(t,.68,.83)))
    pose(caret,x,y+.208*d,d/540)
    caret.setAttribute('stroke-dashoffset',1-E(t,.25,.415)); alpha(caret,1-E(t,.62,.73))
    old.forEach(f=>f(t)); fresh.forEach(f=>f(t))
  }
}

const days=p=>p.key(/[八8]\s*(?:天|日|个昼夜)/, /八|\b8\b/, /封闭|密封/, /十道|10/)

// 04. Two ranks of five independently fed sheets. The two triangles at
// the hinge exchange depth order when the flap passes through edge-on.
function packet(c){
  const {A,B,g,x,y,h,d,source}=c, brief=source==='footnote'
  const a=brief?A.key(/46|四十六/,/脚注|注脚/):A.key(/系数/,/改写|重写/), b=days(B)
  const wash=ground(c,pine), mail=group(g), s=d/690
  const flap='M-295 -74H295L25 148Q0 165 -25 148Z'
  box(mail,-293,-61,600,367,'#0f182a')
  box(mail,-295,-74,590,355,'#1b5bd6')
  const underside=path(mail,flap,'#184eb7',1,'#407cf0')
  const slips=each(10,i=>{
    const card=group(mail)
    box(card,-51,0,102,270,i%2?paper:'#dfe6f5',{stroke:'#4272cf'})
    print(card,i+1,0,41,52,ink)
    for(const v of [85,100,115,130,145])box(card,-35,v,70,2,'#8da9e1')
    return card
  })
  path(mail,'M-295 -74L0 125L295 -74V281H-295Z','none',0,'#6b9af3')
  path(mail,'M-295 281L-40 63Q0 35 40 63L295 281Z','#135ce9',1.5,'#94b5f5')
  const top=group(mail)
  path(top,flap,'#2468ed',1.2,'#abc5f6')
  path(top,'M-252 -59L0 136L252 -59','#3272ee',1.3,'none',{'stroke-dasharray':'5 4'})
  const seal=group(g)
  dot(seal,0,0,76,rust); dot(seal,0,0,67,'none',{stroke:paper,'stroke-width':2})
  const stamp=impression(seal,b,paper)
  pose(stamp,0,0,min(50/b.size,113/b.w))
  return t=>{
    const enter=E(t,.014,.263), exit=E(t,.72,.94)
    wash(t,.06,.27,.75,.93)
    dolly(A,a,enter,brief?-d*.32:x,y-.29*d,.72,brief?-9:0,1-E(t,.07,.26))
    const Y=L(h+d*.47,y,enter)+exit*.68*h
    pose(mail,x,Y,s,(brief?-6:5)*(1-enter)+exit*9); alpha(mail,1-exit)
    slips.forEach((el,i)=>{
      const j=i%5, row=Math.floor(i/5), deal=E(t,.028+i*.009,.204+i*.009)
      const pack=E(t,.4+i*.006,.518+i*.006)
      const xx=(j-2)*112, yy=-319+row*143
      // Long edition: a fan fed from the line of type. Short: abandon
      // the folio on the left, feed the test from the opposite edge.
      const startX=brief?x/s+275:(a.x-x)/s
      const startY=(a.y-Y)/s+(brief?-140:0)
      pose(el,L(startX,xx,deal),L(L(startY,yy,deal),-54+row*29,pack),
        .58+.42*deal,(1-deal)*(brief?12:(j-2)*18))
      alpha(el,E(deal,0,.26))
    })
    const hinge=-cos(PI*E(t,.499,.648))
    for(const [side,k] of [[underside,min(0,hinge)],[top,max(0,hinge)]])pose(side,0,-74*(1-k),1,0,k)
    const press=E(t,.606,.699), land=E(t,.729,.959)
    const sy=y+105*s
    pose(seal,L(x,b.x,land),L(sy,b.y,land),L(s*(2.1-1.1*press),b.size/50,land),-10*(1-land))
    alpha(seal,press*(1-E(t,.798,.91)))
    dolly(B,b,1-land,x,sy,1.4,-10,E(t,.742,.918))
  }
}

// 05. Eight pairs of bookends in forced perspective. The vanishing point
// changes sides before the innermost word comes back towards the reader.
function returnPass(c){
  const {A,B,g,x,y,d,w,h}=c, a=days(A), b=formula(B), expose=negative(c,'bookends','#111a2b')
  const gates=each(8,i=>{
    const frame=group(g)
    for(const sign of [-1,1]){
      const half=group(frame,{transform:`scale(${sign} 1)`})
      path(half,'M108 -100H140V100H108V91H130V-91H108Z','none',0,i===0?glow:cream)
      path(half,'M130 -91V91L109 76V-76Z','none',0,i%2?'#1d53bc':'#37558e')
      path(half,'M108 91H130L109 76H91Z','none',0,brass)
      path(half,'M108 -91H130L109 -76H91Z','none',0,'#6089d9')
    }
    return frame
  })
  const word=impression(g,b,paper), sz=min(.185*d,.49*d*b.size/b.w)
  return t=>{
    const go=E(t,.016,.478), back=E(t,.475,.884), focus=E(t,.265,.71)
    dolly(A,a,go,x+.26*d,y,.45,8,1-E(t,.08,.281))
    const X=x+(.17*d*sin(2*PI*go-.9*PI)*sin(PI*go)+.26*d*(go+back-1))*(1-focus)
    const Y=y-.11*d*sin(PI*(go-back))*(1-focus)
    gates.forEach((el,i)=>{
      const f=i/7, r=L(.235+.52*focus,1,f), turn=1-go+back
      const size=d/245*r*(1+3.3*turn*turn)
      pose(el,L(X,x,f),L(Y,y,f),size,
        (1-f)*(go+back-1)*36+8*sin(PI*f)*sin(PI*go))
      alpha(el,E(t,.03+f*.015,.205+f*.087)*(1-E(t,.585+f*.01,.748+f*.06))*(.5+.5*f))
    })
    // The brackets part at the same printed word in both exposures. First
    // put paper through just that word, then open out to the rest of the line.
    const home=E(t,.695,.906), lock=E(t,.608,.7)
    const cx=L(X,b.x,home), cy=L(Y,b.y,home)
    const zoom=sz/b.size, s=L(L(zoom*L(.19,1,focus),min(1.6,zoom),lock),1,home)
    pose(word,cx,cy,s); alpha(word,E(t,.216,.417))
    B.at(b,cx,cy,min(1.6,s))
    const split=E(t,.7,.735), open=E(t,.735,.874)
    const dx=.54*b.w*s*split, dy=.58*b.h*s
    const left=L(cx-dx,0,open), right=L(cx+dx,w,open)
    const top=L(cy-dy,0,open), bottom=L(cy+dy,h,open)
    expose(E(t,.068,.291),open,split?`M${left} ${top}V${bottom}H${right}V${top}Z`:'')
  }
}

// 06. Both runners use the very same centreline and ground projection.
// Articulation is a function of distance travelled, not a clock.
function athlete(parent,color,shade){
  const body=group(parent,{'stroke-linecap':'round','stroke-linejoin':'round'})
  function limbs(fill){
    const arm=path(body,'',fill,7), leg=path(body,'',fill,10), shoe=path(body,'',fill,6)
    return phase=>{
      const stride=sin(phase), reach=max(0,-cos(phase))
      const kneeX=13+stride*19, kneeY=-29-reach*10
      const heelX=32*stride-22*reach, heelY=-4-23*reach-8*stride*stride
      leg.setAttribute('d',`M0 -52L${kneeX} ${kneeY}L${heelX} ${heelY}`)
      shoe.setAttribute('d',`M${heelX} ${heelY}l10 ${4-6*stride}`)
      arm.setAttribute('d',`M11 -82l${-9-18*stride} 18l${17-7*stride} ${-5+14*stride}`)
    }
  }
  const far=limbs(shade)
  path(body,'M-9 -52L0 -77Q5 -98 20 -86L10 -49Z','none',0,color)
  dot(body,18,-100,10,color)
  const near=limbs(color)
  return (x,y,phase,opacity)=>{
    pose(body,x,y-4*sin(phase)**2,1.22,11)
    far(phase+PI); near(phase); alpha(body,opacity)
  }
}
function race(c){
  const {A,B,g,x,y,d}=c, a=formula(A), b=track(B), wash=ground(c,paper)
  const field=group(g), floor=group(field,{transform:'scale(1 .64)'})
  const R=185, half=204, lap=`M${-half} ${R}H${half}a${R} ${R} 0 0 0 0 ${-2*R}H${-half}a${R} ${R} 0 0 0 0 ${2*R}Z`
  for(const [width,color] of [[101,pine],[96,paper],[86,'#95b3ec']])path(floor,lap,color,width)
  for(let i=-5;i<=5;i++)for(const side of [-1,1]){
    const dy=side*R
    path(floor,`M${i*36} ${dy-42}v${i===5?84:12}`,paper,i===5?5:2)
  }
  const runners=[athlete(field,pine,'#36599d'),athlete(field,rust,'#0b3079')]
  return t=>{
    const grow=E(t,.018,.342), end=E(t,.664,.982), open=grow-end
    wash(t,.075,.317,.692,.915)
    const front=E(t,.259,.463)-E(t,.563,.747)
    const p=t<.5?a:b, s=L(p.w/(2*half),d/(829-209*front),open)
    const X=L(p.x,x,open), Y=L(p.y+p.h*.54-.64*R*s,y,open)
    pose(field,X,Y,s,-11*open); alpha(field,E(open,.02,.42))
    dolly(A,a,grow,x,y-.21*d,1,0,1-E(t,.09,.291))
    dolly(B,b,1-end,x,y-.21*d,1,0,E(t,.707,.941))
    runners.forEach((run,i)=>{
      const u=E(t,.137,.856), distance=L(-132,2*half+265,u)-i*140
      const arc=(distance-clamp(distance/(2*half))*2*half)/R
      const xx=max(-half,min(half,distance-half))+R*sin(arc)
      run(xx,.64*R*cos(arc),distance/173*PI*2+i*1.8,E(t,.169+i*.039,.312+i*.038)*(1-E(t,.656+i*.04,.778+i*.041)))
    })
  }
}

// 07. A punctuation stop, not a plot of a real or rational locus.
function stop(c){
  const {A,B,g,x,y,d,source}=c, brief=source==='exam', a=brief?days(A):track(A), b=question(B)
  const wash=ground(c,paper), sheet=group(g), size=d/480
  const extras=brief?each(10,()=>print(sheet,'?',0,0,86,pine)):each(6,()=>dot(sheet,0,0,12,ink))
  const startX=max(.07*d,a.x-.37*d), startY=a.y+a.h*.54
  // A cut of type with a pear-shaped terminal and separate full stop.
  const q=group(sheet), hook=path(q,'M-6 58C-6 5 -3 -7 23 -42C58 -91 41 -138 2 -138C-29 -138 -55 -117 -42 -99C-15 -62 -80 -51 -77 -94C-74 -131 -35 -153 5 -153C79 -153 104 -90 64 -46C24 -3 7 0 6 58Z','none',0,ink)
  dot(q,0,111,25,ink)
  return t=>{
    const enter=E(t,0,.34), part=E(t,.298,.562), dock=E(t,.629,.963)
    wash(t,.075,.293,.707,.931)
    dolly(A,a,enter,brief?x:startX,y+.17*d,brief ? .72 : 1,0,1-E(t,.067,.28))
    if(brief){
      // Both rows exit. The new question is NOT one of the ten test items.
      extras.forEach((mark,i)=>{
        const row=i<5?-1:1, s=L(.9,1.55,part)
        pose(mark,x+(i%5-2)*.196*d*s,y+row*(.135+.51*part)*d,size*s)
        alpha(mark,E(t,.03+i*.01,.18+i*.01)*(1-E(t,.349,.526)))
      })
    }else extras.forEach((mark,i)=>{
      const u=E(t,.049+i*.026,.347+i*.033)
      pose(mark,L(startX,x,u),L(startY,y+111*size,u),size*(.56+.52*u))
      alpha(mark,E(t,.059+i*.022,.169+i*.022)*(1-E(u,.84,1)))
    })
    const u=E(t,.046,.319)
    const X=brief?x:L(startX,x,u), Y=brief?y:L(startY-111*size,y,u)
    const S=brief?size*L(.185,1,part):size
    pose(q,L(X,b.x,dock),L(Y,b.y,dock),L(S,b.size/315,dock))
    alpha(q,(brief?E(t,.322,.456):E(t,.067,.239))*(1-E(t,.747,.909)))
    const rise=brief?1:E(t,.188,.507)
    pose(hook,0,58*(1-rise),1,0,rise)
    dolly(B,b,1-dock,x,y,1.6,0,E(t,.714,.918))
  }
}

// The figure has a 380 x 292 viewBox. Keep its own vertex order, radii,
// two line styles and path direction, including at the reverse splice.
function network(page,parent,light){
  const figure=block(page.article.querySelector('figure')), svg=figure.el.querySelector('svg')
  const {x,y,scale}=drawing(svg), center={x:x+190*scale,y:y+146*scale}
  const frame=group(parent), ring=group(frame)
  const vertices=Array.from(svg.querySelectorAll('circle'),el=>({
    x:+el.getAttribute('cx')-190,y:+el.getAttribute('cy')-146,r:+el.getAttribute('r')
  }))
  const originals=svg.querySelectorAll('path'), edges=[]
  for(let i=1;i<vertices.length;i++)for(let j=0;j<i;j++){
    const ref=originals[edges.length], a=vertices[i], b=vertices[j]
    const accent=ref.classList.contains('accent'), dash=ref.getAttribute('stroke-dasharray')
    const el=node('line',{x1:a.x,y1:a.y,'stroke-width':1.5,
      stroke:accent?(light?glow:rust):(light?paper:pine),'stroke-dasharray':dash||'none'},ring)
    edges.push({a,b,el,order:min(i-j,6-i+j)-1,index:j})
  }
  const seats=vertices.map(({r})=>dot(ring,0,0,r,light?paper:pine))
  function project(X,Y,s,tilt,angle){
    pose(frame,X,Y,s,0,s*tilt); pose(ring,0,0,1,angle)
  }
  function draw(line,seat){
    for(const {el,a,b,order,index} of edges){
      const u=line(order,index)
      write(el,{x2:L(a.x,b.x,u),y2:L(a.y,b.y,u)})
    }
    seats.forEach((el,i)=>{
      const v=vertices[i], k=seat(i)
      pose(el,v.x*(2.1-1.1*k),v.y*(2.1-1.1*k),k)
    })
  }
  return {figure,center,scale,frame,project,draw}
}

// 08. Arrive edge-on at the table. Sit down first, then count the pairs.
function table(c){
  const {A,B,g,x,y,d}=c, a=question(A), b=B.key(/六个|六人|6\s*人/,/聚会|十五/)
  const wash=ground(c,cream), rim=group(g), net=network(B,g,false)
  dot(rim,0,9,161,pine); dot(rim,0,0,161,paper,{stroke:brass,'stroke-width':2})
  dot(rim,0,0,151,'none',{stroke:'#719aeb'})
  const {center,figure,scale}=net
  return t=>{
    const start=E(t,.035,.293), tilt=L(.16,1,E(t,.133,.508)), end=E(t,.635,.904)
    wash(t,.065,.263,.738,.943)
    dolly(A,a,start,x,y-.29*d,.65,0,1-E(t,.07,.224))
    const X=L(L(a.x,x,start),center.x,end), Y=L(L(a.y,y,start),center.y,end)
    const s=L(d/357,scale,end)
    pose(rim,X,Y,s*start,0,s*start*tilt); alpha(rim,1-E(t,.615,.849))
    net.project(X,Y,s,tilt,-48*(1-E(t,.124,.619)))
    net.draw((order,j)=>{
      const at=.33+.099*order+j*.007
      return E(t,at,at+.124)
    },i=>E(t,.112+i*.018,.246+i*.016))
    alpha(net.frame,1-E(t,.868,.969))
    figure.at(center,center.x,center.y,1,0,E(t,.864,.959))
    dolly(B,b,1-end,x,y,1,0,E(t,.705,.903))
  }
}

// 09. Discard *all* the relations. The measuring instrument starts a new
// construction; in particular no four vertices of the hexagon are reused.
function clearTable(c){
  const {A,g,x,y,d}=c, net=network(A,g,true), {figure,center,scale}=net
  const a=A.key(/十五|15/,/六人|六个/)
  return t=>{
    const move=E(t,.024,.261)
    figure.at(center,center.x,center.y,1,0,1-E(t,.01,.105))
    dolly(A,a,move,a.x-.18*d,a.y-.14*d,.85,0,1-E(t,.016,.168))
    net.project(L(center.x,x,move),L(center.y,y,move),L(scale,d/315,move),1,move*12)
    net.draw(order=>1-E(t,.048+order*.014,.169+order*.015),()=>1-E(t,.184,.276))
    alpha(net.frame,E(t,0,.09)*(1-E(t,.179,.262)))
  }
}
function clearQuestion({A,g,x,y,d}){
  const q=question(A), p=A.key(/有理点/,/点/,/有限/)
  const end=impression(g,q,paper)
  return t=>{
    const lift=E(t,0,.247)
    dolly(A,p,lift,x,y-.32*d,1.5,0,1-E(t,.04,.178))
    loose(end,q,lift,x,y-.28*d,.156*d)
    alpha(end,E(t,.04,.143)*(1-E(t,.146,.259)))
  }
}
function straightedge(g){
  const tool=group(g)
  box(tool,-60,4,440,57,'#0d1524')
  box(tool,-60,0,440,55,'#135dec'); box(tool,-60,0,440,51,'#a1bef7')
  box(tool,-60,0,440,4,paper)
  for(let i=-5;i<=37;i++){
    const major=i===0||i===32
    path(tool,`M${10*i} 0v${major?25:i%4===0?17:9}`,ink,major?1.9:.78)
  }
  print(tool,'0',0,36,18,ink); print(tool,'1',320,36,18,ink)
  return tool
}
// Solve, reset and dragging can change the board without changing shots.
// Compare DOM attributes first: no layout reads for an unchanged projection.
// Include endpoints, not just the count: a drag may keep the same edge count.
function registerPlane(article,cached){
  const plane=article.querySelector('#plane')
  const svg=plane?.matches('svg')?plane:plane?.querySelector('svg')
  if(!svg)return null
  const circles=svg.querySelectorAll('circle'), handles=article.querySelectorAll('[data-handle]')
  const segments=svg.querySelectorAll('line')
  const marks=[plane,svg,circles.length,handles.length,segments.length]
  function sample(el,...names){
    marks.push(el.getAttribute('class'),el.getAttribute('style'),el.getAttribute('transform'))
    for(const name of names)marks.push(el.getAttribute(name))
  }
  if(plane!==svg)sample(plane)
  sample(svg,'viewBox','width','height','preserveAspectRatio')
  for(const el of circles)sample(el,'cx','cy','r')
  for(const el of handles)sample(el,'data-handle')
  for(const el of segments)sample(el,'x1','y1','x2','y2')
  if(cached&&marks.length===cached.marks.length&&marks.every((v,i)=>v===cached.marks[i]))return cached

  // Project HTML centers and SVG links together into viewport pixels.
  const centers=els=>Array.from(els,rect).filter(r=>r.w>0&&r.h>0).map(r=>[r.cx,r.cy])
  const distance=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1])
  const pair=ps=>ps.length===2&&distance(ps[0],ps[1])>1
  const byX=(a,b)=>a[0]-b[0]
  let lower=centers(circles), upper=centers(handles)
  // Lines can already be laid out before the button boxes on a cold entry.
  // Project their true endpoints, accounting for viewBox and ancestor transforms.
  const lines=Array.from(segments,line=>{
    const m=line.getScreenCTM()
    if(!m)return null
    const at=(x,y)=>[m.a*x+m.c*y+m.e,m.b*x+m.d*y+m.f]
    return [at(line.x1.baseVal.value,line.y1.baseVal.value),at(line.x2.baseVal.value,line.y2.baseVal.value)]
  }).filter(Boolean)
  if((!pair(lower)||!pair(upper))&&lines.length===4){
    const ends=[]
    for(const p of lines.flat())if(!ends.some(q=>distance(p,q)<1))ends.push(p)
    if(ends.length===4){
      ends.sort((a,b)=>a[1]-b[1])
      if(!pair(lower))lower=ends.slice(2)
      if(!pair(upper))upper=ends.slice(0,2)
    }
  }
  if(!pair(lower)||!pair(upper))return null
  const pins=[...lower.sort(byX),...upper.sort(byX).reverse()]
  const [x,y]=pins[0], side=distance(pins[0],pins[1])
  // Reverse entry after a drag need not have four edges. Keep only links
  // actually present once the calibration marks have left the picture.
  const links=pins.map((p,i)=>{
    const q=pins[(i+1)%4], near=(a,b)=>distance(a,b)<max(3,side*.035)
    return lines.some(([a,b])=>(near(a,p)&&near(b,q))||(near(b,p)&&near(a,q)))
  })
  return {marks,x,y,side,links,local:pins.map(([u,v])=>[320*(u-x)/side,320*(v-y)/side])}
}
function measure(c){
  const {B,g,x,y,w,h,d,source}=c, approach=.666, release=.853
  let target=registerPlane(B.article)
  const expose=negative(c,'straightedge',pine)
  const leave=source==='party'?clearTable(c):clearQuestion(c)
  const title=B.key(/单位距离/,/正方形/,/距离|四条/)
  const rig=group(g), tool=straightedge(rig), ruler=group(rig), build=group(ruler)
  const base=path(build,'',paper,2.8), swing=group(build), sweep=group(build)
  const arc=path(build,'M0 0A320 320 0 0 1 320 -320',glow,1,'none',{pathLength:1,'stroke-dasharray':1})
  path(swing,'M-320 0H0',glow,4)
  for(let i=1;i<16;i++)path(swing,`M${-20*i} 0v${i%4?5:11}`,brass,1.2)
  dot(swing,-320,0,6,glow)
  const right=path(build,'M320 0V-320',paper,2.8)
  const top=path(build,'',paper,2.8)
  path(sweep,'M0 0V-320',paper,2.8)
  dot(sweep,0,-320,5,glow)
  const square=path(build,'M302 0V-18H320',glow,1.6)
  const edges=each(4,()=>path(ruler,'',paper,2.8))
  const points=[[0,0],[320,0],[320,-320],[0,-320]].map(([u,v])=>{
    const p=group(ruler)
    dot(p,0,0,9,pine,{stroke:paper,'stroke-width':1.4}); dot(p,0,0,5.5,glow)
    return {p,u,v}
  })
  const ones=[[160,29],[347,-160],[160,-349],[-27,-160]].map(([u,v])=>print(ruler,1,u,v,35,glow))
  return t=>{
    // Once fully exposed the board can change between paints. Invalidate now
    // so even a direct jump back to .775 projects the current board. Inside
    // the wipe check for edits on every sample, before moving the rig.
    if(t>=release)target=null
    else if(t>approach)target=registerPlane(B.article,target)
    leave(t)
    const enter=E(t,.045,.187), trace=E(t,.188,.324), pivot=E(t,.326,.492), copy=E(t,.491,.624)
    const dock=E(t,approach,.773), fit=E(t,.724,.773), open=E(t,.778,release)
    // Lower-left is the rig origin. Without a laid-out plane, hold the
    // construction for the wipe rather than inventing corners from .visual.
    const D=.635*d, X=x-D/2, Y=y+D/2*sin(pivot*PI/2)
    pose(rig,L(X,target?.x??X,dock),L(Y,target?.y??Y,dock),L(D,target?.side??D,dock)/320)
    pose(tool,-.86*(1-enter)*w*320/(.635*d),65*(1-enter)+90*E(t,.325,.469),1,-8*(1-enter))
    alpha(tool,enter*(1-E(t,.328,.455)))
    base.setAttribute('d',`M0 0H${320*trace}`)
    pose(swing,320,0,1,90*pivot)
    alpha(swing,E(t,.298,.354)*(1-E(t,.469,.518)))
    arc.setAttribute('stroke-dashoffset',1-pivot); alpha(arc,1-E(t,.477,.601))
    const units=1-E(t,.684,.724)
    alpha(right,E(t,.466,.5)); alpha(square,E(t,.49,.552)*units)
    top.setAttribute('d',`M320 -320H${320*(1-copy)}`)
    pose(sweep,320*(1-copy),0); alpha(sweep,E(t,.484,.517))
    const pins=points.map(({p,u,v},i)=>{
      const z=[.164,.289,.457,.586][i], k=E(t,z,z+.05)
      const [tx,ty]=target?.local[i]??[u,v]
      const at=[L(u,tx,fit),L(v,ty,fit)]
      pose(p,at[0],at[1],k+.42*sin(PI*k))
      return at
    })
    ones.forEach((one,i)=>{
      const z=[.343,.49,.608,.626][i]
      alpha(one,E(t,z,z+.042)*units)
    })
    // Only after all four 1s retire may the control points depart from square.
    alpha(build,fit?0:1)
    edges.forEach((edge,i)=>{
      edge.setAttribute('d',`M${pins[i]}L${pins[(i+1)%4]}`)
      alpha(edge,fit?(!target||target.links[i]?1:1-fit):0)
    })
    // Reveal native ink from the lower edge up. The masks never touch the
    // plane or its controls. At .853 the entire stage is out of the picture.
    const level=h*(1-open), tilt=.13*h*sin(PI*open)
    expose(E(t,.014,.185),open,open?`M0 ${level+tilt}V${h}H${w}V${level-tilt}Z`:'')
    dolly(B,title,1-E(t,.778,.935),title.x-(w>h?.07*d:0),title.y-(w>h?0:.062*d))
  }
}

export const discovery={
  'first-pages':film(folio),
  footnote:film(c=>c.next==='shelves'?library(c):packet(c)),
  shelves:film(typecase),
  coefficients:film(packet),
  exam:film(c=>c.next==='fel'?returnPass(c):stop(c)),
  fel:film(race),
  runners:film(stop),
  curve:film(c=>c.next==='party'?table(c):measure(c)),
  party:film(measure)
}
