import {paper,pale,lemon,gold,navy,midnight,soft,blue,cobalt,rule,red,pose,ease,clamp,mix,tau} from './lens.mjs'

function seal(v,x,y,r){
  const g=v.g
  v.section(x,y,0,()=>{
    const shine=g.createLinearGradient(-r,-r,r,r)
    for(const [at,c] of [[0,'#b17f2d'],[.3,'#ffe8a4'],[.48,'#ecc66f'],[.67,'#dfa84c'],[1,'#855424']])shine.addColorStop(at,c)
    v.dot(0,r*.035,r,'#745021')
    v.dot(0,0,r,shine)
    for(const s of [.69,.73,.94,.97])v.dot(0,0,r*s,'#996f2d',1.3)
    for(let k=0;k<96;k++){
      const x=Math.cos(k*tau/96)*r,y=Math.sin(k*tau/96)*r
      const d=k%4?.877:.821
      v.line(x*.92,y*.92,x*d,y*d,'#9a702f',2)
    }
    const path=[]
    for(let i=0;i<=320;i++){
      const a=i*tau/320
      path.push([r*.265*(Math.sin(a)+1.5*Math.sin(2*a)),r*.265*(Math.cos(a)-1.5*Math.cos(2*a))])
    }
    v.path(path,'#936e36',r*.028)
  })
}

export function magazine(v,{id,local,short}){
  const first=id==='philadelphia',hall=id==='honors'
  // Arrive at Wang before the roll call. Leave the last name in view for the next voice.
  const t=first?local*(short?1.23:1.13):hall?local*1.16:local
  const lastName=local>=1.36
  const base=[0,0,1538],names=[1656,177,1400]
  const camera=first?pose(t,[[0,-115,35,3000,-.04],[1.65,...base],[4.61,...base],
    [6.3,766,-16,2270,.06],[7.86,1450,-282,971],[8.92,1450,-282,971],
    [10.04,1510,34,1110],[11.8,1510,34,1110],[14,...names]]):
    hall?pose(t,[[0,...names],[1.47,1615,276,1370],[2.64,1588,321,1230],[9.88,1588,321,1230],[12.28,3466,51,1810]]):
    pose(t,[[0,3466,51,1810],[2.12,3466,51,1561],[10.86,3466,51,1561]])
  v.start(midnight)
  v.view(...camera)
  v.section(-15,10,-.016,()=>{
    v.sheet(-50,25,1578,1848,'#e8e6d9')
    v.sheet(0,0,1568,1832)
    v.text(v.word('magazine'),-645,-263,41,soft,914,'left')
    v.line(-644,-199,637,-199,navy,4)
    v.text(v.word('tao'),-630,36,201,navy,722,'left')
    v.text(v.word('field'),-632,284,83,cobalt,636,'left')
    seal(v,377,83,220)
    v.lines(-631,444,578,11,28,rule,1)
    v.lines(59,444,578,11,28,rule,8)
  })
  v.line(843,-691,843,748,gold,3)
  v.line(853,-691,853,748,gold,1.2)
  v.text('2026',1065,-366,117,gold,318,'left')
  if(first)v.fade(1-ease(t,8.89,9.41),()=>v.text(v.word('venue'),1065,-234,59,pale,716,'left'))
  if(first)v.fade(1-ease(t,12.1,12.71),()=>v.text(v.word('field'),1065,-121,65,paper,722,'left'))
  const namesList=[v.word('hong'),v.word('deng'),'John Pardon','Jacob Tsimerman']
  for(const [i,label] of namesList.entries()){
    const h=i===0?134:i===1?87:72,y=[63,83,254,409][i]
    const x=i===1?1643:1056
    const lit=first?i===0:hall?i===(lastName?3:2):false
    v.text(label,x,y,h,lit?gold:paper,i===0?516:i===1?388:1138,'left')
  }
  if(first)v.line(1047,158,1047+337*ease(t,9.01,10.07),158,gold,6)
  if(hall)v.text(v.word(lastName?'signature':'knot'),1587,548,45,gold,924)
  v.line(2590,-582,2590,652,gold,3)
  v.text(v.word('ceremony'),3480,-272,54,gold,1121)
  for(const [i,[medal,person]] of [['abacus','Shayan Oveis Gharan'],['gauss','Yurii Nesterov'],['chern','Graeme Segal'],['leela','Hannah Fry']].entries()){
    const y=-104+i*146,active=!first&&!hall&&Math.min(3,Math.floor((t-1.47)/2))===i
    v.line(2864,y-72,4076,y-72,'#9fb7ff55',1.6)
    v.text(v.word(medal),2864,y,50,active?gold:pale,413,'left')
    v.text(person,4076,y,68,active?gold:paper,721,'right')
  }
}

function needle(v,t){
  const theta=.52+ease(t,0,6.25)*Math.PI
  const x=Math.cos(theta)*283,y=Math.sin(theta)*283
  v.dot(0,0,298,'#547ac8',2)
  for(let i=0;i<90;i++){
    const a=i*tau/90,r=i%5===0?316:307
    v.line(298*Math.cos(a),298*Math.sin(a),r*Math.cos(a),r*Math.sin(a),'#628cd0',2)
  }
  v.line(-x,-y,x,y,lemon,6)
  v.dot(-x,-y,11,paper);v.dot(x,y,11,paper)
}

export function kinetic(v,{id,local:t}){
  const again=id==='kakeya'
  const u=ease(t,5.85,8.42)
  v.start(midnight)
  v.view(...pose(t,again?[[0,308,0,1234],[2.51,0,0,1570]]:
    [[0,0,0,1600],[4.85,0,0,1600],[6.38,235,0,1071],[7.54,308,0,1000],[10.7,136,0,1660]]))
  v.fade(again?1:1-u,()=>{
    v.section(288,0,0,()=>needle(v,t))
    v.fade(again?ease(t,1.1,2.41):1-ease(t,4.86,5.3),()=>{
    v.text(again?'10.26    /    079':v.word('hong')+'   /   Joshua Zahl',-626,-195,43,pale,522,'left')
    v.text(again?(t<4?'3D':t<7?'4D':'n ≥ 2'):'3D',-626,0,231,paper,551,'left')
    v.text(v.word(again?'all':'motion'),-626,217,55,lemon,526,'left')
    })
  })
  if(again)return
  // The two ends of the needle split into particles. Their radii stay
  // constant until the wider lens takes over.
  const x=Math.cos(.52)*283,y=Math.sin(.52)*283
  v.fade(u,()=>{
    for(let j=0;j<136;j++){
      const k=j%2?1:-1
      const a=j*2.4+.23*t,r=39+Math.sqrt(j)*25
      v.dot(288+mix(x*k,Math.cos(a)*r,u),mix(y*k,Math.sin(a)*r,u),j%4?7:11,j%6?pale:lemon)
    }
    v.fade(ease(t,9.46,10.62),()=>{
    v.text(v.word('deng'),-516,-27,128,paper,450,'left')
    v.text(v.word('molecules'),-515,137,51,lemon,455,'left')
    })
  })
}
