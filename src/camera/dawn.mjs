import {node,write,rect,drawing,pine,rust,tint} from './stage.mjs'
import {mix,ease} from './track.mjs'

const paper='#f4f7fd', ink='#111d36', edge='#95afe2', light='#f5f9ff'
const song='"Songti SC", SimSun, serif', times='"Times New Roman", serif'
const pi=Math.PI, turn=2*pi
const list=(n,f)=>Array.from({length:n},(_,i)=>f(i))
const group=(p,attrs)=>node('g',attrs,p)
const alpha=(el,v)=>el.setAttribute('opacity',v)
const box=(p,x,y,width,height,fill,attrs)=>node('rect',{x,y,width,height,fill,...attrs},p)
const stroke=(p,d,color,w=1,attrs)=>node('path',{d,fill:'none',stroke:color,'stroke-width':w,...attrs},p)
const disc=(p,r,fill,attrs)=>node('circle',{r,fill,...attrs},p)
function label(p,str,x,y,size,fill=ink,family=song,weight=400){
  const el=node('text',{x,y,fill,'text-anchor':'middle','dominant-baseline':'central',
    'font-size':size,'font-family':family,'font-weight':weight},p)
  el.textContent=str
  return el
}
function pose(el,x,y,sx=1,sy=sx,degrees=0){
  el.setAttribute('transform',`translate(${x} ${y}) rotate(${degrees}) scale(${sx} ${sy})`)
}
function ringPath(x,y,r){
  return `M${x-r} ${y}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0`
}
function palette(el,fallback,prop='color'){
  const value=el&&getComputedStyle(el)[prop]
  return !value||value==='none'||value==='currentColor'?fallback:value
}

// Read across inline emphasis, Chinese/ASCII spaces and line breaks. The Range
// is discarded here; not even a font or a bounding box is read on the track.
function type(el){
  const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT), chars=[]
  let line='',text
  while((text=walker.nextNode())){
    let offset=0
    for(const ch of text.data){
      if(!/\s/u.test(ch)){
        for(let i=0;i<ch.length;i++)chars.push({text,start:offset,end:offset+ch.length})
        line+=ch
      }
      offset+=ch.length
    }
  }
  const range=document.createRange()
  function read(i,n){
    const l=chars[i],r=chars[i+n-1]
    if(!l||!r)return null
    range.setStart(l.text,l.start)
    range.setEnd(r.text,r.end)
    const bounds=rect(range),host=l.text.parentElement
    if(!bounds.h||!bounds.w)return null
    const f=getComputedStyle(host)
    return {...bounds,host,str:line.slice(i,i+n),size:parseFloat(f.fontSize),family:f.fontFamily,
      weight:f.fontWeight,color:f.color}
  }
  return {line,read}
}
function find(el,...choices){
  const run=type(el)
  for(const re of choices){
    const m=re.exec(run.line)
    if(!m)continue
    const mark=run.read(m.index,m[0].length)
    if(mark&&mark.h<mark.size*1.85)return mark
    const first=run.read(m.index,1)
    if(first)return first
  }
  const h=el.querySelector('h2')||el
  return type(h).read(0,1)||{...rect(h),str:'',host:h,size:24,color:ink,family:song,weight:400}
}
function page(el){
  const art=el.querySelector('article'), drawingEl=art.querySelector('figure svg')
  const words=art.querySelector('.words')||art
  const d=drawingEl&&drawing(drawingEl)
  return {id:el.id,art,words,svg:drawingEl,d,opacity:drawingEl?.style.opacity}
}
function seed(a){
  switch(a.id){
    case 'answer-line':return find(a.art,/1946/)
    case 'arithmetic':{
      const row=a.svg.querySelectorAll('circle'),last=[...row].reverse().find(c=>+c.getAttribute('opacity')===1)
      return last?rect(last):find(a.words,/25[.．]5/)
    }
    case 'words':return find(a.words.querySelector('blockquote')||a.words,/。|？|！/,/算术|加法/,/题/)
    case 'cap':return find(a.words,/打分|评分|得分|计分|分数/,/点/)
    case 'silver':return rect(a.svg.querySelector('path'))
    case 'aime':return find(a.art,/整数/,/答案/,/AIME/i)
    case 'mail':return find(a.words.querySelector('blockquote')||a.words,/黎曼/,/证明/,/猜想/)
  }
}
// A diagram is either native or on the rostrum, never a double exposure.
function substitute(page,copy,on){
  page.svg.style.opacity=on?'0':page.opacity
  alpha(copy,on?1:0)
}
function shot(context,build){
  const {svg,stock,from,to}=context
  const a=page(context.a),b=page(context.b),w=innerWidth,h=innerHeight
  const root=group(svg,{fill:'none',stroke:'none','pointer-events':'none'})
  const face=(!to||to==='transparent'||to==='rgba(0, 0, 0, 0)')?paper:to
  const ground=box(root,0,0,w,h,b.id==='spheres'?face:paper)
  const play=build({a,b,w,h,x:w/2,y:h/2,root,face,start:seed(a)})
  return t=>{
    // Change stocks only behind an opaque sheet. Leave docking transforms alone.
    stock.style.background=(t<.5?from:to)||'transparent'
    alpha(ground,a.id==='answer-line'?0:ease(t,.213,.4)*(1-ease(t,.64,.91)))
    a.art.style.opacity=1-ease(t,.055,.3)
    b.art.style.opacity=ease(t,.7,.94)
    play(t)
    alpha(root,t===1?0:1)
  }
}

// The source SVG is the register. Batch equal-density holes in each line;
// neither the light holes nor the second sample are copies of the first.
function samples(page){
  const marks=[...page.svg.querySelectorAll('circle')]
  return [marks.slice(0,200),marks.slice(200)].map(circles=>{
    const color=palette(circles[0],ink,'fill')
    const rows=list(20,j=>{
      const row=circles.slice(j*10,j*10+10),paths=new Map()
      for(const c of row){
        const strength=Number(c.getAttribute('opacity')??1)
        paths.set(strength,(paths.get(strength)||'')+ringPath(+c.getAttribute('cx'),0,+c.getAttribute('r')))
      }
      return {v:+row[0].getAttribute('cy'),paths}
    })
    return {color,rows,
      mid:(+circles[0].getAttribute('cx') + +circles[9].getAttribute('cx'))/2}
  })
}
function impression(parent,row,color){
  const g=group(parent,{fill:color})
  for(const [density,d] of row.paths)node('path',{d,opacity:density},g)
  return g
}

// Let the lower bar of the equals sign become an eighty-year rule. Leave
// the last six ticks unlabelled until the sum returns on the blue page.
function opening({a,b,w,h,x,y,root,start}){
  const heading=a.art.querySelector('h2'),bounds=rect(heading)
  const equals=find(heading,/=/),em=equals.size
  const gap=start.x+start.w-bounds.x+em*.08
  const left=equals.x-bounds.x-em*.04,right=equals.x-bounds.x+equals.w+em*.09
  const middle=equals.cy-bounds.y
  const cut='polygon(-10% -50%,110% -50%,110% 150%,'+right+'px 150%,'+right+'px '+middle+'px,'+
    left+'px '+middle+'px,'+left+'px 150%,-10% 150%)'
  heading.style.transformOrigin=(start.cx-bounds.x)+'px '+(start.cy-bounds.y)+'px'
  // Move the actual year on the GPT-3 page. Its final position is the
  // original line box, so there is no switch between two kinds of type.
  const legend=b.words.querySelector('.close-year')||b.words.querySelector('small')
  const target=rect(legend),targetSize=parseFloat(getComputedStyle(legend).fontSize)
  // The timeline spans the viewport, even when the article is narrower.
  // The camera restores the article's clip when this shot ends.
  b.art.style.overflowX='visible'
  const figure=b.svg.closest('figure')
  const small=Math.min(w*.087,h*.128),width=Math.min(w*.8,h*1.47)
  const large=width*targetSize/target.w
  const first=w*.15,last=w*.85,pitch=(last-first)/74
  const base=y+em*.56,weight=Math.max(1.2,em*.014)
  const rule=box(root,0,0,0,0,ink,{'data-rule':'years'})
  const scale=group(root)
  const ticks=stroke(scale,'',pine,Math.max(1,small*.012))
  const dates=[1960,1980,2000].map(date=>({
    at:date-1946,el:label(scale,date,0,0,Math.max(13,small*.37),pine,times)
  }))
  return t=>{
    const lower=ease(Math.sqrt(t),0,.219),extend=ease(t,.019,.106)
    const erase=ease(Math.sqrt(t),.028,.215),place=ease(t,.024,.129)
    const read=ease(t,.108,.304),zoom=ease(t,.424,.653),dock=ease(t,.819,.959)
    // Keep the printed year itself on the page. Only the operator, addend
    // and cursor lose ink as the lower stroke clears the type.
    const tail='rgba(0,0,0,'+(1-erase)+')'
    heading.style.maskImage='linear-gradient(to right,black '+gap+'px,'+tail+' '+gap+'px)'
    heading.style.clipPath=t===0?'':cut
    const dx=mix(start.cx,first,place)-start.cx
    heading.style.transform='translateX('+dx+'px) scale('+mix(1,small/em,place)+')'
    a.art.style.opacity=1-ease(t,.37,.435)

    const cx=mix(mix(last,x,zoom),target.cx,dock)
    const cy=mix(mix(y,y-large*.055,zoom),target.cy,dock)
    const size=mix(mix(small,large,zoom),targetSize,dock)
    const half=.5*size*target.w/targetSize
    const baseline=mix(base,cy+.48*size,zoom)
    const thickness=mix(mix(em*.04,weight,lower),size*.022,zoom)
    const l=mix(mix(equals.x+em*.02,first,extend),cx-half,zoom)
    const r=mix(mix(equals.x+em*.545,first+80*pitch,extend),cx+half,zoom)
    write(rule,{x:l,y:mix(equals.cy+em*.085,baseline,lower)-thickness/2,
      width:r-l,height:thickness,fill:tint(ink,rust,zoom),opacity:t===0?0:1-ease(dock,.34,.92)})

    let d=''
    for(let i=0;i<=80;i++){
      const rise=ease(read*80-i,-4,0)
      if(!rise)break
      const major=i===0||i===74,decade=(1946+i)%10===0
      const height=small*(major?.32:decade?.23:.095)
      d+='M'+(first+i*pitch)+' '+base+'v'+(height*rise*(major?-1:1))
    }
    write(ticks,{d,opacity:ease(t,.106,.132)})
    for(const {el,at} of dates)write(el,{x:first+pitch*at,y:base+small*.55,opacity:ease(read*80-at,-4,3)})
    alpha(scale,1-ease(t,.368,.424))

    b.art.style.opacity=1
    figure.style.opacity=ease(t,.875,.98)
    b.words.style.opacity=ease(t,.24,.31)
    const move='translate('+(cx-target.cx)+'px,'+(cy-target.cy)+'px) scale('+size/targetSize+')'
    b.words.style.setProperty('--opening-year',dock===1?'none':move)
    b.words.style.setProperty('--opening-details',ease(t,.946,.992))
  }
}

// A stick must never straddle a real line break. Read one character past
// the last available score row to distinguish a complete line from a cut.
function printLines(paragraph){
  const run=type(paragraph),lines=[]
  let index=0,n=0,last
  for(const ch of run.line){
    const mark=run.read(index,ch.length)
    index+=ch.length
    if(!mark)continue
    if(!last||mark.cx<=last.cx||Math.abs(mark.cy-last.cy)>.55*Math.min(mark.h,last.h))lines.push([])
    const line=lines[lines.length-1]
    if(n===40){
      if(n-line.length>=18)lines.pop()
      break
    }
    line.push(mark)
    last=mark
    n++
  }
  return n?lines:[[find(paragraph,/./)]]
}

// Turn the two score arrays into the four digits the reader sees next.
// A page without a year insert lands on its first printed line instead.
function prose({a,b,w,h,x,y,root}){
  const arrival=b.words.querySelector('[data-form=year] .subject')||b.words.querySelector('blockquote,p')||b.words
  const lines=printLines(arrival),letters=lines.flat(),n=letters.length
  const columns=Math.ceil(Math.sqrt(n*Math.min(2.2,w/h)))
  const sticks=lines.flatMap(line=>{
    const parts=Math.ceil(line.length/columns),stride=line.length/parts
    return list(parts,i=>line.slice(Math.ceil(i*stride),Math.ceil((i+1)*stride)))
  })
  const count=sticks.length,unit=Math.min(w*.84/columns,h*.68/count,114)
  const frame=rect(b.art),clip=b.art.style.clipPath
  const top=Math.min(...letters.map(l=>l.y)),bottom=Math.max(...letters.map(l=>l.y+l.h))
  const left=Math.min(...letters.map(l=>l.x)),right=Math.max(...letters.map(l=>l.x+l.w))
  const insets=[top-frame.y,frame.x+frame.w-right,frame.y+frame.h-bottom,left-frame.x]
  const pitch=Math.min(unit,1.32*Math.max(...letters.map(l=>Math.max(l.h,l.size))))
  const centre=Math.max(count*pitch/2,Math.min(h-count*pitch/2,mix(y,(top+bottom)/2,.67)))
  const blocks=group(root)
  const tiles=sticks.flatMap((stick,row)=>stick.map((letter,col)=>{
    const tx=x+(col-(stick.length-1)/2)*unit,ty=y+(row-(count-1)/2)*unit
    const lane=centre+(row-(count-1)/2)*pitch
    const g=group(blocks),wood=group(g)
    box(wood,-.465,-.46,.93,.92,pine,{rx:.03})
    box(wood,-.455,-.45,.91,.09,'#273f6e')
    const side=group(g)
    box(side,-.46,-.46,.92,.92,light,{stroke:edge,'stroke-width':.018,rx:.02})
    stroke(side,'M-.4 .39H.4',edge,.018)
    const plus=stroke(g,'M-.29 0H.29M0 -.29V.29',paper,.068)
    const face=group(g)
    label(face,letter.str,0,0,letter.size,letter.color,letter.family,letter.weight)
    return {letter,tx,ty,lane,g,wood,side,plus,face,delay:.085*(col+row)/(columns+count)}
  }))
  const rows=group(root)
  const bands=samples(a).flatMap(({rows:lines,color,mid})=>lines.map(row=>({
    g:impression(rows,row,color),mid,cx:a.d.x+mid*a.d.scale,cy:a.d.y+row.v*a.d.scale
  })))
  const release=.886
  return t=>{
    substitute(a,rows,t>0&&t<.49)
    a.art.style.opacity=1-ease(t,.006,.126)
    // Only one owner of the ink. First expose the registered native lines,
    // then open the crop to the rest of the article, never a crossfade.
    const open=ease(t,release,.985)
    alpha(blocks,t<release?1:0)
    b.art.style.opacity=t<release?0:1
    b.art.style.clipPath=t<release||open===1?clip:
      `inset(${insets.map(v=>v*(1-open)-2+'px').join(' ')})`
    if(t>=release)return
    // No stagger on the return. Shrink each whole block to its measured
    // advance in a separate lane. Only then can lanes merge vertically.
    const fit=ease(t,.686,.797),seat=ease(t,.797,.877),gather=ease(t,.008,.143)
    for(let i=0;i<tiles.length;i++){
      const {letter:l,tx,ty,lane,g,wood,side,plus,face,delay}=tiles[i]
      const arrive=ease(t-delay,.143,.334),turnOver=ease(t-delay,.35,.488)
      const tilt=Math.cos(pi*turnOver),lip=Math.sin(pi*turnOver)*.18
      const size=unit*(.12+.88*arrive),source=bands[i]
      const k=ease(t-delay*.66,.143,.334)
      const px=mix(mix(source.cx,tx,k),l.cx,fit)
      const py=mix(mix(mix(source.cy,ty,k)-.36*unit*Math.sin(pi*k),lane,fit),l.cy,seat)
      const sx=mix(size,l.w,fit),sy=mix(size,l.size,fit)
      pose(g,px,py,sx,sy)
      alpha(wood,arrive*(1-fit))
      pose(wood,0,.076,1,Math.abs(tilt)+lip)
      alpha(side,turnOver>.5?1-fit:0)
      pose(side,0,-lip/2,1,Math.abs(tilt))
      alpha(plus,turnOver<.5?arrive:0)
      pose(plus,0,-lip/2,1,Math.abs(tilt)*arrive)
      const body=mix(.66*size/l.size,1,fit)
      pose(face,0,-lip/2,body/sx,body*Math.abs(tilt)/sy)
      alpha(face,turnOver>.5?1:0)
    }
    bands.forEach(({g,mid,cx,cy},i)=>{
      const {tx,ty,delay}=tiles[i%n],k=ease(t-delay*.66,.143,.334)
      const sx=mix(a.d.scale*(1-.34*gather),unit/240,k),sy=mix(a.d.scale*(1-.12*gather),unit/118,k)
      pose(g,mix(cx,tx,k)-mid*sx,mix(cy,ty,k)-.36*unit*Math.sin(pi*k),sx,sy)
      alpha(g,1-ease(k,.6,1))
    })
  }
}

// A small, checkable search, not a claimed optimum. In the first trial the
// hollow stop lies on the long diagonal. Shift one pitch: all five slopes differ.
function search({w,h,x,y,root,b,start}){
  const goal=find(b.art,/三点共线/,/直线/,/共线/,/点/)
  const f=Math.min(w/6.35,h/6.65,148), pins=[[0,0],[2,1],[4,4],[0,3],[3,4]]
  const field=group(root),base=group(field)
  box(base,-.58,-.46,5.16,5.16,ink,{opacity:.1})
  box(base,-.6,-.57,5.2,5.2,edge,{stroke:ink,'stroke-width':.01})
  box(base,-.6,-.63,5.2,5.2,light,{stroke:pine,'stroke-width':.014})
  const rules=group(base)
  for(let i=0;i<5;i++){
    stroke(rules,`M-.36 ${i}h4.72M${i} -.37v4.7`,pine,.012,{opacity:.44})
    for(let j=0;j<5;j++)disc(rules,.04,pine,{cx:i,cy:j})
  }
  const fans=stroke(field,'',pine,.023),fault=stroke(field,'M-.38 -.38L4.38 4.38',rust,.041)
  function counter(){
    const g=group(field)
    disc(g,.17,ink,{cy:.05,opacity:.26})
    disc(g,.175,pine,{cy:.026})
    disc(g,.175,pine,{stroke:paper,'stroke-width':.024})
    disc(g,.085,'none',{stroke:light,'stroke-width':.018,opacity:.6})
    return g
  }
  const fixed=pins.map(counter),choice=counter()
  const test=disc(field,.175,light,{stroke:rust,'stroke-width':.04})
  const finish=stroke(root,'',pine,1.5)
  return t=>{
    const spread=ease(t,.019,.353),flat=ease(t,.22,.425),collapse=ease(t,.688,.929)
    const cx=mix(mix(start.cx,x,spread),goal.cx,collapse),cy=mix(mix(start.cy,y,spread),goal.y+goal.h,collapse)
    const sx=mix(mix(Math.max(start.w*.17,1),f,spread),goal.w/4.8,collapse)
    const sy=mix(.08,1,spread)*mix(.67,1,flat)*sx*(1-collapse)
    const lean=-sx*.22*(1-flat)
    field.setAttribute('transform',`matrix(${sx} 0 ${lean} ${sy} ${cx-2*sx-2*lean} ${cy-2*sy})`)
    alpha(base,ease(t,.04,.19)*(1-ease(collapse,.32,1)))
    alpha(field,1-ease(collapse,.7,1))
    fixed.forEach((pin,i)=>{
      const k=ease(t-.017*i,.141,.33)
      pose(pin,pins[i][0],pins[i][1]-.65*(1-k),k)
    })
    const move=ease(t,.449,.559),lock=ease(t,.567,.615)
    alpha(fault,ease(t,.32,.393)*(1-ease(t,.449,.501)))
    write(test,{cx:2+move,cy:2,opacity:spread*(1-lock)})
    pose(choice,3,2,lock)
    const check=ease(t,.513,.59)*(1-ease(t,.67,.751))
    write(fans,{d:pins.map(([u,v])=>`M3 2L${mix(3,u,check)} ${mix(2,v,check)}`).join(''),opacity:check*.61})
    write(finish,{d:`M${goal.x} ${goal.y+goal.h}h${goal.w}`,opacity:ease(t,.831,.918)*(1-ease(t,.918,1))})
    b.art.style.opacity=ease(t,.785,.977)
  }
}

// In either direction use the engraved frame, not the big number in the
// heading, as the score reference. Nothing is struck in the two empty dies.
function dies(page){
  return [...page.svg.querySelectorAll('g')].map(el=>{
    const frame=el.querySelector('rect'),r=rect(frame)
    return {...r,color:palette(frame,ink,'stroke'),
      bars:[...el.querySelectorAll('path')].map(mark=>({
        v:(rect(mark).cy-r.cy)/page.d.scale,color:palette(mark,ink,'stroke')
      }))}
  })
}
function score({w,h,x,y,start,root,b,face}){
  const register=group(root),unit=Math.min(w/403,h/337,3.4)
  const racks=dies(b).map((die,i)=>{
    const g=group(register),rim=group(g)
    box(rim,-22,-70,51,157,ink,{opacity:.14})
    box(rim,-24,-78,51,161,'#3167d1',{stroke:ink,'stroke-width':.48})
    box(rim,-24,-78,48,156,face)
    const track=list(7,k=>`M-24 ${60-20*k}h5M19 ${60-20*k}h5`).join('')
    stroke(rim,track,die.color,.9)
    stroke(rim,'M-18 -77V77M18 -77V77',die.color,.55,{opacity:.32})
    box(g,-24,-78,48,156,'none',{stroke:die.color,'stroke-width':1.5})
    const bars=die.bars.map(({v,color})=>{
      const tablet=group(g)
      const lip=box(tablet,-15,-4,30,13,edge,{stroke:ink,'stroke-width':.42})
      const top=box(tablet,-15,-6,30,12,color)
      return {v,tablet,lip,top}
    })
    return {die,g,rim,bars,delay:.022*i}
  })
  return t=>{
    const sit=ease(t,.655,.935),back=1-ease(t,.681,.918)
    substitute(b,register,t<.949)
    b.art.style.opacity=ease(t,.746,.968)
    racks.forEach(({die,g,rim,bars,delay},i)=>{
      const open=ease(t-delay,.007,.31),dx=i-2.5
      const px=mix(mix(start.cx,x+dx*61*unit,open),die.cx,sit)
      const py=mix(mix(start.cy,y+(dx*dx-2)*3*unit,open),die.cy,sit)
      const size=mix(unit*open,b.d.scale,sit)
      const length=mix(Math.min(unit*1.82,h/356)*open,b.d.scale,sit)
      pose(g,px,py,size*(.16+.84*open),length,dx*mix(14,2,open)*(1-sit))
      alpha(rim,back)
      bars.forEach(({v,tablet,lip,top},j)=>{
        const k=t-delay-.023*j,fall=ease(k,.154,.361),punch=ease(k,.307,.447)
        alpha(tablet,b.art.parentElement.classList.contains('in-focus')?0:1)
        pose(tablet,0,mix(-66,v,fall),fall*(.4+.6*punch),fall)
        top.setAttribute('rx',15*(1-punch))
        alpha(lip,punch*back)
      })
    })
  }
}

// find() may use a single character as a positional anchor. Here the
// anchor is also the card's copy: retain BOTH glyphs across a phone wrap.
function integerMark(article){
  const run=type(article)
  let split
  for(const m of run.line.matchAll(/整数/g)){
    const first=run.read(m.index,1),second=run.read(m.index+1,1)
    if(!first||!second)continue
    const pair=run.read(m.index,2)
    if(second.cx>first.cx&&Math.abs(first.cy-second.cy)<.55*Math.min(first.h,second.h))return pair
    // A two-line Range spans nearly the page. Fit the card to the sum of
    // advances, but use the union of both lines for the opening behind it.
    if(!split)split={...pair,wrapped:true,advance:first.w+second.w}
  }
  return split||find(article,/答案/,/AIME/i)
}

// Binding removed. Turn the six leaves edge-on, then withdraw them in
// opposite directions. The only aperture remaining fits the printed term.
function integer({w,h,x,y,start,a,b,root}){
  const goal=integerMark(b.art)
  const z=Math.min(w/347,h/262,3.65),length=Math.min(1.96*z,h/255),px=z*47,py=length*29
  const slip=group(root)
  box(slip,-.985,-.93,2,2,edge)
  box(slip,-1,-1,2,2,light)
  stroke(slip,'M-.96 -.85v1.7M.96 -.85v1.7',edge,.018)
  const border=stroke(root,'',pine,1.5)
  const word=label(root,goal.str,0,0,goal.size,ink,goal.family,goal.weight)
  const paperwork=group(root)
  const fromScore=a.id==='silver',real=fromScore?dies(a):null
  const leaves=list(6,i=>{
    const die=real?.[i],surface=group(paperwork)
    const grain=group(surface)
    box(grain,-24,-78,48,156,light)
    stroke(grain,'M-21 -74H21V74H-21Z',edge,.75)
    const marks=group(surface)
    if(die)for(const {v,color} of die.bars)stroke(marks,`M-15 ${v}h30`,color,12)
    const ruling=list(12,j=>`M-18 ${j*10-56}h${j%4===3?19:36}`).join('')
    const proof=stroke(surface,ruling,ink,.87)
    box(surface,-24,-78,48,156,'none',{stroke:die?.color||ink,'stroke-width':1.5})
    const bevel=box(paperwork,0,0,1,1,'#3c6bc7')
    return {surface,grain,bevel,marks,proof,die}
  })
  const fit=Math.min(1.27*py/goal.size,4.8*px/(goal.advance||goal.w))
  return t=>{
    const enter=ease(t,.004,.335),dock=ease(t,.641,.927),out=ease(t,.871,.962)
    const cx=mix(x,goal.cx,dock),cy=mix(y,goal.cy,dock)
    // If the original wraps, fold the intact card edge-on to uncover both
    // lines rather than attempting to set a horizontal word across them.
    const fold=goal.wrapped?1-ease(t,.777,.913):1
    const hw=mix(px*2.91,goal.w*.56,dock),hh=mix(py,goal.h*.61,dock)*fold
    pose(slip,cx,cy,hw,hh)
    const expose=ease(t,.213,.337)
    alpha(slip,expose*(1-out))
    write(border,{d:`M${cx-hw} ${cy-hh}h${2*hw}v${2*hh}h${-2*hw}Z`,opacity:ease(t,.458,.626)*(1-out)*fold})
    const size=mix(fit,1,dock)
    pose(word,cx,cy,size,size*fold)
    alpha(word,ease(t,.427,.577)*(1-out))
    if(fromScore)substitute(a,paperwork,t>0&&t<.744)
    leaves.forEach(({surface,grain,bevel,marks,proof,die},i)=>{
      const shift=Math.abs(2.5-i)*.033,f=ease(t-shift,.265,.504),fly=ease(t-shift*.6,.441,.641)
      const dir=i%2?1:-1,breadth=Math.abs(Math.cos(pi*f))
      const k=mix(die?a.d.scale:0,z,enter),sy=mix(die?a.d.scale:0,length,enter)
      const lx=mix((die||start).cx,x+(i-2.5)*px,enter)
      const ly=mix((die||start).cy,y,enter)+dir*h*.97*fly
      pose(surface,lx,ly,k*breadth,sy)
      alpha(grain,enter)
      alpha(marks,f<.5?1:0)
      alpha(proof,(!die||f>=.5) ? .46 : 0)
      const thick=7*k*Math.sin(pi*f)
      write(bevel,{x:lx+24*k*breadth,y:ly-78*sy,width:thick,height:156*sy})
    })
    b.art.style.opacity=ease(t,.727,.957)
  }
}

// A single answer line opens like the fore-edge of a sheaf. Uncollated
// leaves arrive at successively different angles. The top folio is the
// incoming page: keep its dateline registered during the final push in.
function bundle({w,h,x,y,root,b,start}){
  const goal=find(b.art,/2025/,/投稿|提交|来稿/,/论文/)
  const pw=Math.min(w*.61,h*.465,535),ph=pw*1.31
  const stack=group(root),total=9
  const pages=list(total,i=>{
    const g=group(stack),front=i===total-1
    const weight=group(g)
    box(weight,-.486,-.469,1.006,1.01,ink,{opacity:.105})
    box(weight,-.5,-.5,1,1,front?light:paper,{stroke:'#3863b4','stroke-width':.003})
    const rows=group(g)
    stroke(rows,'M-.405 -.241h.81',pine,.006)
    for(let j=0;j<13;j++){
      const len=j%4===3?.31+.04*((i+j)%7):.79
      stroke(rows,`M-.397 ${-.17+j*.045+(j>>2)*.035}h${len}`,ink,.009,{opacity:j%4?.22:.39})
    }
    stroke(rows,'M-.397 .445h.19',pine,.008)
    return {g,weight,rows,front}
  })
  const date=label(root,goal.str,0,0,goal.size,pine,goal.family,goal.weight)
  const line=stroke(root,'',pine,1.2)
  return t=>{
    const fan=ease(t,.086,.54),file=ease(t,.533,.748),dock=ease(t,.671,.873)
    const push=ease(t,.568,.826),reveal=ease(t,.763,.947)
    const base=mix(start.cx,x,ease(t,.009,.376)),mouth=mix(start.cy,y+ph*.36,ease(t,.01,.419))
    let lastX=0,lastY=0
    pages.forEach(({g,rows,weight,front},i)=>{
      const k=ease(t-.03*i,.014,.293),depth=(total-1-i)/(total-1)
      const theta=(.21-.64*depth)*fan*(1-file)
      const zoom=front?push:0
      const width=mix(mix(start.w*1.3,pw,k),w+14,zoom),height=mix(ph*k,h+14,zoom)
      const cx=mix(base+Math.sin(theta)*ph*k*.37-pw*.084*depth*(1-file),x,zoom)
      const cy=mix(mouth-Math.cos(theta)*ph*k*.37-ph*k*depth*.127*(1-file)+.16*ph*Math.sin(k*pi),y,zoom)
      pose(g,cx,cy,width,height,theta*180/pi)
      alpha(weight,ease(k,0,.14))
      alpha(rows,k*(1-ease(t,.648,.836)))
      if(front){
        lastX=cx+Math.sin(theta)*height*.367
        lastY=cy-Math.cos(theta)*height*.367
      }
    })
    // The rising sheet meets a rule drawn from the actual answer, not a
    // freestanding mail symbol. Its upper margin becomes the year in print.
    const reach=ease(t,0,.21),span=mix(start.w,pw*.8,reach)
    const baseline=mix(start.y+start.h,mouth,reach)
    write(line,{d:`M${base-span/2} ${baseline}h${span}`,opacity:ease(t,0,.07)*(1-ease(t,.157,.322))})
    alpha(stack,1-reveal)
    const size=mix(Math.min(pw*.53/goal.w,ph*.135/goal.size)*(1+.3*push),1,dock)
    pose(date,mix(lastX,goal.cx,dock),mix(lastY,goal.cy,dock),size,size,12*fan*(1-file))
    alpha(date,ease(t,.416,.539)*(1-ease(t,.885,.979)))
    b.art.style.opacity=ease(t,.649,.919)
  }
}

// The postmark has six cancellation waves. Pivot each about the stamp's
// *rim*, then wind it up starting at that same point of tangency.
function post({w,h,x,y,b,start,root}){
  const {d}=b,coins=[...b.svg.querySelectorAll('g')],stamp=group(root)
  const r0=Math.max(19,Math.hypot(start.w,start.h)*.63),r1=Math.min(w/7.18,h/7.26,182)
  const dir=start.cx<w/2?0:pi,room=(dir?start.cx:w-start.cx)-r0
  const contact=list(7,i=>{
    const g=group(stamp),color=palette(coins[i].querySelector('circle'),ink,'stroke')
    const shell=group(g)
    disc(shell,49,'none',{stroke:color,'stroke-width':1.5})
    disc(shell,44,'none',{stroke:color,'stroke-width':.65})
    const hub=disc(g,2.5,color)
    return {shell,g,hub}
  })
  const printInk=palette(b.svg,ink,'stroke')
  const waves=list(6,()=>stroke(stamp,'',printInk,1.6,{'stroke-linecap':'round'}))
  const axis=stroke(stamp,'',printInk,1.5,{'stroke-dasharray':'3 4'})
  const points=list(57,j=>({s:j/56,wave:Math.sin(j*turn/16)}))
  return t=>{
    const print=ease(t,.009,.154),pan=ease(t,.156,.432),spread=ease(t,.19,.504)
    const dock=ease(t,.699,.948),r=mix(mix(r0,r1,pan),49*d.scale,dock)
    const cx=mix(mix(start.cx,x,pan),d.x+190*d.scale,dock)
    const cy=mix(mix(start.cy,y,pan),d.y+146*d.scale,dock)
    const scale=r/49
    substitute(b,stamp,t<.957)
    const center=contact[0]
    pose(center.g,cx,cy,scale*(1+.17*(1-print)))
    alpha(center.shell,print)
    alpha(center.hub,ease(t,.24,.375))
    waves.forEach((line,i)=>{
      const delay=i*.012,unroll=ease(t-delay,.037,.203),curl=ease(t-delay,.401,.636)
      const angle=dir+mix(0,(i-2)*pi/3,spread)
      const offset=(i-2.5)*.21*r*(1-spread)
      const lead=Math.sqrt(r*r-offset*offset)
      const len=mix(Math.max(0,room)*.83,r*2.18,pan)*unroll
      const d=points.map(({s,wave},j)=>{
        const theta=s*turn*curl
        const u=lead+s*len*(1-curl)+r*(1-Math.cos(theta))
        const v=offset+wave*.058*r*(1-curl)*unroll+r*Math.sin(theta)
        return (j?'L':'M')+u.toFixed(2)+' '+v.toFixed(2)
      }).join('')
      pose(line,cx,cy,1,1,angle*180/pi)
      const finish=ease(t-delay,.633,.681)
      write(line,{d,opacity:unroll*(1-finish),'stroke-width':mix(1.5,scale*1.5,curl)})
      const coin=contact[i+1]
      pose(coin.g,cx+2*r*Math.cos(angle),cy+2*r*Math.sin(angle),scale)
      alpha(coin.shell,finish)
      alpha(coin.hub,finish)
    })
    const rule=ease(t,.73,.919)
    write(axis,{d:`M${-98*rule} 0H${98*rule}`,opacity:rule})
    pose(axis,cx,cy,scale)
  }
}

// Both editions share these cuts. Match the receiving process by section ID.
const incoming={arithmetic:opening,words:prose,cap:search,silver:score,aime:integer,inbox:bundle}
const advance=context=>shot(context,incoming[context.b.id])
export const dawn={
  'answer-line':advance,
  arithmetic:advance,
  words:advance,
  cap:advance,
  silver:advance,
  aime:advance,
  mail:context=>shot(context,post)
}
