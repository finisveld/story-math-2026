import {paper,navy,midnight,pale,soft,rule,red,gold,cobalt,lemon,ease,mix,tau} from './lens.mjs'

// Axial coordinates, hexagon side 0.45 units. Same-colour centres are at
// least sqrt(21) sides apart. Both the diameter and the gap matter here.
export const side=.45
export const colour=(q,r)=>((q+3*r)%7+7)%7
const pigments=['#164caf','#d79626','#07816b','#ac3e59','#7453ab','#007a99','#c96238']
function tiling(v){
  const scale=370, radius=side*scale
  for(let r=-2;r<=2;r++)for(let q=-4;q<=4;q++){
    const x=(q+r/2)*Math.sqrt(3)*radius,y=r*1.5*radius
    if(Math.abs(x)>970)continue
    const index=colour(q,r)
    const corners=Array.from({length:6},(_,i)=>{
      const a=(i+.5)*tau/6
      return [x+radius*Math.cos(a),y+radius*Math.sin(a)]
    })
    v.path(corners,paper,5,pigments[index])
    v.text(String(index+1),x,y-55,55,paper)
  }
}
function seven(v,t,short){
  const stamp=short?2.45:4.65, answer=short?6.24:10.91
  v.start(paper)
  if(t<stamp){
    const p=ease(t,.36,stamp-.86)
    v.line(-650,-214,650,-214,navy,3)
    v.text('12.31    /    22:34 UTC',-650,-311,57,cobalt,764,'left')
    v.text('OpenAI   /   math',650,-311,54,soft,543,'right')
    v.text(String(764+Math.round(57*p)),0,0,344,navy)
    v.fade(ease(p,.56,1),()=>v.text(v.word('added'),0,306,89,cobalt,1300))
    return
  }
  const h=ease(t,answer,answer+.49)
  v.fade(h,()=>tiling(v))
  v.fade(1-h,()=>{
    v.text('5',-360,-260,144,soft)
    v.line(-419,-206,-304,-311,red,12)
    v.text('6',0,-260,144,navy)
    v.line(-60,-206,-60+120*ease(t,answer-.69,answer-.31),-206-105*ease(t,answer-.69,answer-.31),red,12)
    v.text('?',360,-260,144,cobalt)
    v.text(v.word('unitPair'),0,309,63,navy,1380)
  })
  // Keep the ruler fixed. Its endpoints are a unit apart in both drawings.
  v.box(-268,-24,536,143,paper)
  v.line(-185,68,185,68,navy,5)
  for(let i=-10;i<=10;i++)v.line(i*18.5,68,i*18.5,i%5?55:41,navy,3)
  v.text('1',0,12,46,navy)
  for(const sign of [-1,1]){
    const ink=h===1?pigments[colour(sign,0)]:cobalt
    v.dot(185*sign,68,34,paper)
    v.dot(185*sign,68,25,ink)
  }
  v.fade(h,()=>{
    v.box(-800,234,1600,216,midnight)
    v.text(v.word('sevenFit'),0,337,74,lemon,1440)
  })
}
function stability(v,t,short){
  v.start(midnight)
  const u=short?t*1.46:t
  v.text('F = 0',-659,-329,84,lemon,320,'left','italic')
  v.text(v.word('schematic'),-659,-207,52,pale,569,'left')
  v.line(-609,254,678,254,pale,3)
  v.text('t',698,292,61,pale)
  for(const [i,x,ink] of [[0,289,paper],[1,504,gold]]){
    const p=ease(u,i?1.54:.25,i?5.19:3.23)
    if(!p)continue
    const y0=204-i*67
    const path=Array.from({length:122},(_,j)=>{
      const f=j*p/121
      return [mix(-604,x,f),y0-27*f/(1.06-f)]
    })
    v.path(path,ink,9)
    v.dot(-604,y0,15,ink)
    v.text(i?'u₀′':'u₀',-646,y0,52,ink,123,'right','italic')
    v.dot(...path.at(-1),13,ink)
    v.fade(ease(p,.89,1),()=>{
      for(let j=0;j<16;j++)v.line(x,-207+j*30,x,-189+j*30,ink,3)
      v.text(i?'T′':'T',x,322,74,ink,130,'center','italic')
    })
  }
}
function light(v,t){
  v.start(midnight)
  const a=ease(t,.23,3.52)
  for(let k=0;k<8;k++)v.path(Array.from({length:80},(_,i)=>{
    const u=i/79
    return [-636+u*1280,280-u*(295+k*47)+95*Math.sin(u*4)]
  }),'#416795',3)
  v.dot(-546,215,59,gold,3)
  v.dot(-546,215,16,gold)
  const points=Array.from({length:80},(_,i)=>{
    const u=a*i/79
    return [-546+1160*u,215-497*u-85*Math.sin(tau*u/2)]
  })
  v.path(points,lemon,8)
  v.dot(...points.at(-1),16,paper)
  v.text(v.word('light'),-651,-295,64,pale,980,'left')
  v.text(v.word('schematic'),658,313,52,pale,1080,'right')
}
function escape(v,t){
  v.start(paper)
  const p=ease(t,.48,1.56),q=ease(t,1.46,3.99)
  v.text(v.word('initialStates'),-643,-326,61,navy,953,'left')
  v.text(p===1?'n ≥ 6':'n = 5',641,-326,77,cobalt,345,'right')
  // The expanding scale illustrates unbounded distance, not a computed orbit.
  v.line(-644,203,644,203,navy,4)
  for(let j=-10;j<=10;j++)v.line(j*63,203,j*63,j%5?181:154,navy,3)
  for(let i=0;i<6;i++){
    const a=tau*i/6
    v.fade(i===5?p:1,()=>v.dot(Math.cos(a)*125,Math.sin(a)*125,31,i===5?red:cobalt))
  }
  for(const sign of [-1,1]){
    const x=sign*(220+410*q)
    v.line(sign*220,0,x,0,red,6)
    v.path([[x-19*sign,-14],[x,0],[x-19*sign,14]],red,7)
  }
  v.fade(q,()=>v.text(v.word('phaseVolume'),0,327,63,cobalt,1420))
}
function curve(v,t,short){
  v.start(midnight)
  const change=short?ease(t,.4,1.52):ease(t,3.13,5.14)
  const read=short?ease(t,5.51,6.43):ease(t,11.95,13.31)
  v.fade(1-read,()=>{
    v.box(0,-450,510,900,'#10316b')
    for(const x of [-510,510])v.line(x,-450,x,450,'#4b6ba5',3)
    v.line(-800,255,800,255,pale,3)
    v.line(0,-450,0,450,lemon,6)
    v.text('½',-108,343,99,lemon)
    v.text('Re s',638,332,61,pale)
    v.fade(1-change,()=>v.text('ζ(s)',-376,-44,184,paper,527,'center','italic'))
    v.fade(change,()=>{
      v.text('L(s, π)',-391,-56,144,paper,655,'center','italic')
      v.text('GLₙ',-391,120,81,gold,461)
      v.text('VII',275,-144,94,gold)
      v.text(v.word('lineZeros'),275,-12,52,paper,411)
    })
    for(const [i,y] of [-379,-271,-131,-17,104,181,390].entries()){
      const shifted=y+change*(i%2?22:-16)
      v.dot(0,shifted,22,lemon)
      v.dot(0,shifted,10,midnight)
    }
  })
  const eighth=short?0:ease(t,19.47,20.27)
  const trace=short?ease(t,7.18,9.04):ease(t,14.31,17.12)
  v.fade(read,()=>{
    v.text(v.word('curveGuide'),-672,-332,54,pale,1044,'left')
    for(const [i,label] of ['I','VII','VIII'].entries()){
      const x=-492+i*495
      v.box(x-176,-217,352,267,i?paper:lemon)
      if(i===2)v.fade(eighth,()=>v.box(x-176,-217,352,267,gold))
      v.text(label,x,-119,86,navy)
      v.text(v.word(['degree','lineZeros','reciprocity'][i]),x,-12,42,cobalt,307)
    }
    v.path([[-492,50],[-492,50+219*trace],[-492+182*trace,50+219*trace]],lemon,7)
    v.fade(trace,()=>{
      v.dot(-310,269,14,lemon)
      v.text(v.word('firstVolume'),-247,198,60,paper,949,'left')
      v.text(v.word('theorem'),-247,326,67,lemon,923,'left')
    })
  })
}
const painters={seven,stability,censorship:light,escape,'tensor-curve':curve}
export function returns(v,{id,local,short}){
  painters[id](v,local,short)
}
