import { node, write, rect, pine, rust, glow } from './stage.mjs'
import { mix, ease, clamp } from './track.mjs'

const ink = '#111d36', paper = '#f4f7fd', wash = '#dcebff', jade = '#a9d1ff'
const { PI, sin, cos, abs, sqrt, hypot, min, max } = Math
const turn = 2 * PI
const list = (n, f) => Array.from({length:n}, (_,i) => f(i))
const n = x => Math.round(x * 100) / 100
const xy = ([x,y]) => n(x) + ' ' + n(y)
const at = ([x,y], a, r) => [x + cos(a)*r, y + sin(a)*r]
const go = (a,b,k) => [mix(a[0],b[0],k), mix(a[1],b[1],k)]
const line = (...p) => 'M' + p.map(xy).join('L')
const face = (...p) => line(...p) + 'Z'
const box = (x,y,w,h) => face([x,y],[x+w,y],[x+w,y+h],[x,y+h])
function oval([x,y], rx, ry=rx) {
  const arc = 'A'+n(rx)+' '+n(ry)+' 0 1 0 '
  return 'M'+xy([x-rx,y])+arc+xy([x+rx,y])+arc+xy([x-rx,y])+'Z'
}
function path(g,fill='none',stroke='none',width=1,opacity=1) {
  return node('path',{fill,stroke,'stroke-width':width,opacity},g)
}
const pen = (g,color,width,opacity) => path(g,'none',color,width,opacity)
const put = (el,d) => el.setAttribute('d',d)
const alpha = (el,k) => el.setAttribute('opacity',k)
const frac = x => x - Math.floor(x)
const seed = i => frac(43758.5453 * sin(i*78.233 + 12.9898))
const bounce = x => 1 - abs(2*frac(x*.5)-1)

// Keys are in order of preference, not offsets into a particular edition.
// Keep the text node and UTF-16 offset even across inline emphasis and line breaks.
function mark(section, keys, other) {
  const chars = []
  for (const tag of ['h2','p','blockquote','small']) {
    for (const el of section.querySelectorAll('.words '+tag)) {
      const walk = document.createTreeWalker(el,4)
      for (let text; (text=walk.nextNode());) {
        let i=0
        for (const c of text.data) {
          if (!/\s/.test(c)) chars.push({text,i,c})
          i+=c.length
        }
      }
    }
  }
  const range = document.createRange()
  for (const key of [...keys,'']) {
    for (const {text,i,c} of chars) {
      if (key && key!==c) continue
      range.setStart(text,i)
      range.setEnd(text,i+c.length)
      const r = rect(range)
      if (r.w && r.h && r.cx>=0 && r.cx<=innerWidth && r.cy>=0 && r.cy<=innerHeight &&
          (!other || hypot(other[0]-r.cx,other[1]-r.cy)>8)) return [r.cx,r.cy]
    }
  }
  const r=rect(section.querySelector('.words') || section)
  return [r.cx,r.cy]
}

// A moving cut in an opaque drawing board. At the splice the cut contains all
// four corners. Neither article is ever re-typeset, translated or cross-faded.
function board({a,b,svg,stock,from,to}, out, into, color=paper) {
  const w=innerWidth, h=innerHeight, m=min(w,h), D=hypot(w,h)+8
  const A=mark(a,out), B=mark(b,into), C=[w/2,h/2]
  const id='fluids-'+a.id+'-cut'
  const art=node('g',{stroke:'none',fill:'none','stroke-linejoin':'round','stroke-linecap':'round'},svg)
  const aperture=node('path',{fill:ink},node('clipPath',{id},node('defs',{},art)))
  const g=node('g',{'clip-path':'url(#'+id+')'},art)
  node('rect',{width:w,height:h,fill:color},g)
  const rim=node('g',{},art)
  const cut=d=>put(aperture,d)
  const film=(draw,visibility)=>t=>{
    const next=t>=.5, page=visibility ? visibility(t) : 1
    a.style.opacity=next?'0':String(page)
    b.style.opacity=next?String(page):'0'
    stock.style.background=(next?to:from) || 'transparent'
    art.style.display=t<=0 || t>=1 ? 'none':''
    draw(t)
  }
  return {A,B,C,w,h,m,D,g,rim,cut,film}
}

// Only the pin may share the page with type. Both cuts of kinetic use the
// same cue: clear the whole line BEFORE extending the blade, and restore it
// only AFTER the tracked mark has come to rest at the measured destination.
const cleared=.082, landed=.865
const pinPages=t=>1-ease(t,0,cleared)+ease(t,landed,.99)

// A rigid needle. Its two ends cut complementary sectors; the molecules are
// already travelling when the advancing edges of the sectors uncover them.
function needle({D,m,rim,cut},night=false) {
  const blade=path(rim,night?glow:ink), bevel=path(rim,night?paper:rust)
  const pivot=path(rim,glow,ink,1.4)
  return (t,p)=>{
    const k=ease(t,cleared,.4), a=-.13*PI, angle=a+k*PI
    const wing=u=>'M'+xy(p)+'L'+xy(at(p,u,D))+'A'+D+' '+D+' 0 0 1 '+xy(at(p,u+k*PI,D))+'Z'
    cut(k===1 ? box(-D,-D,2*D,2*D) : wing(a)+wing(a+PI))
    const l=ease(t,cleared,.174)*(1-ease(t,.31,.415)), r=l*m*.008
    const left=at(p,angle,-D*l), right=at(p,angle,D*l)
    put(blade,face(left,at(p,angle+PI/2,r),right,at(p,angle-PI/2,r)))
    put(bevel,face(left,p,right,at(p,angle-PI/2,r)))
    const pin=ease(t,0,cleared)*(1-ease(t,.342,.415))
    put(pivot,oval(p,m*mix(.025,.012,ease(t,cleared,.19))*pin))
    alpha(pivot,pin)
  }
}

function volumeShot(ctx) {
  const scene=board(ctx,'针转气','点留体')
  const {A,B,C,w,h,m,g,rim,cut,film}=scene
  const swing=needle(scene)
  const walls=path(g,wash), side=path(g,'#c2cfe8'), floor=path(g,'#a1b6de')
  const rules=pen(g,pine,1,.25), rear=pen(g,pine,1.2,.6)
  const jets=pen(g,pine,1.3,.46)
  const grains=[.45,.73,1].map(o=>path(g,pine,'none',1,o))
  const front=pen(g,ink,2.1), plumb=pen(g,rust,1.5)
  plumb.setAttribute('stroke-dasharray','3 6')
  const register=pen(rim,rust,1.6), point=path(rim,rust,paper,1.5)
  const gas=list(112,i=>list(3,j=>[seed(6*i+j), (seed(6*i+j+3)-.5)*6]))
  return film(t=>{
    const focus=go(go(A,C,ease(t,cleared,.39)),B,ease(t,.637,landed))
    // Finish folding the box while the pin is still en route. Nothing in the
    // chamber is drawn over the destination, even when its title wraps.
    const fold=ease(t,.585,.782)
    const s=(2.05-1.05*ease(t,.12,.49))*(1-fold)
    const yaw=ease(t,.16,.75)
    const project=(x,y,z,k=1)=>[
      focus[0]+k*s*w*((x-.5)*.61+(z-.5)*mix(.09,.23,yaw)),
      focus[1]+k*s*h*((y-.5)*.57+(x-.5)*mix(-.09,.105,yaw)-(z-.5)*.19)]
    const hull=k=>face(project(0,0,0,k),project(0,0,1,k),project(1,0,1,k),
      project(1,1,1,k),project(1,1,0,k),project(0,1,0,k))
    swing(t,focus)
    if (t>.4) cut(hull(mix(6,1,ease(t,.555,.702))))
    alpha(g,1-ease(t,.739,.782))
    const [a,b,c,d,e,f,j,k]=list(8,i=>project(i&1,i>>1&1,i>>2))
    put(walls,hull(1))
    put(side,face(a,c,j,e))
    put(floor,face(c,d,k,j))
    put(rear,line(e,j,k)+line(j,c))
    put(rules,list(9,i=>{
      const v=(i+1)/10
      return line(project(0,v,0),project(0,v,1),project(1,v,1))+
        line(project(v,1,0),project(v,1,1),project(v,0,1))
    }).join(''))
    const dust=['','','']
    let tails=''
    const visible=1-ease(t,.575,.707)
    for (const traj of gas) {
      const sample=u=>traj.map(([x,v])=>.015+.97*bounce(x+u*v))
      const xyz=sample(t), p=project(...xyz)
      tails+=line(project(...sample(t-.014*visible)),p)
      dust[Math.floor(3*xyz[2])]+=oval(p,m*.006*(1.35-xyz[2]*.72)*visible)
    }
    put(jets,tails)
    alpha(jets,.46*visible)
    grains.forEach((el,i)=>put(el,dust[i]))
    put(front,line(a,b,d,c,a,e,f,b)+line(f,k,d))
    put(plumb,line(project(0,.5,.5),focus,project(.5,1,.5))+line(focus,project(.5,.5,1)))
    alpha(plumb,ease(t,.36,.54)*(1-ease(t,.673,.757)))
    const dot=ease(t,.315,.406)*(1-ease(t,landed,.961))
    const radius=m*mix(.013,.025,fold)*dot
    put(register,oval(focus,radius+.125*m*(1-ease(t,.716,landed))))
    alpha(register,ease(t,.667,.73)*(1-ease(t,.82,landed)))
    put(point,oval(focus,radius))
    alpha(point,dot)
  },pinPages)
}

// Three equal heights, with a solid lower bound and a still-open upper tier.
function measureShot(ctx) {
  const {A,B,C,w,h,m,D,g,rim,cut,film}=board(ctx,'点留体','二2２至临',pine)
  const glass=path(g,jade,'none',1,.16), back=pen(g,paper,1,.32)
  const contents=path(g,jade), glint=path(g,paper,'none',1,.18)
  const ribs=pen(g,paper,1.15,.57), thirds=pen(g,paper,2)
  const lip=path(g,glow,ink,1.3)
  const bars=path(g,glow), scale=pen(g,paper,1.6), rise=path(g,glow)
  const seedPoint=path(rim,rust,paper,1.5)
  const keyline=pen(rim,ink,5), level=pen(rim,glow,3)
  return film(t=>{
    const out=ease(t,.658,landed), open=ease(t,cleared,.282)
    const center=go(A,C,ease(t,cleared,.36))
    // Roll to a true elevation before the hold. The two end ellipses must
    // add NO apparent height when the eye compares the three intervals.
    const flat=ease(t,.309,.481)
    const unit=Math.round(.2*h)*ease(t,.135,.398)*(1-ease(t,.675,.844))
    const span=3*unit, filled=2*unit*ease(t,.215,.498)
    const [x,y]=go([center[0]-.033*w*open,center[1]+span/2-filled],B,out)
    const bottom=y+filled, top=bottom-span
    const rx=.332*w*open*(1-out), ry=.067*h*open*(1-flat)
    if (t<.5) {
      const bleed=D*ease(t,.125,.399)
      cut(oval([x,top+span/2],1.19*rx+bleed,1.35*ry+.81*span+bleed))
    } else {
      const half=1.38*rx+D*(1-ease(t,.595,.833))
      const dy=ry+.72*span+D*(1-ease(t,.58,.832))
      cut(box(x-half,y-dy,2*half,2*dy))
    }
    const seed=ease(t,0,cleared)*(1-ease(t,.112,.186))
    put(seedPoint,oval(center,.025*m*seed))
    alpha(seedPoint,seed)
    const drum=(a,b)=>ry===0 ? box(x-rx,a,2*rx,b-a) :
      'M'+xy([x-rx,a])+'A'+xy([rx,ry])+' 0 0 1 '+xy([x+rx,a])+
      'V'+n(b)+'A'+xy([rx,ry])+' 0 0 1 '+xy([x-rx,b])+'Z'
    put(glass,drum(top,bottom))
    put(back,list(16,i=>oval([x,top+span*i/15],rx,ry)).join(''))
    put(contents,drum(y,bottom))
    put(glint,[-.86,-.72,.21].map((u,i)=>{
      const edge=v=>[x+rx*v,ry*sqrt(1-v*v)]
      const [a,b]=edge(u), [c,d]=edge(u+[.1,.034,.36][i])
      return face([a,top+b],[a,bottom+b],[c,bottom+d],[c,top+d])
    }).join(''))
    put(ribs,list(16,i=>'M'+xy([x-rx,top+i*span/15])+'a'+xy([rx,ry])+' 0 0 0 '+n(rx*2)+' 0').join(''))
    alpha(back,.32*(1-flat))
    alpha(ribs,.57*(1-flat))
    put(thirds,list(4,i=>{
      const v=top+i*unit
      return ry ? oval([x,v],rx,ry) : line([x-rx,v],[x+rx,v])
    }).join('')+[-rx,rx].map(u=>line([x+u,top],[x+u,bottom])).join(''))
    put(lip,oval([x,y],rx,ry))
    alpha(lip,1-flat)

    // A second, narrow gauge shares the exact same endpoints. Read it as
    // two occupied steps and room to rise, not as a count of gas particles.
    const edge=x+1.24*rx, z=top+unit, u=min(m*.02,rx*.08,unit*.1)
    put(scale,list(3,i=>box(edge-u,top+i*unit,2*u,unit)).join(''))
    put(bars,list(2,i=>{
      const base=bottom-i*unit, height=min(unit,max(0,filled-i*unit))
      return box(edge-u*.7,base-height+u*.3,1.4*u,max(0,height-.6*u))
    }).join(''))
    const v=z-.68*unit
    put(rise,face([edge-u*.2,z],[edge+u*.2,z],[edge+u*.2,v],[edge+.73*u,v],
      [edge,v-1.5*u],[edge-.73*u,v],[edge-u*.2,v]))
    alpha(rise,ease(t,.476,.528)*(1-ease(t,.688,.766)))
    const hand=ease(t,.18,.27)*(1-ease(t,landed,.965))
    const reach=max(rx,min(.04*m,22)*hand)
    const rule=line([x-reach,y],[max(edge,x+reach),y])
    for (const stroke of [keyline,level]) {
      put(stroke,rule)
      alpha(stroke,hand)
    }
  },pinPages)
}

function latticeShot(ctx) {
  const {A,B,C,w,h,D,m,g,cut,film}=board(ctx,'二2２至临','边擦删抹去格')
  const step=max(m/6.5,D/17), nx=Math.ceil(w/step*.56)+2, ny=Math.ceil(h/step*.56)+2
  const links=pen(g,pine,step*.054), cutEnds=pen(g,rust,step*.069)
  const hubs=path(g,ink), holes=path(g,paper)
  const crossbar=pen(g,rust,step*.075)
  const rows=list(2*ny+1,r=>list(2*nx,(i)=>({i:i-nx,j:r-ny})))
  const edges=[]
  for (const row of rows) for (const {i,j} of row) {
    for (const down of [0,1]) {
      if (down ? j===ny : i===nx-1) continue
      const id=edges.length, last=!down && j===0 && i===-1
      const wave=.445+.116*(i/nx+j/ny)+.044*seed(id+5)
      const start=last ? .802 : seed(id)<.54 ? wave : 2
      edges.push({i,j,down,start})
    }
  }
  return film(t=>{
    const move=ease(t,.66,.94)
    const [x,y]=go(go(A,C,ease(t,0,.37)),B,move)
    const tilt=1-ease(t,.17,.55), s=step*(1-.2*tilt)*(1-.61*move)
    const plane=rows.map(row=>row.map(({i,j})=>{
      const z=1/(1-.31*tilt*j/ny)
      return [x+s*z*(i+.5-.52*tilt*j),y+s*z*j]
    }))
    if (t<.58) {
      const rx=D*ease(t,0,.24), ry=D*ease(t,.075,.38)+step*.077*ease(t,0,.07)
      cut(box(x-rx,y-ry,2*rx,2*ry))
    } else {
      // The page returns a row at a time, stopping at the last severed link.
      const limit=D*(1-ease(t,.59,.975))
      let strips=''
      for (let j=-ny;j<=ny;j++) {
        const r=limit-abs(j)*s*(.64+seed(j)*.42)
        if (r>0) strips+=box(x-r,y+s*(j-.5),2*r,s+.2)
      }
      cut(strips)
    }
    let iron='', ends='', sockets='', cores='', bar=''
    for (const {i,j,down,start} of edges) {
      const p=plane[j+ny][i+nx], q=plane[j+ny+down][i+nx+1-down]
      const gap=ease(t,start,start+.116)
      if (gap>=1) continue
      if (!gap) iron+=line(p,q)
      else {
        const f=(1-gap)/2
        iron+=line(p,go(p,q,f))+line(q,go(q,p,f))
        const cap=max(0,f-.09)
        ends+=line(go(p,q,cap),go(p,q,f))+line(go(q,p,cap),go(q,p,f))
      }
      if (!j && !down) bar+=line(p,q)
    }
    for (const row of plane) for (const p of row) {
      if (p[0]<-s || p[0]>w+s || p[1]<-s || p[1]>h+s) continue
      sockets+=oval(p,s*.099)
      cores+=oval(p,s*.042)
    }
    put(links,iron)
    put(cutEnds,ends)
    put(crossbar,bar)
    alpha(crossbar,1-ease(t,.155,.313))
    put(hubs,sockets)
    put(holes,cores)
  })
}

// A scalloped free surface and its successively quieter folds below the waterline.
function water(g,w,h) {
  const colors=[jade,'#235bc9','#1c3d7e',pine]
  const bands=colors.map(c=>path(g,c)), gleams=pen(g,paper,1.6,.76)
  const bubbles=pen(g,wash,1.15,.55)
  return (t,level)=>{
    const crest=(u,k)=>{
      const v=turn*(u-1.36*t)+k*.24
      return [u*w,level+h*(k*.061+(.031*sin(v*1.8)+.016*cos(v*3.7+6*t))/(1+.06*k))]
    }
    bands.forEach((band,i)=>{
      put(band,face(...list(65,j=>crest(j/64,i*1.37)),[w,h+10],[0,h+10]))
    })
    let foam=''
    for (let i=0;i<42;i++) {
      const x=frac(seed(i)+t*(1+seed(i+7)))
      foam+=line(...list(7,j=>crest(x+j*.011, .2+seed(5*i)*13)))
    }
    put(gleams,foam)
    put(bubbles,list(36,i=>{
      const y=frac(seed(3*i)-t*.86)
      return oval([w*frac(seed(i+10)+t*.32),level+.064*h+(h-level)*y],1+4*seed(i))
    }).join(''))
  }
}

function pressureShot(ctx) {
  const {A,B,C,w,h,m,D,g,rim,cut,film}=board(ctx,'边擦删抹去格','水液压气',wash)
  const joints=pen(g,pine,m*.005), motion=pen(g,pine,1.25,.54), gas=path(g,pine)
  const pool=water(g,w,h)
  const piston=node('g',{},g)
  const lens=pen(rim,pine,2), glint=pen(rim,paper,3)
  const step=max(m/7,D/17), cols=Math.ceil(w/step)+1, rows=Math.ceil(h/step)+1
  // Register the midpoint of a horizontal bond with the outgoing character.
  const dx=w/cols, dy=h/rows
  const ox=A[0]-Math.round(A[0]/dx)*dx, oy=A[1]-(Math.floor(A[1]/dy)+.5)*dy
  const field=list(rows*cols,i=>({
    p:[(i%cols+.5)*dx+ox,(Math.floor(i/cols)+.5)*dy+oy],
    vx:seed(5*i)*3-1.5, vy:seed(5*i+1)*4-2, r:seed(5*i+2)
  }))
  const depth=.52*h, pitch=m*.046
  put(path(piston,paper),box(0,-depth,w,depth))
  for (let i=1;i<=3;i++) {
    const x=w*i/4, y=-.244*m
    put(path(piston,pine),box(x-.056*m,-depth,.112*m,depth))
    put(path(piston,jade),box(x-.042*m,-depth,.014*m,depth))
    put(pen(piston,paper,1.9),line([x,y-.107*m],[x,y])+
      line([x-.022*m,y-.028*m],[x,y],[x+.022*m,y-.028*m]))
  }
  put(path(piston,ink),box(0,-.20*m,w,.20*m))
  put(path(piston,glow),box(0,-.072*m,w,.072*m))
  put(pen(piston,paper,1.35,.54),list(Math.ceil(w/pitch)+6,i=>{
    const x=i*pitch
    return line([x,-.18*m],[x-.095*m,-.09*m])
  }).join(''))
  put(path(piston,rust),box(0,-.017*m,w,.017*m))
  return film(t=>{
    const press=ease(t,.23,.635), release=ease(t,.642,.878)
    const lid=h*(-.055+.475*press-.55*release)
    const level=h*(1.12-.605*ease(t,.29,.655)-.71*release)
    piston.setAttribute('transform','translate(0 '+lid+')')
    const center=go(C,B,ease(t,.65,.94))
    const R=D*(1-ease(t,.63,.996))
    if (t<.48) {
      // The first cell opens on the broken edge and releases its junctions.
      const r=D*ease(t,0,.39), [x,y]=go(A,C,ease(t,0,.32))
      cut(face([x-r*1.5,y],[x,y-r*1.5],[x+r*1.5,y],[x,y+r*1.5]))
    } else cut(oval(center,R))
    const bead=ease(t,.66,.79)*(1-ease(t,.94,1))
    put(lens,oval(center,R))
    alpha(lens,bead)
    put(glint,line(...list(17,i=>at(center,PI*(1.1+i*.016),R*.87))))
    alpha(glint,bead)
    let net='', dots='', trails=''
    field.forEach(({p,vx,vy,r},i)=>{
      const loosen=ease(t,.1+r*.088,.343+r*.069)
      if (loosen<1) {
        for (const j of [i+1,i+cols]) {
          if (j>=field.length || (j===i+1 && j%cols===0)) continue
          net+=line(p,go(p,field[j].p,1-loosen))
        }
      }
      const sink=ease(t,.44+r*.152,.656+r*.024)
      const pos=u=>go(p,[w*bounce(p[0]/w+vx*u),
        mix(lid+9,level-7,bounce(p[1]/h+vy*u))+sink*h*.174],loosen)
      const q=pos(t)
      dots+=oval(q,m*(.005+.005*r)*(1+.74*sink))
      trails+=line(pos(t-.015),q)
    })
    put(joints,net)
    put(gas,dots)
    put(motion,trails)
    pool(t,level)
  })
}

// Bend a family of flowing strokes around a circular cross-section. Use the
// outer root of z + r²/z = u + iv, then add travelling swell away from the rim.
// Flow along the strokes is independent of the motion of the obstacle.
function streams(g,w,h,m) {
  const broad=pen(g,'#214895',m*.025,.68)
  const lanes=[jade,paper,glow,wash,jade].map((color,i)=>{
    const fine=pen(g,color,i===2?1.6:1,.54)
    const streak=pen(g,color)
    return {fine,streak}
  })
  const pitch=max(h/38,m/24)
  const count=Math.ceil(h/pitch)+1
  const slices=min(84,Math.ceil(36*w/m))
  const samples=list(slices+1,i=>(i/slices*1.22-.11)*w)
  return (t,[x,y],r,flow)=>{
    const strands=lanes.map(()=>[])
    let ribbon=''
    for (let j=-count;j<count;j++) {
      const v=(j+.5)*pitch
      if (y+v < -r-.14*h || y+v>h+r+.14*h) continue
      const d=line(...samples.map(px=>{
        const u=px-x, q=u*u-v*v-4*r*r, norm=hypot(q,2*u*v)
        const X=(u+Math.sign(u)*sqrt(max(0,(norm+q)*.5)))*.5
        const Y=(v+Math.sign(v)*sqrt(max(0,(norm-q)*.5)))*.5
        const sway=.048*h*sin(7*px/w-10*t+v/h*3)+.019*h*sin(13*px/w-17*t-v/h*2)
        return [x+X,y+Y+sway*flow*ease(hypot(X,Y)-r,0,m*.335)]
      }))
      strands[(j+count)%lanes.length].push(d)
      if (j%5===0) ribbon+=d
    }
    put(broad,ribbon)
    alpha(broad,.68*flow)
    lanes.forEach(({fine,streak},i)=>{
      const d=strands[i].join(''), stroke=m*(.004+.0016*i)
      put(fine,d)
      alpha(fine,.54*flow)
      // Lengthen each dot at the expense of its own gap, keeping the pitch
      // constant so a gas mark never slides backwards as it becomes a streak.
      const head=(.037+i*.023)*w, tail=.022*w
      write(streak,{d,'stroke-width':mix(m*.012,stroke,flow),
        'stroke-dasharray':[.1+flow*head,m*(.055+i*.017)+(1-flow)*head,
          .1+flow*tail,m*.067+(1-flow)*tail].join(' '),
        'stroke-dashoffset':-(.18*i+t*(1.43+.26*i))*w})
    })
  }
}

function currentShot(ctx,short) {
  const scene=board(ctx,short?'针转气':'水液压气','力外流',pine)
  const {A,B,w,h,m,D,g,cut,film}=scene
  const draw=streams(g,w,h,m)
  const swing=short && needle(scene,true)
  const pin=short && path(scene.rim,glow,ink,1.5)
  const hub=path(g,'#214791',glow,2)
  const hoops=pen(g,wash,1.25,.75), shadow=path(g,ink,'none',1,.5)
  const driver=path(g,glow,ink,1.5), bevel=path(g,'#3e7aef')
  return film(t=>{
    const force=ease(t,.295,.63), land=ease(t,.647,short ? landed : .978)
    const p=go(go(A,[w*(.42+.146*force),h*(.30+.325*force)],ease(t,short ? cleared : 0,.338)),B,land)
    const [x,y]=p
    const flow=short?ease(t,.2,.492):1
    const r=m*.178*ease(t,short ? .234 : 0,.46)*(1-land)
    if (short) swing(t,p)
    else {
      // Pull the previous shot's drop sideways until both banks leave frame.
      const a=D*ease(t,0,.233), b=D*ease(t,0,.403)
      const edge=(i,sign)=>{
        const u=i/32-1
        return [x+a*u,y+b*(sign*sqrt(1-u*u)+.09*sin(u*6-11*t))]
      }
      cut(face(...list(65,i=>edge(i,1)),...list(65,i=>edge(64-i,-1))))
    }
    if (t>.55) {
      const rx=D*1.18*(1-ease(t,.578,short ? landed : .975))
      const ry=D*1.18*(1-ease(t,.678,short ? landed : 1))
      cut(face([x-rx,y-ry],[x+rx,y-ry],[x+rx,y+.875*ry],[x,y+ry],[x-rx,y+.875*ry]))
    }
    draw(t,p,r,flow)
    put(hub,oval(p,r))
    put(hoops,list(7,i=>oval(p,r*(1-.096*i),r)).join('')+oval(p,r,r*.34))
    const drive=ease(t,.135,.34)
    const shaft=(.79*h*(1-land)+r)*drive, tip=y+.4*r, neck=tip-.78*r
    const arrow=(dx,dy)=>face([x+dx,tip+dy],[x+dx-.66*r,neck+dy],[x+dx-.24*r,neck+dy],
      [x+dx-.24*r,neck-shaft+dy],[x+dx+.24*r,neck-shaft+dy],[x+dx+.24*r,neck+dy],[x+dx+.66*r,neck+dy])
    put(shadow,arrow(.11*r,.11*r))
    put(driver,arrow(0,0))
    put(bevel,face([x,tip],[x,neck-shaft],[x+.24*r,neck-shaft],[x+.24*r,neck],[x+.66*r,neck]))
    alpha(shadow,.5*drive*flow)
    alpha(driver,drive*flow)
    alpha(bevel,drive*flow)
    alpha(hub,flow)
    alpha(hoops,flow*.75)
    if (short) {
      const tipPin=ease(t,.749,.837)*(1-ease(t,landed,.961))
      put(pin,oval([x,tip],m*.024*tipPin))
      alpha(pin,tipPin)
    }
  },short ? pinPages : null)
}

// Curl a strip of 100 strokes, rather than dissolving a river into a clock.
// As the bending radius decreases, the two ends meet without crossing.
function centuryShot(ctx) {
  const {A,B,C,w,h,m,D,g,cut,film}=board(ctx,'力外流','百周年纪')
  const ring=path(g,wash,pine,1.35), engrave=pen(g,pine,1.3)
  const blades=path(g,pine), tenth=path(g,rust), ticks=path(g,ink)
  const flashes=path(g,glow), spindle=path(g,glow,ink,2)
  const unit=turn/100
  return film(t=>{
    const curl=ease(t,.126,.579), close=ease(t,.677,.989)
    const center=go(go(A,C,ease(t,0,.33)),B,close)
    const [x,y]=center
    const rx=mix(1.63*w,.425*m+.11*(w-m),sqrt(curl))*(1-close)
    const ry=mix(.348*h,.425*m+.11*(h-m),curl)*(1-close)
    if (t<.5) {
      const a=D*ease(t,0,.31), b=D*ease(t,0,.356)
      const bank=(i,s)=>[x+a*(i/16-1),y+b*(s+.08*sin(i*.35-10*t))]
      cut(face(...list(33,i=>bank(i,-1)),...list(33,i=>bank(32-i,1))))
    } else {
      const bleed=D*(1-ease(t,.55,.788))
      cut(oval(center,rx*1.04+bleed,ry*1.04+bleed))
    }
    const k=.001+.999*curl, radius=.55/k, shift=radius*(1-k*k)
    const base=-PI/2*ease(t,.21,.69)+PI*.4*close
    const twist=1.7-.85*ease(t,.37,.672)+.54*close
    function polar(i,r) {
      const a=base+k*((i-50)*unit+twist*(.91-r)**2)
      const rho=radius+r-.55
      return [x+rx*(rho*cos(a)-shift*cos(base)),
        y+ry*(rho*sin(a)-shift*sin(base))+.044*h*(1-k)*sin(15*r+i*.024-t*22)]
    }
    const lock=ease(t,.432,.572)
    put(ring,oval(center,rx*1.03,ry*1.03))
    alpha(ring,lock)
    put(engrave,[.166,.206,.897,1.009].map(r=>oval(center,r*rx,r*ry)).join(''))
    alpha(engrave,lock)
    let main='', decades='', glints='', indices=''
    for (let i=0;i<100;i++) {
      const big=i%10===0, inner=big ? .214 : .285, width=big ? .36 : .238
      const side=(j,s)=>polar(i+width*s*(.44+.56*j/6),mix(inner,.883,j/6))
      const blade=face(...list(7,j=>side(j,-1)),...list(7,j=>side(6-j,1)))
      if (big) decades+=blade
      else main+=blade
      const p=frac(2.2*t+Math.floor(i/10)*.12)
      const r=mix(.31,.81,p)
      glints+=face(polar(i-.18,r),polar(i-.18,r+.055),polar(i+.18,r+.055),polar(i+.18,r))
      const outer=big ? 1 : .956, d=big ? .27 : .112
      indices+=face(polar(i-d,.911),polar(i+d,.911),polar(i+d,outer),polar(i-d,outer))
    }
    put(blades,main)
    put(tenth,decades)
    put(ticks,indices)
    alpha(ticks,lock)
    put(flashes,glints)
    alpha(flashes,1-ease(t,.482,.676))
    put(spindle,oval(center,.135*rx,.135*ry))
    alpha(spindle,lock)
  })
}

// An engraved plan. The water's boundary, unlike the surrounding contours,
// is a perfect circle: a pair of equal tangent–arc–tangent routes is possible.
function chart(g,D,m,r) {
  const step=max(m*.087,D*.043)
  const grid=pen(g,pine,1,.19)
  const fine=pen(g,'#1f55bd',1,.31), index=pen(g,'#1f55bd',1.3,.49)
  const hills=[[],[]]
  const span=Math.ceil(D*1.42/step)
  put(grid,list(2*span+1,i=>{
    const x=(i-span)*step, edge=span*step
    return line([x,-edge],[x,edge])+line([-edge,x],[edge,x])
  }).join(''))
  for (let j=1;j<2.6*D/step;j++) {
    const shore=list(116,i=>{
      const a=i*turn/116
      const relief=sin(3*a+.08*j)+.81*cos(5*a-.18*j)+.28*sin(9*a+.37*j)+.21*cos(17*a)
      return at([0,0],a,r+step*(.52*j+.73*ease(j,0,6)*relief))
    })
    hills[+(j%5===0)].push(face(...shore))
  }
  put(fine,hills[0].join(''))
  put(index,hills[1].join(''))
  const fold=path(g,pine,'none',1,.056)
  put(fold,list(8,i=>box((2*i-8)*step*4,-D*1.5,step*4,D*3)).join(''))
  put(path(g,pine,ink,1.7),oval([0,0],r))
  put(pen(g,jade,1.25,.87),list(12,i=>{
    const a=(i-5.5)/6, x=r*sqrt(1-a*a)*.91
    return line(...list(28,j=>[(2*j/27-1)*x,r*(a+.013*sin(j*.78))]))
  }).join('')+oval([0,0],r*.967))
}

function routesShot(ctx) {
  const {A,B,C,w,h,m,D,g,rim,cut,film}=board(ctx,'百周年纪','点短终路图')
  const other=mark(ctx.b,'两起最图路',B), target=go(other,B,.5)
  const angle=w>h?-.211:PI/2-.211
  const d=.347*max(w,h), r=.235*m
  const dx=B[0]-other[0], dy=B[1]-other[1]
  const delta=Math.atan2(dy,dx)-angle
  // The stations are interchangeable; roll the chart by at most a quarter turn.
  const roll=Math.atan2(sin(2*delta),cos(2*delta))/2
  const sheet=node('g',{},g)
  chart(sheet,D,m,r)
  const roads=[-1,1].map(sign=>({sign,bed:pen(sheet,paper,m*.025),track:pen(sheet,pine,m*.013)}))
  const shoes=path(rim,glow,ink,2), marks=path(rim,ink)
  return film(t=>{
    const open=ease(t,0,.416), close=ease(t,.666,.973)
    const center=go(go(A,C,open),target,close)
    const a=angle+.205*(1-open)+roll*close
    const s=mix(.62+.38*open,hypot(dx,dy)/(2*d),close)
    const lift=.22+.78*open
    sheet.setAttribute('transform',`translate(${xy(center)}) rotate(${a*180/PI}) scale(${s} ${s*lift})`)
    const place=(x,y)=>at(at(center,a,x),a+PI/2,y)
    const across=mix(D*ease(t,0,.3),s*d,close)
    const along=D*open*(1-ease(t,.619,.961))
    cut(face(place(-across,-along),place(across,-along),place(across,along),place(-across,along)))
    for (const {sign,bed,track} of roads) {
      const delay=sign===1 ? .033 : 0
      const radius=mix(min(d*.87,r*1.75),r,ease(t,.393+delay,.551+delay))
      const u=radius*radius/d, v=sign*sqrt(radius*radius-u*u)
      const route=line([-d,0],[-u,v])+'A'+n(radius)+' '+n(radius)+' 0 0 '+(sign<0?1:0)+' '+xy([u,v])+'L'+xy([d,0])
      const length=2*(sqrt(d*d-radius*radius)+radius*Math.asin(radius/d))+1
      const revealed=ease(t,.268+delay,.495+delay)
      for (const el of [bed,track]) write(el,{d:route,'stroke-dasharray':length+' '+length,
        'stroke-dashoffset':length*(1-revealed),opacity:ease(revealed,0,.06)})
    }
    const size=ease(t,.234,.321)*(1-ease(t,.865,1))
    const stations=[place(-s*d,0),place(s*d,0)]
    put(shoes,stations.map(p=>oval(p,.024*m*size)).join(''))
    alpha(shoes,clamp(size*3))
    put(marks,stations.map(p=>oval(p,.009*m*size)).join(''))
  })
}

// The host owns both sheet splices into papers, including the short cut.
export const fluids = {
  kinetic: ctx => ctx.b.id==='current' ? currentShot(ctx,true) : volumeShot(ctx),
  volume: measureShot,
  critical: latticeShot,
  lattice: pressureShot,
  pressure: ctx => currentShot(ctx,false),
  current: ctx => ctx.b.id==='century' ? centuryShot(ctx) : null,
  century: routesShot
}
