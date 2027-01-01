import {paper,pale,lemon,gold,navy,midnight,soft,blue,cobalt,rule,red,pose,ease,mix,tau} from './lens.mjs'
import {returnToPoints} from './distance.mjs'

export function critical(v,{local:t}){
  v.start(midnight)
  v.view(...pose(t,[[0,-125,614,1257],[3,0,0,1470],[6.05,0,0,1470],[7.15,301,-7,1970],[13,301,-7,1970]]))
  v.box(-445,-2250,890,4400,'#4062a431')
  for(const x of [-445,0,445])v.line(x,-2250,x,2200,x?pale:lemon,x?1.2:4)
  for(let i=-18;i<20;i++){
    const y=i*113+16*Math.sin(i*1.2)
    v.dot(0,y,14,paper)
    v.dot(0,y,21,pale,1)
  }
  v.text('Re(s) = ½',-45,-95,85,lemon,361,'right')
  v.text(v.word('critical'),-46,15,50,paper,336,'right')
  v.text('08.13',-50,644,73,paper,366,'right')
  v.text('ζ',-83,770,196,gold,356,'right','italic')
  v.fade(ease(t,6.23,7.1),()=>{
    v.box(298,-335,928,670,midnight)
    v.text('Alpöge    /    Furman',753,-210,58,pale,714)
    v.text('≥  2 / 3',733,-20,196,gold,724)
    v.text(v.word('zeta'),753,210,48,paper,798)
  })
}

// Illustrate the input to the equation, not a numerical simulation of the result.
function dye(v,t,pushed){
  const f=pushed?ease(t,2.86,5.42):1
  const drift=pushed?Math.max(0,t-2.86):t+3.2
  for(let i=-13;i<=13;i++){
    const line=[]
    for(let j=0;j<=96;j++){
      const x=j*13-620,y=i*15,d=(x-142)/261
      const angle=1.9*f*Math.exp(-d*d-y*y/28827)*(1+.21*Math.sin(t*1.6))
      line.push([142+(x-142)*Math.cos(angle)-y*Math.sin(angle),y*Math.cos(angle)+(x-142)*Math.sin(angle)])
    }
    v.path(line,i===0?lemon:i%3?'#8ab2ed70':pale,i===0?3:1.46)
    for(let j=0;j<5;j++){
      const at=(j*19+4+drift*(6+4*Math.cos(i*.7))+i*2+96)%96
      const k=Math.floor(at),a=at-k
      v.dot(...line[k].map((x,z)=>mix(x,line[k+1][z],a)),i%3?2.6:4,i===0?lemon:paper)
    }
  }
}

export function fluids(v,{id,local:t}){
  const free=id==='unforced',opening=id==='pressure'
  v.start(midnight)
  if(opening){
    v.text('09.07   —   08',0,-303,47,pale)
    for(let i=0;i<4;i++){
      v.section(-483+322*i,0,0,()=>{
        v.path([[-132,-198],[-132,187],[132,187],[132,-198]],pale,3)
        const g=v.g
        g.save()
        g.beginPath();g.rect(-127,-164,254,345);g.clip()
        for(let j=0;j<34;j++){
          const y=j*9-128
          v.path(Array.from({length:56},(_,k)=>[k*5-132,y+Math.sin(.12*k+i*4+t*1.76+y*.021)*Math.cos(k*.056+t)*25]),i>2?gold:pale,2)
        }
        g.restore()
        v.text(v.word(i<3?'trial':'free'),0,263,37,paper,257)
      })
    }
    v.fade(ease(t,7.9,9.44),()=>v.mark(-159,259,467,59,ease(t,8.2,9.42),lemon))
    return
  }
  v.text((free?'11.20':'09.08')+'      /      '+v.word('forceLabel'),-636,-347,46,paper,1017,'left')
  v.text(v.word('preview'),636,-345,29,pale,185,'right')
  v.line(-636,-269,636,-269,'#657dbc',1.4)
  v.line(-636,244,636,244,'#657dbc',1.4)
  dye(v,t,!free)
  if(!free)v.fade(ease(t,2.55,3.22)*(1-ease(t,8,9.32)),()=>{
    for(let i=-1;i<=1;i++){
      const x=-626+151*ease(t,2.55,4.5),y=83*i
      v.line(x-97,y,x,y,gold,7)
      v.path([[x-21,y-15],[x,y],[x-21,y+15]],gold,6)
    }
  })
  v.text(v.word(free?'moving':'still'),-635,333,62,pale,524,'left')
  v.text(v.word(free?'free':t>9?'forcedBy':'trial'),631,333,64,gold,598,'right')
}

export function why(v,{local:t}){
  v.start(midnight)
  // A single fast rewind. The paper with the question is pinned to line 1.
  v.view(...pose(t,[[0,0,12548,1790],[1.1,0,12548,1520],[5.3,0,12548,1520],
    [6.23,0,10038,2974],[7.64,0,534,1810],[8.04,0,0,1520]]))
  v.line(-505,-1024,-505,13956,'#668bd1',2.4)
  v.text(v.word('lines'),-422,12289,51,pale,731,'left')
  v.text('17,374,215',0,12509,212,paper,1297)
  v.text(v.word('source'),0,12690,57,gold,1190)
  v.fade(ease(t,3.1,3.55),()=>v.text(v.word('passed'),0,12825,43,lemon,990))
  for(let i=0;i<264;i++){
    const h=457+43*i
    if(Math.abs(h-v.camera[1])>v.camera[2])continue
    v.text(2+i,-557,h,22,pale,126,'right','mono')
    const x=-437+i%4*52
    v.box(x,h,51,11,i%4?gold:pale)
    v.box(x+64,h,125+(i*47)%298,11,'#5483ba')
    v.box(x+510,h,158+(i*71)%228,11,pale)
  }
  v.text('1',-560,-23,61,lemon,111,'right','mono')
  v.text(v.word('teach'),-437,-23,81,paper,1095,'left')
  v.fade(ease(t,10.13,10.93),()=>{
    v.line(-437,105,558,105,'#678ac7',2)
    v.text(v.word('errorTerm'),-436,224,51,gold,1040,'left')
  })
}

// Count affine points of y² = x³ − x. The point at infinity is separate.
export function affine(p){
  const pts=[]
  for(let y=0;y<p;y++)for(let x=0;x<p;x++)if((y*y-x*x*x+x)%p===0)pts.push([x,y])
  return pts
}
export function pointTables(v,{local:t}){
  if(t<=4.3)return returnToPoints(v,t)
  v.start(blue)
  const wide=[0,0,1580]
  v.view(...pose(t,[[4.3,-462,0,485],[5.45,-462,0,816],[6.8,-462,0,816],[7.92,0,0,811],[9,0,0,811],
    [10.07,462,0,839],[11,462,0,839],[12.41,...wide],[14.4,...wide],[15.87,0,939,1735]]))
  for(const [i,p] of [3,5,7].entries()){
    v.fade(i===0?1:ease(t,i===1?6.91:9.14,i===1?7.61:9.97),()=>v.section(462*(i-1),0,0,()=>{
      const s=244/(p-1)
      v.grid(-122,-122,244,244,s,'#80a6e1',1.4)
      for(const [x,y] of affine(p))v.dot(x*s-122,122-y*s,10,lemon)
      v.text('p = '+p,0,-184,49,paper)
      v.text(affine(p).length+' + 1',0,181,45,pale)
    }))
  }
  v.text('y² = x³ − x       /       '+v.word('finite'),0,-327,39,pale,1263)
  v.text(v.word('infty'),0,302,39,paper,1000)
  v.text(v.word('arithmeticGeometry'),0,696,88,paper,1390)
  for(let i=0;i<8;i++){
    v.sheet((i-3.5)*164,951,141,193,i<4?paper:'#809ed0')
    v.lines((i-3.5)*164-48,904,97,8,14,soft,i)
  }
  v.text(v.word('records'),0,1181,51,lemon,1253)
}
