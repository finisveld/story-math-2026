import {node,write,rect,drawing,pine,glow} from './stage.mjs'
import {clamp,ease,mix} from './track.mjs'

const paper='#f4f7fd', ink='#111d36', pi=Math.PI
const group=p=>node('g',{},p)
const move=(x,y,k=1,h=k)=>`translate(${x} ${y}) scale(${k} ${h})`
const polygon=pts=>'M'+pts.join('L')+'Z'
const alpha=(g,v)=>g.setAttribute('opacity',v)
const pose=(g,tr)=>g.setAttribute('transform',tr)
const colour=(a,b,k)=>k<=0||a===b?a:k>=1?b:`color-mix(in srgb, ${a} ${(1-k)*100}%, ${b})`
const sheet=c=>!c||c==='transparent'||/^rgba\([^)]*,\s*0\s*\)$/.test(c)?paper:c
function ground(c,t,mid=paper){
  return t<.5?colour(c.from,mid,ease(t,.16,.34)):colour(mid,c.to,ease(t,.66,.84))
}

// A source may have two cuts. In particular, don't take over the host's sum cut.
function cuts(routes){
  return ctx=>{
    const shot=routes[ctx.b.id]
    if(!shot)return
    const A=ctx.a.querySelector('article'), B=ctx.b.querySelector('article')
    const root=node('g',{fill:'none',stroke:'none'},ctx.svg)
    function expose(a,b,stock){
      A.style.opacity=a
      B.style.opacity=b
      ctx.stock.style.background=stock
    }
    // Don't expose a second, stationary plate under the moving one. These
    // three handoffs happen at registration, independently of the captions.
    const plateOut=ctx.a.id==='why'&&A.querySelector('figure svg')
    const plateIn=['rank','cohomology'].includes(ctx.b.id)&&B.querySelector('figure svg')
    const originalOut=plateOut&&plateOut.style.opacity,originalIn=plateIn&&plateIn.style.opacity
    const paint=shot({A,B,root,expose,W:innerWidth,H:innerHeight,from:sheet(ctx.from),to:sheet(ctx.to)})
    return value=>{
      const t=clamp(value)
      paint(t)
      if(plateOut)plateOut.style.opacity=t===0?originalOut:1-ease(t,.045,.104)
      if(plateIn)plateIn.style.opacity=t===1?originalIn:ease(t,.875,.937)
      // No facsimile, crop or opaque substitute for transparent stock at the stops.
      root.style.display=t===0||t===1?'none':''
      if(t===0||t===1)expose(1-t,t,(t?ctx.to:ctx.from)||'transparent')
    }
  }
}

// Find type in reading units, not in innerHTML. Keep the mapping through inline
// emphasis, digit spans and spaces. Never make a giant box across a line break.
function typecase(page){
  const blocks=['.words h2','.words p','.words blockquote','.visual','.words small']
    .flatMap(selector=>Array.from(page.querySelectorAll(selector)))
  const lines=(blocks.length?blocks:[page]).map(block=>{
    const walk=document.createTreeWalker(block,4), map=[]
    let text='',n
    while((n=walk.nextNode())){
      for(let i=0;i<n.length;i++)if(!/\s/.test(n.data[i])){
        map.push([n,i]);text+=n.data[i]
      }
    }
    return {map,text}
  })
  const range=document.createRange()
  function read(line,start,len){
    const [first,i]=line.map[start], [last,j]=line.map[start+len-1]
    range.setStart(first,i);range.setEnd(last,j+1)
    const r=rect(range)
    if(!r.w||!r.h)return null
    const f=getComputedStyle(first.parentElement)
    if(len>1&&r.h>parseFloat(f.fontSize)*1.85)return null
    return {...r,text:line.text.slice(start,start+len),font:{fontFamily:f.fontFamily,
      fontSize:f.fontSize,fontWeight:f.fontWeight,fontStyle:f.fontStyle,letterSpacing:f.letterSpacing,
      fontVariantNumeric:f.fontVariantNumeric,fontFeatureSettings:f.fontFeatureSettings},color:f.color,
      part:k=>read(line,start+k,1)}
  }
  return (patterns,last=false)=>{
    const order=last?lines.slice().reverse():lines
    for(const re of [...patterns,/[^，、。；：？！“”]/])for(const line of order){
      const hits=Array.from(line.text.matchAll(new RegExp(re,'g')))
      if(last)hits.reverse()
      for(const hit of hits){
        const m=read(line,hit.index,hit[0].length)
        if(m)return m
      }
    }
    // The normal pages all contain a heading; a non-text visual still has a centre.
    const h=page.querySelector('h2')||page
    return {...rect(h),text:'',color:ink,font:{}}
  }
}
const days=p=>typecase(p)([/29/,/二十九/,/天/,/日/])
const flower=p=>typecase(p)([/花/,/纸/])
const question=p=>typecase(p)([/[？?]/,/论/,/一/])
const year=p=>typecase(p)([/1967/,/一九六七/,/信/])

// The temporary sort has its origin at the centre of the measured Range. SVG
// keeps the enlarged Song hairlines sharp. Read its font box only while rigging.
function sort(parent,m){
  // A fine paper edge survives the brief mid-tone on a dark/light stock change.
  const g=group(parent), s=node('text',{fill:'currentColor',stroke:paper,'stroke-width':'.022em',
    'stroke-opacity':.58,'stroke-linejoin':'round','paint-order':'stroke fill'},g)
  Object.assign(s.style,m.font)
  s.textContent=m.text
  const box=s.getBBox()
  const k=box.width?m.w/box.width:1
  pose(s,`scale(${k} 1) translate(${-box.x-box.width/2} ${-box.y-box.height/2})`)
  return (x,y,z,opacity,color=m.color)=>{
    pose(g,move(x,y,z));alpha(g,opacity);g.style.color=color
  }
}

// The number plate is the actual printing plate in figures.mjs. Column-local
// coordinates put the hinge just below the tenth row, not at the SVG boundary.
function plate(c){
  const svg=c.A.querySelector('figure svg'), d=drawing(svg)
  const texts=Array.from(svg.querySelectorAll('text'))
  const f=getComputedStyle(texts[0])
  const grid=group(c.root)
  Object.assign(grid.style,{fontFamily:f.fontFamily,fontWeight:f.fontWeight,fontStyle:f.fontStyle,
    fontVariantNumeric:f.fontVariantNumeric,letterSpacing:f.letterSpacing,color:f.fill})
  const columns=Array.from({length:10},(_,i)=>{
    const g=group(grid), folds=group(g), digits=group(g)
    const x=+texts[i].getAttribute('x'), y=+texts[i+90].getAttribute('y')+14
    return {x,y,g,folds,digits}
  })
  let focus
  const rest=[]
  texts.forEach((el,i)=>{
    const col=columns[i%10], n=el.cloneNode(true)
    col.digits.append(n)
    if(n.textContent.trim()==='29')focus={n,r:rect(el)}
    else rest.push(n)
  })
  return {d,grid,columns,focus,rest,fill:f.fill}
}

// why → tensor. Ten parallel strips splay from their feet. The two faces of
// each pleat see different light; the wind dies away as the print takes over.
function pleats(c){
  const {W,H,expose}=c, q=flower(c.B)
  // A solid field under the pleats: ink and stock never dissolve together.
  const field=node('circle',{fill:pine},c.root), {grid,d,columns}=plate(c)
  const R=Math.min(.45*W,.415*H)
  for(const [i,col] of columns.entries()){
    const leaf=col.folds
    col.faces=[i%2?'#cbd8f2':paper,i%2?'#7b98ce':'#a4b8df',i%2?'#f3f6fc':glow].map(fill=>
      node('path',{fill,stroke:'#355187','stroke-width':.55},leaf))
  }
  return t=>{
    const fan=ease(t,.105,.53), land=ease(t,.54,.865), fold=ease(t,.11,.43)
    expose(+(t<.5),+(t>=.5),t<.5?c.from:c.to)
    alpha(grid,ease(t,0,.09)*(1-ease(t,.765,.88)))
    const X=mix(W*.5,q.cx,land), Y=mix(H*.5,q.cy,land)
    const cx=mix(d.x+190*d.scale,X,fan), cy=mix(d.y+146*d.scale,Y,fan)
    const cover=Math.hypot(Math.max(cx,W-cx),Math.max(cy,H-cy))+2
    write(field,{cx,cy,r:cover*ease(t,.14,.245)*(1-ease(t,.64,.844))})
    const radius=mix(R,Math.min(q.h,q.w)*.44,land)
    columns.forEach(({x,y,g,digits,folds,faces},i)=>{
      const a=(i-4.5)*36*fan+22*ease(t,.24,.73)+36*land
      const L=mix(280*d.scale,radius*(i%2?.89:1),fan)
      const w=mix(18*d.scale,radius*.286,fan), foot=w*(1-fold)
      const ridge=[-.23*w*fold,-.56*L], tip=[0,-L]
      const l=[-w,-L*(1-.23*fold)],r=[w,-L*(1-.23*fold)]
      const x0=mix(d.x+x*d.scale,X,fan),y0=mix(d.y+y*d.scale,Y,fan)
      pose(g,`translate(${x0} ${y0}) rotate(${a})`)
      alpha(folds,ease(t,.085,.18))
      faces[0].setAttribute('d',polygon([[-foot,0],l,ridge,[0,0]]))
      faces[1].setAttribute('d',polygon([[0,0],ridge,r,[foot,0]]))
      faces[2].setAttribute('d',polygon([l,tip,r,ridge]))
      const s=L/280
      pose(digits,`scale(${s}) translate(${-x} ${-y})`)
      digits.style.color=colour(grid.style.color,ink,fold)
      alpha(digits,1-ease(t,.22,.475))
    })
  }
}

// Short print: a rostrum zoom, not a substitute flower or a second calendar.
function twentyNine(c){
  const {W,H,expose}=c, {grid,d,focus,rest,fill}=plate(c), q=days(c.B)
  const {cx,cy,w}=focus.r, x=(cx-d.x)/d.scale,y=(cy-d.y)/d.scale
  const zoom=Math.max(1,Math.min(.61*W,.52*H)/w)
  const field=group(grid)
  for(const n of rest)field.append(n)
  grid.append(focus.n)
  return t=>{
    const push=ease(t,.105,.52), land=ease(t,.54,.88)
    const k=mix(zoom**push,q.w/w,land)
    const X=mix(mix(cx,W/2,push),q.cx,land),Y=mix(mix(cy,H/2,push),q.cy,land)
    expose(1-ease(t,.025,.165),ease(t,.735,.945),ground(c,t))
    alpha(grid,ease(t,0,.09)*(1-ease(t,.805,.93)))
    pose(grid,move(X,Y,k*d.scale)+` translate(${-x} ${-y})`)
    alpha(field,1-ease(t,.27,.55))
    grid.style.color=colour(colour(fill,ink,push),q.color,land)
  }
}

// tensor → december. Put the two halves of a sort in separate printing
// windows. Even at the turnover of one plane the other is still readable.
function half(parent,m,side){
  const r=Math.max(m.h,m.w)*1.5, y=side<0?-r:0
  const window=node('svg',{x:-r,y,width:2*r,height:r,overflow:'hidden',viewBox:`${-r} ${y} ${2*r} ${r}`},parent)
  return sort(window,m)
}
function fault(c){
  const {W,H,expose}=c, p=flower(c.A), q=typecase(c.B)([/直/,/觉/,/几/,/失/])
  const size=Math.min(.55*W,.52*H), far=2*Math.max(W,H)
  const halves=[-1,1].map(side=>{
    const plane=group(c.root), count=Math.ceil(far/(.33*size))
    let d=''
    for(let i=-count;i<=count;i++){
      d+=`M${i} 0v${side*count}`
      if(i>=0)d+=`M${-count} ${side*i}h${count*2}`
    }
    const lines=node('path',{d,stroke:pine,'stroke-width':.85,'vector-effect':'non-scaling-stroke'},plane)
    const a=half(plane,p,side), b=half(plane,q,side)
    return {side,plane,lines,a,b}
  })
  return t=>{
    const up=ease(t,.11,.4),down=ease(t,.625,.9),s=ease(t,.19,.435)*(1-ease(t,.56,.79))
    const x=mix(mix(p.cx,W*.5,up),q.cx,down),y=mix(mix(p.cy,H*.5,up),q.cy,down)
    const em=mix(mix(p.h,size,up),q.h,down)
    expose(1-ease(t,.04,.26),ease(t,.755,.97),ground(c,t))
    for(const {side,plane,lines,a,b} of halves){
      const turn=ease(t,side<0?.39:.48,side<0?.55:.64)
      const k=Math.abs(Math.cos(pi*turn)), dx=side*s*Math.min(W*.112,size*.23)
      pose(plane,`matrix(1 0 ${side*.36*s*k} ${k} ${x+dx} ${y})`)
      const unit=Math.max(size*.33,em*.5)
      write(lines,{transform:`scale(${unit})`,opacity:.38*s*k})
      a(0,0,em/p.h,turn<.5?ease(t,0,.11):0,colour(p.color,ink,up))
      b(0,0,em/q.h,turn>=.5?1-ease(t,.87,.975):0,colour(ink,q.color,down))
    }
  }
}

// december → powers. Cut *through* the paper. Concentric cuts have one
// common centre and angle, so the negative space can never leak either page.
function cutPaper(c){
  const {W,H,expose}=c, p=typecase(c.A)([/[。？！]/],true),q=typecase(c.B)([/花/,/幂/,/次/])
  const contours=['#15223b','#264787','#557ac1','#9ab0db','#bccceb','#d6e0f4'].map(fill=>
    node('path',{fill,'fill-rule':'evenodd',stroke:ink,'stroke-width':.55},c.root))
  const teeth=Array.from({length:40},(_,i)=>{
    const a=i*pi/20, k=[1,.895,.68,.86][i%4]
    return [Math.cos(a)*k,Math.sin(a)*k]
  })
  const cover=Math.hypot(W,H)*1.65
  return t=>{
    // At the splice the outer cut is already past all four corners and
    // the innermost one has not yet opened. No opacity dissolve here.
    expose(+(t<.5),+(t>=.5),t<.5?c.from:c.to)
    const u=ease(t,.04,.46), v=ease(t,.48,.845)
    const x=mix(mix(p.cx,W/2,u),q.cx,v), y=mix(mix(p.cy,H/2,u),q.cy,v)
    pose(c.root,`translate(${x} ${y}) rotate(${36*ease(t,.045,.945)})`)
    const rings=Array.from({length:contours.length+1},(_,i)=>{
      const k=ease(t,.014+i*.082,.49+i*.082),r=cover*k*k
      return polygon(teeth.map(([X,Y])=>[X*r,Y*r]))
    })
    contours.forEach((path,i)=>path.setAttribute('d',rings[i]+rings[i+1]))
  }
}

// Both encounters with the curve use the plotted samples, axes and marked
// centres, including the plot's unequal horizontal and vertical units.
function plot(page){
  const svg=page.querySelector('figure svg'), frame=drawing(svg)
  const line=svg.querySelector('polyline'), axes=svg.querySelector('path')
  const vertices=line.getAttribute('points').trim().split(/\s+/).map(s=>s.split(',').map(Number))
  const dots=Array.from(svg.querySelectorAll('circle'),el=>({
    x:+el.getAttribute('cx'),y:+el.getAttribute('cy'),r:+el.getAttribute('r'),color:getComputedStyle(el).fill
  }))
  const m=Math.floor(vertices.length/2)
  return {vertices,m,origin:vertices[m],dots,frame,axis:axes.getAttribute('d'),stroke:getComputedStyle(line).stroke}
}
function register(g,chart){
  const axes=node('path',{d:chart.axis,stroke:chart.stroke,'stroke-width':1.5},g)
  const dots=chart.dots.map(p=>node('circle',{cx:p.x,cy:p.y,r:p.r,stroke:p.color,fill:p.color,'stroke-width':1.5},g))
  return {axes,dots}
}

// powers → rank. Length, not sample index, is the clock on this track.
// Fire the press for each point only as the upper pen reaches its abscissa.
function trace(c){
  const {W,H,expose}=c, p=typecase(c.A)([/[。．.]/,/幂/],true)
  const chart=plot(c.B), {frame:d,vertices,m,origin:[x0,y0],dots,stroke}=chart
  const upper=vertices.slice(m), lower=vertices.slice(0,m).reverse()
  const lengths=[0]
  upper.slice(1).forEach(([x,y],i)=>lengths.push(lengths[i]+Math.hypot(x-upper[i][0],y-upper[i][1])))
  const world=group(c.root), lines=group(world)
  const paths=[upper,lower].map(branch=>node('polyline',{points:branch.join(' '),pathLength:1,
    'stroke-dasharray':'1 1','stroke-linecap':'round','stroke-width':1.5},lines))
  const ring=node('circle',{cx:x0,cy:y0,stroke:ink},world)
  const rule=node('path',{stroke:pine,'stroke-width':.85},world)
  const print=register(world,chart)
  const Z=Math.max(d.scale,Math.min(W/222,H/191))
  const sx=p.text==='。'?p.x+p.w*.27:p.cx, sy=p.text==='。'?p.y+p.h*.8:p.cy
  return t=>{
    const open=ease(t,.075,.25), scan=ease(t,.19,.45), dest=ease(t,.52,.875)
    const k=ease(t,.065,.635), arc=k*lengths[lengths.length-1]
    let i=1
    while(i<lengths.length-1&&lengths[i]<arc)i++
    const head=mix(upper[i-1][0],upper[i][0],(arc-lengths[i-1])/(lengths[i]-lengths[i-1]))
    const close=Z*(1+.52*(1-ease(t,.235,.405)))
    const z=mix(mix(Z*.28,close,open),d.scale,dest)
    const x=mix(mix(sx,mix(.205*W,W/2-(dots[1].x-x0)*Z,scan),open),d.x+x0*d.scale,dest)
    const y=mix(mix(sy,H/2,open),d.y+y0*d.scale,dest)
    expose(1-ease(t,.07,.295),ease(t,.69,.95),ground(c,t))
    pose(world,move(x,y,z)+` translate(${-x0} ${-y0})`)
    alpha(world,ease(t,.025,.115)*(1-ease(t,.87,.97)))
    lines.style.stroke=colour(ink,stroke,dest)
    for(const path of paths)path.setAttribute('stroke-dashoffset',1-k)
    write(ring,{r:mix(p.h*.09,Z*13,open)/z,'stroke-width':1.4/z,opacity:1-ease(t,.18,.32)})
    write(rule,{d:`M${dots[0].x} ${dots[0].y}H${Math.min(dots[2].x,Math.max(head,dots[0].x))}`,
      opacity:.65*(1-ease(t,.565,.75))})
    print.dots.forEach((n,j)=>alpha(n,ease(head,dots[j].x-2,dots[j].x+8)))
    alpha(print.axes,.32*ease(t,.57,.82))
  }
}

// rank → avalanche. A cut on the common ordinate. The front leaf slips
// first; those behind it follow, then slide back into register under it.
function slips(c){
  const {W,H,expose}=c, q=days(c.B), {frame:d,dots}=plot(c.A)
  const x=d.x+dots[1].x*d.scale, y=d.y+dots[1].y*d.scale
  const width=(dots[2].x-dots[0].x)*d.scale, stack=group(c.root)
  const leaves=Array.from({length:29},(_,i)=>node('path',{
    fill:i===28?paper:i%2?'#cad6ed':'#dfe6f3',stroke:'#35528b','stroke-width':.85
  },stack))
  const cut=node('path',{stroke:pine,'stroke-width':1.25},c.root)
  const marks=dots.map(p=>node('circle',{fill:p.color,r:(p.r+.75)*d.scale},c.root))
  const set=sort(c.root,q), size=Math.min(W*.59/q.w,H*.335/q.h)
  return t=>{
    const lift=ease(t,.135,.37), split=ease(t,.015,.14), land=ease(t,.655,.9)
    expose(1-ease(t,.125,.345),ease(t,.76,.97),ground(c,t,'#96addb'))
    const cx=mix(mix(x,W/2,lift),q.cx,land), top=mix(y,H*.09,lift)
    const L=mix(width*split,W*.665,lift)
    alpha(stack,ease(t,.13,.21)*(1-ease(t,.73,.885)))
    leaves.forEach((leaf,i)=>{
      const u=i/28, slip=ease(t,.215+.15*(1-u),.565+.095*(1-u))
      const v=mix(slip*u**1.6,1,ease(t,.55+.11*u,.74+.075*u))
      const h=.425*H*lift*(1-land),w=(L+.19*W*v)*(1-land)/2
      const Y=mix(top+.37*H*v,q.cy,land), l=cx-w,r=cx+w, kick=(1-v)*h*.074
      leaf.setAttribute('d',polygon([[l,Y],[r,Y],[r+kick,Y+h],[l-kick,Y+h]]))
    })
    write(cut,{d:`M${cx-L/2} ${top}h${L}`,opacity:1-ease(t,.24,.355)})
    marks.forEach((n,i)=>write(n,{cx:cx+L*(i-1)/2,cy:top,opacity:ease(t,.09,.14)*(1-ease(t,.22,.32))}))
    const Y=top+(.37*ease(t,.215,.565)+.2125)*H
    set(cx,mix(Y,q.cy,land),mix(size,1,land),ease(t,.275,.47)*(1-ease(t,.85,.95)),colour(ink,q.color,land))
  }
}

// avalanche → cohomology. A moving section through the *same* plate.
// The depth coordinate belongs to the camera, not the equation. The nearest
// impression alone has a full-resolution trace and receives axes and points.
function relief(c){
  const {W,H,expose}=c,p=typecase(c.A)([/上同调/,/算术/,/29/,/二十九/,/天/])
  const chart=plot(c.B), {frame:d,origin:[x0,y0],vertices,stroke}=chart
  const span=vertices[0][0]-x0, height=vertices[0][1]-y0
  const fine=vertices.join(' '), proof=vertices.filter((_,i)=>i%4===0||i===vertices.length-1).join(' ')
  // One matrix, two exposures. A shutter opens on the word's lower edge
  // and closes on the actual plot axis. Outside it the same pen writes dark
  // on paper; inside it the pen stays glow against undiluted pine.
  const positive=group(c.root)
  const pen=node('polyline',{points:fine,'stroke-linejoin':'round','vector-effect':'non-scaling-stroke'},positive)
  const print=register(positive,chart)
  const shutter=node('svg',{x:0,width:W,overflow:'hidden'},c.root), room=group(shutter)
  node('rect',{width:W,height:H,fill:pine},room)
  const block=group(room)
  const layers=Array.from({length:29},(_,i)=>{
    const g=group(block), z=1-i/28
    const line=node('polyline',{points:z?proof:fine,'stroke-linejoin':'round','vector-effect':'non-scaling-stroke',
      'stroke-width':z?1.35-.55*z:2.4,stroke:i%7?'#cdd8ed':glow},g)
    return {g,z,line}
  })
  const front=layers[28], negative=register(front.g,chart)
  negative.axes.setAttribute('stroke',paper)
  for(const dot of negative.dots)write(dot,{fill:paper,stroke:paper})
  return t=>{
    const sweep=ease(t,.235,.645), settle=ease(t,.535,.875)
    const aperture=ease(t,.12,.235)*(1-ease(t,.758,.856))
    const top=(1-aperture)*(t<.5?p.y+p.h:d.y+y0*d.scale)
    write(shutter,{y:top,height:H*aperture})
    shutter.style.display=aperture?'':'none'
    pose(room,move(0,-top))
    expose(1-ease(t,.045,.15),ease(t,.855,.96),t<.5?c.from:c.to)
    alpha(positive,ease(t,.02,.14)*(1-ease(t,.88,.99)))
    for(const {g,z,line} of layers){
      const fan=ease(t,.065+.085*z,.4+.075*z), back=ease(t,.535+.07*z,.875+.03*z)
      // Perspective on the stack, then a banking move along the cut edge.
      const depth=1/(1+.92*z), u=z*depth*1.92
      const X=W*(.065+mix(.55,.305,sweep)*u), Y=H*(mix(.685,.79,sweep)-mix(.405,.608,sweep)*u)
      const x=mix(mix(p.x,X,fan),d.x+x0*d.scale,back)
      const y=mix(mix(p.y+p.h,Y,fan),d.y+y0*d.scale,back)
      const a=mix(mix(p.w,W*1.18*depth,fan)/span,d.scale,back)
      const b=H*mix(-.32,.075,sweep)*depth*fan*(1-back)/span
      const e=W*mix(.055,-.102,sweep)*depth*fan*(1-back)/height
      const f=mix(H*.59*depth*fan/height,d.scale,back)
      const matrix=`matrix(${a} ${b} ${e} ${f} ${x} ${y}) translate(${-x0} ${-y0})`
      pose(g,matrix)
      if(!z)pose(positive,matrix)
      else{
        const opacity=(.89-.43*z)*ease(t,.12,.245)*(1-ease(t,.68+.028*z,.803+.045*z))
        // Fade individual strokes, not 28 viewport-sized compositing groups.
        write(line,{'stroke-opacity':opacity,fill:pine,
          'fill-opacity':.21*opacity*ease(t,.23,.34)*(1-ease(t,.485,.61))})
      }
    }
    const nib=mix(2.4,d.scale*1.5,settle)
    write(pen,{stroke:t<.5?p.color:stroke,'stroke-width':nib})
    front.line.setAttribute('stroke-width',nib)
    for(const plate of [print,negative]){
      alpha(plate.axes,.32*ease(t,.737,.89))
      plate.dots.forEach((n,i)=>alpha(n,ease(t,.68+i*.042,.79+i*.042)))
    }
  }
}

// shtuka → unity. Track across an open book, not through a symbol change.
// Separate parallax for the two rectos keeps both marks in frame at the fold.
function gutter(c){
  const {W,H,expose}=c, p=typecase(c.A)([/46/,/四十六/,/页/]), q=question(c.B)
  const edge=node('path',{stroke:'#426dc1','stroke-width':1},c.root)
  const left=sort(c.root,p),right=sort(c.root,q), binding=group(c.root)
  const width=Math.min(.108*W,.14*H)
  for(const side of [-1,1])for(let i=0;i<16;i++){
    const x=side*width*(i/16)**1.5, dx=side*width*(((i+1)/16)**1.5-(i/16)**1.5)
    const bow=-width*.17
    node('path',{d:`M${x} 0q${bow} ${H/2} 0 ${H}h${dx}q${bow} ${-H/2} 0 ${-H}Z`,
      fill:ink,opacity:(side<0?.31:.16)*(1-i/16)**2},binding)
  }
  const za=Math.min(.53*W/p.w,.46*H/p.h),zb=Math.min(.455*W/q.w,.445*H/q.h)
  return t=>{
    const a=ease(t,.085,.33), u=ease(t,.26,.74), b=ease(t,.675,.925)
    const x=W*(1.07-1.14*u), y=H*.515, w=Math.sin(u*pi)
    expose(1-ease(t,.03,.24),ease(t,.775,.975),ground(c,t))
    left(mix(p.cx,W*(.5-1.14*u*u),a),mix(p.cy,y,a),mix(1,za,a)*(1-.12*w),
      ease(t,.01,.1)*(1-ease(t,.595,.7)),colour(p.color,ink,a))
    right(mix(W*(.5+1.14*(1-u)**2),q.cx,b),mix(y,q.cy,b),mix(zb,1,b)*(1-.12*w),
      ease(t,.285,.39)*(1-ease(t,.89,.99)),colour(ink,q.color,b))
    pose(binding,move(x,0))
    alpha(binding,a*(1-b))
    const base=y+.27*H
    write(edge,{d:`M0 ${base}H${x-width}Q${x} ${base} ${x} ${base+.026*H}Q${x} ${base} ${x+width} ${base}H${W}`,
      opacity:.65*ease(t,.195,.335)*(1-ease(t,.665,.805))})
  }
}

// unity → letter. Work in the plane of the envelope, origin on its hinge.
// The packet lives BETWEEN back and pocket. At the turn, the underside of
// the flap passes behind it; the question stays on the outside face.
function manuscript(c){
  const {A,B,W,H,expose}=c, p=question(A), q=year(B)
  const w=Math.min(.86*W,1.05*H), h=Math.min(.655*w,.55*H), mark=.26*h
  const scene=group(c.root), rear=group(scene), packet=group(scene), front=group(scene)
  const casePath=(parent,pts,fill,stroke='none')=>node('path',{
    d:polygon(pts.map(([x,y])=>[x*w,y*h])),fill,stroke,'stroke-width':.9,'stroke-linejoin':'round'
  },parent)
  const board=[[-.5,0],[.5,0],[.5,1],[-.5,1]]
  const lid=[[-.5,0],[.5,0],[.042,.645],[0,.663],[-.042,.645]]
  const rim='#1851be'
  for(const [offset,opacity] of [[.072,.13],[.033,.23],[.012,.32]]){
    const shadow=casePath(rear,board,'#14274d')
    write(shadow,{opacity,transform:move(.54*offset*h,offset*h)})
  }
  const inside=group(rear)
  casePath(inside,lid,'#598cf0',rim)
  casePath(inside,[[-.467,.016],[.467,.016],[0,.587]],'#93b4f3')
  casePath(rear,board,pine,rim)
  casePath(rear,[[-.5,0],[.5,0],[.455,.048],[-.455,.048]],'#111b2f')

  const bulk=group(packet), weight=node('path',{fill:'#152b55',opacity:.22},bulk)
  // Sixteen leaves behind the face. Only the near corners slip out of square.
  const leaves=Array.from({length:16},(_,i)=>node('path',{
    fill:['#8eaae1','#c1d0ed','#d3ddf1',paper][i%4]
  },bulk))
  const face=node('path',{fill:paper,stroke:'#5982d3','stroke-width':.8},bulk)
  const shade=node('path',{fill:'#173b7f',opacity:.22},bulk)
  const ear=node('path',{fill:'#bdcff1',stroke:'#366edb','stroke-width':.85},bulk)
  const date=sort(packet,q)

  const pocket=group(front)
  casePath(pocket,[[-.5,0],[-.064,.46],[.064,.46],[.5,0],[.5,1],[-.5,1]],'#2267ed')
  casePath(pocket,[[-.5,0],[.028,.55],[-.5,1]],'#9cbaf4',rim)
  casePath(pocket,[[.5,0],[-.028,.55],[.5,1]],'#6f9bf2',rim)
  casePath(pocket,[[-.5,1],[-.085,.475],[.085,.475],[.5,1]],'#c3d4f5',rim)
  casePath(pocket,[[-.5,1],[-.085,.475],[.085,.475],[.5,1],[.083,.49],[-.083,.49]],'#e9effa')
  const cast=casePath(pocket,lid,'#122e66')
  const flap=group(front), cover=casePath(flap,lid,'#d7e2f7',rim)
  const ask=sort(flap,p)

  const hinge=H/2-.13*h, height=Math.min(.76*H,1.36*w)
  const dateScale=Math.min(.55*w/q.w,.345*h/q.h)
  return t=>{
    const lift=ease(t,.105,.28), appear=ease(t,.10,.175), turn=ease(t,.28,.49)
    const take=ease(t,.37,.535), drop=ease(t,.475,.705), unfold=ease(t,.51,.705)
    const land=ease(t,.7,.875), show=ease(t,.875,.96)
    // Take the question off the live page before it moves. Let the ink on
    // the letter meet the Range at rest, before bringing up any body copy.
    const desk=t<.5?colour(c.from,'#80a3e7',appear):colour('#80a3e7',c.to,land)
    expose(1-ease(t,.015,.105),show,desk)
    const scale=mix(Math.min(.72,p.h/(.33*h)),1,lift)
    const x=mix(p.cx,W/2,lift), y=mix(p.cy,mix(H/2-.2*h,hinge+mark,turn),lift)
    const roll=-6*lift+9*turn-3*unfold
    pose(scene,`translate(${x} ${y}) rotate(${roll}) scale(${scale}) translate(0 ${-mark})`)
    const fall=move(.065*w*drop,1.09*H*drop)+` rotate(${8*drop})`
    pose(rear,fall);pose(front,fall)
    alpha(rear,appear);alpha(pocket,appear);alpha(cover,appear)
    const s=Math.cos(turn*pi)
    pose(inside,move(0,0,1,Math.min(0,s)))
    pose(flap,move(0,0,1,Math.max(0,s)))
    pose(cast,move(0,0,1,Math.max(0,s)+.054+.19*Math.sin(turn*pi)))
    alpha(cast,.27*(1-ease(turn,.18,.53)))
    ask(0,mark,mix(1,.33*h/p.h,lift)/scale,ease(t,0,.06)*(1-ease(turn,.435,.5)),colour(p.color,ink,lift))

    // Draw the folded manuscript up as the sleeve drops away. Open the
    // leading leaf, curl its corner, then flatten it beyond all four edges.
    const top=mix(.09*h,-.455*h,take), spread=ease(t,.39,.635)*(1-land)
    const l=mix(-.424*w,-W/2-12,land), r=-l
    const a=mix(mix(top,.13*h-height/2,unfold),-hinge-12,land)
    const b=mix(mix(top+.81*h,.13*h+height/2,unfold),H-hinge+12,land)
    const corner=Math.min(r-l,b-a)*(.105+.096*unfold)*(1-land)
    const sheetPath=polygon([[l,a],[r,a],[r,b],[l,b]])
    alpha(bulk,appear*(1-ease(t,.86,.875)))
    write(weight,{d:sheetPath,transform:move(.026*w*spread,.063*h*spread)})
    leaves.forEach((n,i)=>{
      const d=(16-i)/16*spread
      write(n,{d:sheetPath,transform:`translate(${.023*w*d} ${.029*h*d}) rotate(${5*d} 0 ${b})`})
    })
    write(face,{d:polygon([[l,a],[r,a],[r,b-corner],[r-corner,b],[l,b]]),fill:colour(paper,c.to,land)})
    const U=r-corner,V=b-corner
    shade.setAttribute('d',polygon([[r,V],[U-.16*corner,V+.07*corner],[U,b]]))
    ear.setAttribute('d',`M${r} ${V}Q${U+.34*corner} ${V+.15*corner} ${U} ${V}Q${U+.16*corner} ${b-.42*corner} ${U} ${b}Z`)
    const dy=mix(top+.326*h,.13*h,unfold), size=mix(dateScale,Math.min(.62*w/q.w,.35*height/q.h),unfold)
    date((q.cx-W/2)*land,mix(dy,q.cy-hinge,land),mix(size,1,land),
      ease(t,.395,.46)*(1-ease(t,.908,.977)),colour(ink,q.color,land))
  }
}

// letter → calendar. Re-ink the prefix as a single unit: never count through
// invented intervening years. The terminal 7 rests through the whole change.
function dates(c){
  const {W,H,expose}=c,p=year(c.A),q=typecase(c.B)([/2027/,/二[〇零○]二七/,/年/])
  const digits=p.text==='1967'&&q.text==='2027'
    ?Array.from({length:4},(_,i)=>[p.part(i),q.part(i)]):[]
  const common=digits.length===4&&digits.every(([a,b])=>a&&b)
  const pairs=common?digits:[[p,q]]
  const slot=common?Math.min(.169*W,.193*H):.675*W
  const old=node('svg',{x:0,y:0,width:W,overflow:'hidden'},c.root)
  const fresh=node('svg',{x:0,width:W,overflow:'hidden'},c.root)
  const sorts=pairs.map(([a,b],i)=>{
    const hold=common&&i===3
    const z=m=>Math.min(slot*.98/m.w,H*.31/m.h)
    return {a,b,hold,x:W/2+slot*(i-(pairs.length-1)/2),za:z(a),zb:z(b),
      l:sort(hold?c.root:old,a),r:sort(hold?c.root:fresh,b)}
  })
  return t=>{
    const up=ease(t,.095,.395),down=ease(t,.605,.925), change=ease(t,.405,.595)
    const boundary=H*(1-change), hand=ease(t,.51,.605)
    expose(1-ease(t,.045,.28),ease(t,.715,.955),ground(c,t))
    old.setAttribute('height',boundary)
    write(fresh,{y:boundary,height:H-boundary})
    for(const {a,b,hold,x,za,zb,l,r} of sorts){
      const X=mix(mix(a.cx,x,up),b.cx,down),Y=mix(mix(a.cy,H/2,up),b.cy,down)
      const z=mix(mix(1,za,up),1,down)
      const color=colour(colour(a.color,ink,up),b.color,down)
      l(X,Y,z,ease(t,0,.105)*(hold?1-hand:1),color)
      r(X,Y-(hold?0:boundary),mix(zb,1,down),(1-ease(t,.89,.99))*(hold?hand:1),color)
    }
  }
}

export const finale={
  why:cuts({tensor:pleats,avalanche:twentyNine}),
  tensor:cuts({december:fault}),
  december:cuts({powers:cutPaper}),
  powers:cuts({rank:trace}),
  rank:cuts({avalanche:slips}),
  avalanche:cuts({cohomology:relief}),
  shtuka:cuts({unity:gutter}),
  unity:cuts({letter:manuscript}),
  letter:cuts({calendar:dates})
}
