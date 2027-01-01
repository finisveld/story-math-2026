import {clamp,cobalt,ease,gold,lemon,midnight,mix,navy,pale,paper,red,rule,soft,tau} from './lens.mjs'

const captions={
  round:['Example · Unit sphere','单位球面示例'],
  speed:['Wave speed 1','波速为 1'],
  frequency:['Frequency (ω)','角频率 ω'],
  modes:['Modes','振动模式数'],
  flex:['The square can flex','正方形能变形'],
  rigid:['A rigid tetrahedron','四面体形状固定'],
  route:['One walk','一种走法'],
  steps:['steps','步'],
  distance:['Straight-line distance','直线距离'],
  roads:['Three colours','三种颜色'],
  sides:['First five side lengths','前五种边长'],
  largest:['Largest side in this example','这个例子的最大边长'],
  globe:['2D analogy','二维类比'],
  arc:['Pole to pole','从北极到南极'],
  diameter:['Diameter','直径'],
  standard:['Round metric','标准圆度量'],
  choose:['For any ε > 0','任取 ε > 0'],
  path:['One path','一种走法'],
  start:['Start','起点'],
  back:['6 leads back to the start','走 6 就回到了起点'],
  tile:['One tile · Example','拼片示例'],
  slide:['Slide both pieces','两块一起平移'],
  pattern:['Wallpaper example','墙纸示例'],
  periods:['Two directions repeat','两个方向都能对齐'],
  period:['Only horizontal repeats','只有横向能对齐']
}

const sample=(n,point)=>Array.from({length:n+1},(_,i)=>point(i/n))

// A front view along the equator. The same parallels and meridians return
// on the globe, where the highlighted journey is a great semicircle.
function sphere(v,r,ink,displacement=0){
  const project=(a,lng)=>{
    const z=Math.cos(a),scale=r*(1+displacement*(3*z*z-1)/2)
    return [scale*Math.sin(a)*Math.sin(lng),-scale*z]
  }
  for(let i=1;i<12;i++){
    const a=Math.PI*i/12
    v.line(...project(a,-tau/4),...project(a,tau/4),ink,3)
  }
  for(let i=-6;i<=6;i++){
    v.path(sample(60,u=>project(Math.PI*u,i*tau/24)),ink,Math.abs(i)===6?6:3)
  }
}

// First three nonzero angular frequencies at unit wave speed. Spherical
// harmonics of degree l have -l ≤ m ≤ l. https://dlmf.nist.gov/14.30
function spectrum(v,t,word){
  v.start(midnight)
  const wave=.12*Math.sin(tau*t*.82)*(1-ease(t,4,6))
  v.section(-399,0,-.32,()=>sphere(v,282,pale,wave))
  v.text(word('round'),-397,349,67,pale,638)
  v.text(word('frequency'),-23,-314,63,paper,377,'left')
  v.text(word('modes'),477,-314,63,paper,347)
  v.line(-25,-238,684,-238,pale,3)
  for(const l of [1,2,3]){
    const y=l*155-278,at=l*1.38-.91
    const ink=l===2?lemon:pale
    v.fade(ease(t,at,at+.44),()=>{
      v.path([[18,y],[31,y-11],[51,y+38],[74,y-43],[l===3?179:134,y-43]],ink,5)
      v.text(String(l*(l+1)),80,y+5,92,ink,120,'left')
      for(let j=-l;j<=l;j++){
        const p=at+.07*(j+l)
        v.dot(477+59*j,y,20*ease(t,p,p+.44),ink)
      }
    })
  }
  v.fade(ease(t,5.24,5.75),()=>v.text(word('speed'),364,342,67,pale,615))
}

// Keep the two lower pins in place and swing both side rods through the
// same angle. The faint square is the initial position at May's desk.
export function fourRods(t){
  const a=.56*ease(t,.35,2.62)-.72*ease(t,2.72,4.33)+.55*ease(t,4.49,6.71)
  const x=422*Math.sin(a),y=179-422*Math.cos(a)
  return [[-668,179],[-246,179],[-246+x,y],[-668+x,y]]
}
function frame(v,t,word){
  v.start(paper)
  const corners=fourRods(t)
  v.border(-668,-243,422,422,rule,5)
  v.path([...corners,corners[0]],cobalt,16)
  for(const pin of corners)v.dot(...pin,30,navy)
  v.text(word('flex'),-417,331,67,cobalt,666)
  v.fade(ease(t,2.35,3.41),()=>{
    // A tetrahedron. Draw the base edge behind the front leg first.
    const top=[363,-337],left=[76,78],right=[677,53],front=[431,209]
    v.path([top,left,right,top],soft,14)
    v.line(...front,...top,paper,36)
    for(const pin of [top,left,right])v.line(...front,...pin,cobalt,16)
    for(const pin of [top,left,right,front])v.dot(...pin,30,navy)
    v.text(word('rigid'),376,331,67,cobalt,671)
  })
}

// A single 100-step example. The endpoints are two lattice units apart.
const turns='LUUUULDLDRDDLLLLLLUURULUUUUURRRRRDRURRDDRRULURRRDDDRURDRUULLURRRRRDDDDDDDDLLUULDDLUUURULLDLDRDDLULDL'
export const walk=[[8,8]]
for(const step of turns){
  const [x,y]=walk.at(-1)
  const [dx,dy]={L:[-1,0],R:[1,0],U:[0,-1],D:[0,1]}[step]
  walk.push([x+dx,y+dy])
}

function lattice(v,t,word){
  v.start(paper)
  const length=walk.length-1,step=length*clamp((t-.25)/4.12),n=Math.floor(step)
  const xy=([x,y])=>[(x-9)*73,(y-4)*73-55]
  const path=walk.slice(0,n+1).map(xy)
  if(n<length)path.push(path.at(-1).map((x,j)=>mix(x,xy(walk[n+1])[j],step-n)))
  v.grid(-657,-347,1314,584,73,rule,2)
  v.path(path,cobalt,14)
  for(const p of path)v.dot(...p,10,cobalt)
  v.dot(...path[0],23,navy)
  v.dot(...path.at(-1),24,red)
  v.text(word('route'),-683,346,65,soft,336,'left')
  v.text(n+' '+word('steps'),-191,346,80,cobalt,320)
  const ruler=ease(t,4.46,5.39)
  v.line(-73,237,-73+146*ruler,237,red,16)
  v.fade(ruler,()=>{
    v.dot(0,237,8,paper)
    v.text(word('distance'),597,346,65,navy,528,'right')
    v.text('2',696,346,94,red,100,'right')
  })
}

// In this plane K4, the edges opposite one another share a colour.
// The numbers also distinguish the inks in monochrome.
export const roads=[[0,1],[0,2],[0,3],[2,3],[1,3],[1,2]]
function colouring(v,t,word){
  v.start(paper)
  const points=[[0,-22],[0,-326],[-518,248],[518,248]]
  const offsets=[[71,0],[35,55],[-35,55],[0,71],[60,-45],[-60,-45]]
  const spokes=ease(t,5,5.56)
  for(const [i,[from,to]] of roads.entries()){
    const a=points[from],b=points[to],j=i%3
    const ink=[cobalt,red,'#007064'][j]
    // The outer triangle needs a third colour even though each vertex
    // has degree two. At the second caption it becomes a 3-regular graph.
    const at=i<3?5.49+j*1.02:.44+j*1.36
    const p=ease(t,at,at+.96)
    v.fade(i<3?spokes:1,()=>v.line(...a,...b,rule,12))
    v.line(...a,...a.map((x,k)=>mix(x,b[k],p)),ink,21)
    v.fade(p,()=>{
      const [x,y]=offsets[i]
      v.text(String(j+1),x+(a[0]+b[0])/2,y+(a[1]+b[1])/2,80,ink)
    })
  }
  for(const [i,pin] of points.entries())v.dot(...pin,i?31:31*spokes,navy)
  v.text(t<5?'r = 2':'r = 3',-682,-307,88,navy,331,'left','italic')
  v.fade(ease(t,3.98,4.47),()=>v.text(word('roads'),682,-307,70,navy,483,'right'))
}

function squares(v,t,word){
  v.start(paper)
  v.text(word('sides'),-679,-333,67,soft,747,'left')
  v.line(-689,84,690,84,navy,4)
  let x=-669
  for(let n=1;n<=5;n++){
    const s=n*72,p=ease(t,.63*n-.42,.63*n+.26)
    const y=84-s-58*(1-p)
    v.fade(p,()=>{
      v.box(x,y,s,s,cobalt)
      v.grid(x,y,s,s,72,pale,3)
      v.text(String(n),x+s/2,154,74,navy)
    })
    x+=s+36
  }
  v.fade(ease(t,3.47,4.13),()=>v.text('…',673,28,86,cobalt))
  // Square count only. We never draw a rectangle purporting to be a tiling.
  v.fade(ease(t,5.4,6.21),()=>{
    v.text(word('largest'),-675,315,68,navy,618,'left')
    v.text('n = 3 × 2',12,315,100,cobalt,368,'left','italic')
    v.text('2 000 000',389,262,66,cobalt,316,'left')
  })
}

function fourSphere(v,t,word){
  v.start(midnight)
  const route=ease(t,.58,4.7),four=ease(t,6.79,7.64)
  const x=mix(-270,-428,four)
  // A flat map of one hemisphere is only the introductory S² analogy.
  // Its radius never changes. The four-sphere has a separate metric ledger.
  v.text(word('globe')+'   S²',x,-357,69,pale,682)
  v.section(x,0,0,()=>{
    sphere(v,258,'#6b91c4')
    v.line(-258,0,0,0,paper,7)
    v.dot(0,0,13,paper)
    v.dot(-126,-46,39,midnight)
    v.text('1',-126,-46,76,paper)
    const journey=sample(90,u=>{
      const a=Math.PI*u*route
      return [209*Math.sin(a),-258*Math.cos(a)]
    })
    v.path(journey,lemon,15)
    v.dot(0,-258,22,lemon)
    v.dot(...journey.at(-1),21,gold)
  })
  v.fade(1-ease(four,0,.45),()=>{
    v.text(word('arc'),372,-95,80,pale,553)
    v.text(route===1?'π':'?',372,96,209,lemon)
  })
  v.fade(ease(four,.55,1),()=>{
    v.text(word('arc')+'   π',x,356,68,lemon,634)
    v.text('S⁴',48,-343,111,paper,161,'left','italic')
    v.text('Ric(g) = 3g',469,-343,94,gold,503)
    v.line(48,-226,710,-226,pale,3)
    v.text(word('diameter'),378,-145,70,pale,601)
    v.text(word('standard'),49,-9,66,paper,420,'left')
    v.text('π',663,-9,99,paper)
    v.fade(ease(t,10,10.72),()=>{
      const bound=t<12.5?'1':t<14.5?'0.01':'ε'
      v.text('∃ g,  diam(g) < '+bound,376,284,101,lemon,711)
    })
    v.fade(ease(t,14.53,15.28),()=>v.text(word('choose'),376,132,74,pale,665))
  })
}

// The first three edges form the highlighted path. Taking edge 6 next
// would reuse its first vertex.
export const edges=[[0,1,1],[1,2,3],[2,3,5],[0,2,2],[1,3,4],[3,0,6]]
function ascending(v,t,word){
  v.start(paper)
  const points=[[-507,165],[-507,-209],[507,-209],[507,165]]
  const offsets=[[-89,0],[0,-88],[89,0],[-225,11],[225,11],[0,66]]
  const finish=ease(t,5.39,6.3)
  v.text(word('path'),-669,-351,61,soft,405,'left')
  v.text(word('start'),-665,243,61,navy,258,'left')
  for(const [i,[from,to,label]] of edges.entries()){
    const a=points[from],b=points[to],p=i<3?ease(t,.71+i*1.53,1.94+i*1.53):0
    const [x,y]=offsets[i]
    v.line(...a,...b,rule,9)
    v.text(String(label),x+(a[0]+b[0])/2,y+(a[1]+b[1])/2,83,p===1?cobalt:soft)
    if(!p)continue
    v.line(...a,...a.map((x,k)=>mix(x,b[k],p)),cobalt,19)
    const half=a.map((x,k)=>(x+b[k])/2)
    v.fade(p,()=>v.section(...half,Math.atan2(b[1]-a[1],b[0]-a[0]),()=>{
      v.path([[-31,-30],[9,0],[-31,30]],cobalt,16)
    }))
    v.fade(p,()=>{
      if(i)v.text('<',239+162*i,-348,72,cobalt)
      v.text(String(label),320+162*i,-348,79,cobalt)
    })
  }
  for(const pin of points)v.dot(...pin,28,navy)
  v.fade(finish,()=>{
    v.line(-37,268,35,192,red,9)
    v.dot(...points[0],45,red,7)
    v.text(word('back'),0,351,65,red,1250)
  })
}

// A wallpaper study of periods, independent of the paper's actual tile.
// The row offsets tend to different limits in opposite directions. Their
// first differences cannot repeat with any nonzero integer row shift.
export function offset(row){
  return Math.atan(row)/Math.PI
}
// For the example, translate [0,1] and [4,6] as one disconnected tile.
// Modulo the repeat distance 3 they cover [0,3] exactly once.
export const parts=[[0,1],[4,6]]
function wallpaper(v,t,word){
  v.start(midnight)
  const stagger=ease(t,5.14,7.68),pitch=363,h=136
  const slide=ease(t,.56,1.84),cover=ease(t,1.96,2.84)
  function tile(column,row,highlight){
    const start=pitch*(column+stagger*offset(row)-.5),y=row*h+60
    for(const [a,b] of parts){
      const x=start+a*pitch/3,w=(b-a)*pitch/3
      if(x+w < -800||x>800)continue
      v.box(x,y-h/2,w,h,highlight?gold:a?'#194580':'#2768aa')
      v.border(x,y-h/2,w,h,midnight,7)
      const c=x+w/2,ink=highlight?midnight:pale
      if(a)v.path([[c-58,y],[c,y-38],[c+58,y],[c,y+38],[c-58,y]],ink,6)
      else v.dot(c,y,18,ink)
    }
  }
  v.fade(1-ease(cover,0,.45),()=>{
    v.text(word('tile'),-683,-357,67,pale,628,'left')
    v.text(word('slide'),686,-357,68,lemon,684,'right')
  })
  v.fade(ease(cover,.55,1),()=>v.text(word('pattern'),-683,-357,67,pale,628,'left'))
  v.fade(1-cover,()=>tile(slide-1,0,true))
  v.fade(cover,()=>{
    for(let j=-2;j<=2;j++)for(let i=-5;i<=3;i++)tile(i,j,false)
  })
  const right=ease(t,2.76,3.52),up=ease(t,3.58,4.41)
  v.section(-pitch/2,60,0,()=>{
    for(const [angle,length,p,ink] of [[0,pitch,right,lemon],[-Math.PI/2,h*2,up,gold]]){
      v.section(0,0,angle,()=>v.fade(p,()=>{
        const arrow=[[length*p-36,-25],[length*p,0],[length*p-36,25]]
        v.line(0,0,length*p,0,midnight,27)
        v.path(arrow,midnight,28)
        v.line(0,0,length*p,0,ink,12)
        v.fade(angle?1-stagger:1,()=>v.path(arrow,ink,13))
      }))
    }
    v.dot(0,0,23*cover,lemon)
    v.fade(stagger,()=>{
      v.line(-37,-2*h-37,37,-2*h+37,gold,14)
      v.line(37,-2*h-37,-37,-2*h+37,gold,14)
    })
  })
  v.fade(up*(1-ease(stagger,0,.4)),()=>v.text(word('periods'),686,-357,68,lemon,684,'right'))
  v.fade(ease(stagger,.6,1),()=>v.text(word('period'),686,-357,68,lemon,684,'right'))
}

const scenes={
  'last-a':spectrum,'last-b':frame,'last-c':lattice,'last-d':colouring,
  'last-e':squares,'last-f':fourSphere,'last-g':ascending,'last-h':wallpaper
}
export function yearEnd(v,{id,local}){
  scenes[id](v,local,key=>captions[key][+!v.en])
}
