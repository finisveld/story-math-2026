import {blue,navy,pale,paper,lemon,red,clamp,mix,ease,pose} from './lens.mjs'

const side=420,h=Math.sqrt(3)*side/2,cy=210-h/2
export function hinge(t){
  const bend=.61*ease(t,5.65,8.28)-.19*ease(t,8.9,10.11)+.39*ease(t,11.62,13.2)+.19*ease(t,14.03,15.12)
  const dx=side*Math.sin(bend*Math.PI/6),dy=-side*Math.cos(bend*Math.PI/6)
  return [[-315,210],[105,210],[105+dx,210+dy],[-315+dx,210+dy]]
}
function field(v,t){
  if(t<=17.84||t>=28.69)return
  const radius=1.2+16*ease(t,18,25.2)
  const alpha=ease(t,17.84,19.5)*(1-ease(t,25.35,28.69))
  const g=v.g
  const max=Math.ceil(radius*1.5)
  const xy=(i,j)=>[105+side*(i+j/2),210-h*j]
  const w=Math.max(1.25*v.pixel,2.1)
  v.fade(alpha,()=>{
    const points=[]
    g.beginPath()
    for(let i=-max;i<=max;i++)for(let j=-max;j<=max;j++){
      const [x,y]=xy(i,j),dist=Math.hypot(x,y-cy)/side
      if(dist>radius)continue
      points.push([x,y])
      for(const [u,r] of [[1,0],[0,1],[-1,1]]){
        const [X,Y]=xy(i+u,j+r)
        if(Math.hypot(X,Y-cy)/side>radius+.68)continue
        const f=clamp((radius-dist)*1.45)
        g.moveTo(x,y);g.lineTo(mix(x,X,f),mix(y,Y,f))
      }
    }
    g.lineWidth=w;g.strokeStyle='#a4c6ff8c';g.stroke()
    g.beginPath()
    for(const [x,y] of points){
      const r=Math.max(4,2.65*v.pixel)
      g.moveTo(x+r,y);g.arc(x,y,r,0,Math.PI*2)
    }
    g.fillStyle=pale;g.fill()
  })
}

function construction(v,t,back=false){
  v.start(blue)
  const [A,B,C,D]=hinge(t)
  const camera=pose(t,[
    [0,-411,210,856],[.56,-411,210,856],[1.68,-105,210,1260],[2.74,-105,0,1476],
    [5.24,-105,0,1476],[8.39,-45,29,1250],[11.7,-45,29,1250],[14.06,0,cy,1150],
    [15.34,0,cy,1070],[16.51,0,cy,1070],[17.85,-105,210-h,321,-.18],
    [18.18,-105,210-h,321,-.18],[19.3,0,cy,1620,0],[21,0,cy,2770,.1],
    [24.64,0,cy,10100,.15],[25.41,0,cy,10100,.15],
    [28.82,0,cy,1600,-Math.PI/3],[34.76,0,cy,1600,-Math.PI/3]
  ])
  v.view(...camera)
  const thin=Math.max(3,1.75*v.pixel)
  const ink=ease(t,14.95,15.17)
  v.fade((1-ease(t,15.86,18.16))*.18,()=>{
    v.grid(-1785,-1680,3360,3360,84,pale,.85)
  })
  field(v,t)
  v.fade(1-ease(t,19,22),()=>{
    const points=[A,B,C,D]
    for(let i=0;i<4;i++){
      const [x,y]=points[i],[X,Y]=points[(i+1)%4],u=ease(t,3.35+i*.44,3.78+i*.44)
      if(u>0)v.line(x,y,mix(x,X,u),mix(y,Y,u),paper,thin)
    }
    if(t>8.2&&t<14.98){
      v.fade(.58*ease(t,8.21,8.8)*(1-ease(t,13.9,14.95)),()=>{
        const d=Math.atan2(D[1]-B[1],D[0]-B[0]),g=v.g
        g.save();g.setLineDash([5,9]);g.beginPath()
        g.arc(...B,side,d-.32,d+.32);g.strokeStyle=lemon;g.lineWidth=2.4;g.stroke();g.restore()
      })
    }
    points.forEach(([x,y],i)=>{
      const k=i?ease(t,.27+i*.52,.55+i*.52):1
      v.dot(x,y,10*k,paper)
      if(i===0)v.dot(x,y,16*(1-ease(t,1.08,2.3)),pale,1.4)
    })
    v.fade(1-ease(t,6,7.4),()=>{
      v.fade(ease(t,2.83,3.53),()=>v.text('1',-105,263,48,lemon))
      v.text(v.word('demo'),-105,-302,30,pale,450)
    })
    v.fade(ease(t,9.28,10.08)*(1-ease(t,13.44,14.37)),()=>{
      v.text(v.word('five'),-62,308,40,lemon,460)
    })
  })
  v.fade(ease(t,4.99,5.4)*(1-ease(t,16.55,17.03)),()=>{
    v.text(ink===1?'5':'4',-487,0,130,ink===1?lemon:paper)
  })
  if(ink>0){
    const width=Math.max(6.5,v.pixel*6.7)
    v.line(...B,mix(B[0],D[0],ink),mix(B[1],D[1],ink),lemon,width)
    for(const [x,y] of [D,B])v.dot(x,y,Math.max(9,5*v.pixel),lemon)
  }
  // Travel on the diagonal, then keep the same segment at the center of
  // the lattice. Its two endpoints become the ends of the eighty-year line.
  v.view()
  v.fade(ease(t,18.96,19.48)*(1-ease(t,24.92,25.58)),()=>{
    v.box(-533,287,1066,111,'#0b2d8bdf')
    v.text(v.word('net'),0,342,38,paper,1008)
  })
  v.fade((back?0:1)*ease(t,25.36,25.94)*(1-ease(t,28.18,28.81)),()=>{
    v.text(v.word('sets'),0,-295,57,lemon,1295)
  })
  v.fade(ease(t,28.21,29.22),()=>{
    for(const sign of [-1,1])v.text(sign===1?'2026':'1946',sign*449,0,191,paper,393)
    v.text(v.word('distance'),0,-206,51,pale,700)
    v.fade(ease(t,29.45,30.25),()=>v.text(v.word('limit'),0,214,43,lemon,1140))
  })
}
export function distance(v,{time:t,id,local}){
  if(id!=='unit-reveal')return construction(v,t)
  v.start(paper)
  const w=1+.125*(1-ease(local,0,.26))
  v.text(v.word('chance'),0,0,249*w,red,1280*w,'center','bold')
  v.fade(ease(local,2.04,2.7),()=>{
    v.line(-492,211,492,211,navy,1.1)
    v.text(v.word('newUse'),0,288,48,navy,1200)
  })
}
export function returnToPoints(v,t){
  // December retraces May's physical camera path in reverse.
  construction(v,28.12-10.01*ease(t,.62,4.22),true)
}
