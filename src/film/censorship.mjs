import {paper,pale,midnight,lemon,gold,ease,mix} from './lens.mjs'

const captions={
  fixed:['One fixed set of initial data','固定一组初始数据'],
  vacuum:['Einstein’s vacuum equations','爱因斯坦真空方程'],
  reach:['How far can we predict?','方程能推算到哪里？'],
  region:['The region fixed by the data','初值唯一确定的时空区域'],
  horizon:['Cauchy horizon','柯西视界'],
  conjecture:['Conjecture for generic data','对一般初值，猜想预言'],
  stop:['No smooth extension','时空无法再光滑延拓'],
  report:['The manuscript reports','新稿称'],
  extensions:['A continuum of smooth extensions','有无穷多种不同的光滑延拓'],
  observer:['One observer in free fall','一位自由落体观测者'],
  tidal:['Tidal force along one axis','沿同一方向测潮汐力'],
  compare:['Same observer in extensions A and B','在两种延拓中比较同一位观测者'],
  match:['All derivatives agree at the crossing','越过视界时，连各阶导数也相同'],
  differ:['Different readings beyond the horizon','越过视界后，读数有了差别'],
  time:['Time','时间']
}
const sky='#76ddff'
const width=620
const curve=(a,b,at,n=72)=>Array.from({length:n+1},(_,i)=>at(mix(a,b,i/n)))

// A drawing of two readings, in arbitrary units. The difference is flat at
// the crossing. No measurement of any finite derivative can tell A from B.
function reading(time){
  return 80*Math.sin(5.7*time)+28*Math.sin(3.6*time)
}
export function tidalReadings(time,change=0){
  const common=reading(time)-change*26*Math.cos(7*time-1)
  const gap=time>0?Math.exp(.35*(1-1/time)):0
  return [common+200*gap,common-110*gap]
}

// Project a strip of the development. The initial slice and the horizon
// stay put as the eye follows one observer from the mesh to the chart.
function field(s,z){
  const bend=-(1-.52*z*z)*reading(s)
  return [width*s+42*z*Math.sin(Math.PI*s),(188+16*Math.cos(4*s))*z+bend]
}
function strip(v,from,to,extension){
  if(to<=from)return
  const line=z=>curve(from,to,s=>field(s,z))
  const slice=s=>curve(-1,1,z=>field(s,z),24)
  const fill=v.g.createLinearGradient(width*from,0,width*to,0)
  fill.addColorStop(0,extension?'#14659c':'#112f73')
  fill.addColorStop(.55,extension?'#103866':'#164ab7')
  fill.addColorStop(1,extension?'#0b2449':'#113c8e')
  v.path([...line(-1),...slice(to),...line(1).reverse()],null,0,fill)
  for(let i=1;i<14*(to-from);i++){
    const s=from+i/14
    v.path(slice(s),'#a2d4ff69',2)
  }
  for(let j=-8;j<=8;j++)v.path(line(j/8),j%4?'#b1ddff80':'#cbe6ffce',j%4?2:3)
  v.path(slice(to),extension?sky:pale,4)
}
function marker(v,x,y,ink){
  v.dot(x,y,34,ink+'3a')
  v.dot(x,y,20,midnight)
  v.dot(x,y,14,ink)
}
function spacetime(v,t){
  const reach=ease(t,4.2,9.7), continuation=ease(t,19.3,23.7)
  strip(v,-1,reach-1,false)
  strip(v,0,continuation,true)
  v.line(...field(-1,-1),...field(-1,1),lemon,6)
  for(let i=-8;i<=8;i+=2){
    const [x,y]=field(-1,i/8)
    v.dot(x,y,12,lemon)
    v.dot(x,y,5,midnight)
  }
  v.fade(1-ease(t,3.9,4.65),()=>{
    v.text('Ric(g) = 0',44,0,204,paper,1090,'center','italic')
  })
  v.fade(ease(t,5.2,6.3)*(1-ease(t,12.8,13.6)),()=>{
    v.text('?',310,0,260,lemon)
  })
}

function axes(v,label){
  for(let i=-9;i<=9;i++)v.line(i*62,-235,i*62,230,'#355482',2)
  for(let i=-3;i<=3;i++)v.line(-width,i*62,width,i*62,'#355482',2)
  v.path([[-width,-235],[-width,235],[662,235]],pale,4)
  v.path([[641,221],[662,235],[641,249]],pale,5)
  v.text(label('time'),677,288,49,pale,164,'right')
}

// Two proposed extensions are compared on a single proper-time axis.
// Keep the common trace until the crossing. The coloured lines measure
// a tidal component in the observer's frame, not paths through space.
function comparison(v,t){
  const end=ease(t,25,36)-1+.82*ease(t,39.5,44.3)
  const trace=(s,i)=>[width*s,-tidalReadings(s)[i]]
  const separate=ease(end,.1,.19)
  const common=curve(-1,Math.min(0,end),s=>trace(s,0))
  v.path(common,paper,10)
  if(end>0){
    for(const [i,ink] of [lemon,sky].entries()){
      const path=curve(0,end,s=>trace(s,i))
      v.path(path,ink,10)
      const [x,y]=path.at(-1)
      v.fade(separate,()=>marker(v,x,y,ink))
      v.fade(ease(end,.25,.48),()=>v.text(i?'B':'A',x+82,y,82,ink))
    }
    v.fade(ease(end,.05,.1),()=>v.dot(...common.at(-1),12,paper))
  }
  v.fade(1-separate,()=>marker(v,...trace(end,0),lemon))
}

// Both cuts pass through the same poses at the snapshot, horizon and split.
const fullPoses=[[10.5,0],[19.3,10],[22.4,19],[24,25],[25.3,31],[26.6,39.5],[28.5,45]]
const shortPoses=[[8.2,0],[15,10],[17,19],[18.6,25],[19.8,31],[21,39.5],[22.6,45]]
function diagramTime(local,short){
  const poses=short?shortPoses:fullPoses
  if(local<=poses[0][0])return 0
  for(let i=1;i<poses.length;i++){
    const [end,b]=poses[i]
    if(local<=end){
      const [start,a]=poses[i-1]
      return mix(a,b,(local-start)/(end-start))
    }
  }
  return 45
}
function diagram(v,local,short){
  const t=diagramTime(local,short)
  const label=id=>captions[id][v.en?0:1]
  const title=id=>v.text(label(id),-690,-340,76,paper,1120,'left')
  const line=(id,ink=lemon)=>v.text(label(id),0,350,74,ink,1400)
  v.text(v.word('schematic'),696,-340,50,pale,213,'right')
  const chart=ease(t,30.5,31.5)
  v.fade(1-chart,()=>spacetime(v,t))
  v.fade(chart,()=>axes(v,label))
  v.fade(ease(t,9.25,10.3),()=>{
    for(let j=-9;j<=9;j++)v.line(0,j*29-9,0,j*29+9,gold,6)
  })
  if(t>=25)comparison(v,t)
  if(t<8){
    title('fixed')
    line(t<4.5?'vacuum':'reach')
  }else if(t<13.5){
    title('region')
    v.fade(ease(t,9.5,10.3),()=>line('horizon',gold))
  }else if(t<19){
    title('conjecture')
    line('stop')
  }else if(t<25||short&&t<31){
    title('report')
    line('extensions')
  }else if(t<31){
    title('observer')
    line('horizon',gold)
  }else{
    title('tidal')
    if(t<36)line('compare',pale)
    else if(t<40.9)line('match',gold)
    else line('differ')
  }
}

// The essay begins after the diagrams. A single line recalls the earlier
// trace, then falls away as the exposure lengthens over the hills.
function grain(i){
  const n=Math.sin(i*73.89+34.72)*5198.59
  return n-Math.floor(n)
}
const stars=Array.from({length:164},(_,i)=>{
  const x=i?2040*grain(4*i)-1020:524
  const y=i?710*grain(4*i+1)-540:-126
  const size=i?1.3+4.6*grain(4*i+2)**4:7
  return {x,y,size,ink:i%11?pale:gold}
})
function starlight(v,exposure){
  const blue=v.g.createLinearGradient(0,-450,0,220)
  blue.addColorStop(0,'#030f2b')
  blue.addColorStop(.6,'#112c61')
  blue.addColorStop(.86,'#416692')
  blue.addColorStop(1,'#e4b685')
  v.box(-800,-450,1600,680,blue)
  // A long exposure about one fixed pole. At the last instant each star
  // occupies only its own point again.
  const rotations=exposure>0?curve(-.24*exposure,.24*exposure,a=>[Math.cos(a),Math.sin(a)],20):null
  for(const {x,y,size,ink} of stars){
    if(rotations){
      const arc=rotations.map(([c,s])=>[x*c-(y-590)*s,590+x*s+(y-590)*c])
      v.fade(.38*exposure,()=>v.path(arc,ink,Math.max(1.9,size*.88)))
    }
    v.fade(Math.min(1,size*.24)*(1-.57*exposure),()=>v.dot(x,y,size,ink))
  }
}
const ridges=Array.from({length:3},(_,j)=>curve(-800,800,x=>{
  const s=x/800
  const slope=Math.abs(s-.12*Math.sin(j*5))**1.4
  const crest=64*Math.sin(s*6+j*2)+28*Math.sin(s*15+j)+9*Math.sin(s*34)+5*grain(x)
  return [x,132+34*j-(155-26*j)*slope+crest*(.39+slope*.69)]
},320))
function landscape(v,light){
  for(const [j,edge] of ridges.entries()){
    v.path([...edge,[800,240],[-800,240]],null,0,['#294975','#142e57','#061834'][j])
    v.path(edge,['#96b4da','#42618c','#224571'][j],1.5)
  }
  const water=v.g.createLinearGradient(0,210,0,450)
  water.addColorStop(0,'#365581')
  water.addColorStop(1,'#061431')
  v.box(-800,210,1600,240,water)
  for(let i=0;i<145;i++){
    const x=1600*grain(i)-800,y=210+240*grain(i+140)
    v.line(x,y,x+12+108*grain(i+315),y,'#91c6ff36',2)
  }
  // The reflection takes the place of the old vertical horizon.
  for(let i=0;i<35;i++){
    const depth=i/35
    const y=215+245*depth**1.4
    const x=(grain(310+i)-.5)*(16+152*depth)
    const half=(.23+grain(610+i))*(8+56*depth)
    v.fade(light*(1-depth)*(.4+.6*grain(518+i)),()=>v.line(x-half,y,x+half,y,gold,4+3*depth))
  }
}

function night(v,local,short){
  const elapsed=local-(short?24.8:31.2)
  const stroke=ease(elapsed,0,short?2.8:3.3)
  const reveal=ease(elapsed,short?1:1.4,short?3:3.6)
  const widen=ease(elapsed,short?2.8:3.3,short?7:7.8)
  const present=ease(elapsed,short?7:7.8,short?10.8:11.8)
  const exposure=widen*(1-present)
  starlight(v,exposure)
  landscape(v,reveal*(.35+.65*present))

  const erase=ease(elapsed,short?3:3.6,short?5:5.8)
  v.fade(1-erase,()=>{
    const ink=curve(erase-1,stroke-1,s=>[820*s,-.72*reading(s)])
    v.path(ink,gold,4)
    v.dot(...ink.at(-1),9,paper)
  })
  v.fade(reveal,()=>{
    const size=11+7*present
    const glow=v.g.createRadialGradient(0,0,0,0,0,150+100*present)
    glow.addColorStop(0,'#ffe9ba99')
    glow.addColorStop(.25,'#ffcf7933')
    glow.addColorStop(1,'#ffcf7900')
    v.box(-260,-260,520,520,glow)
    v.path([[-3*size,0],[-size/2,-size/2],[0,-5*size],[size/2,-size/2],
      [3*size,0],[size/2,size/2],[0,5*size],[-size/2,size/2]],null,0,gold)
    v.dot(0,0,size,paper)
  })
}

export function censorship(v,local,short){
  v.start(midnight)
  // Let the trails of all the stars settle into one frozen instant.
  const snapshot=short?8.2:10.5
  const enter=ease(local,snapshot-1,snapshot)
  v.fade(1-enter,()=>{
    starlight(v,1-ease(local,0,snapshot-1.7))
    landscape(v,0)
  })
  const leave=short?ease(local,23.6,24.8):ease(local,29.8,31.2)
  v.fade(enter*(1-leave),()=>diagram(v,local,short))
  v.fade(leave,()=>night(v,local,short))
}
