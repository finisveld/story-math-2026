import {midnight,navy,paper,cobalt,soft,red,pale,lemon,rule,mix,ease,clamp,key,pose,tau} from './lens.mjs'
import {pentagon} from './pentagon.mjs'

// Thirty-eight columns of nineteen physical manuscripts. Positions on the
// table are illustrative. Group numbers come from the October catalogue.
const places={
  'unit-again':[9,10,'158'], names:[12,12,''], numbers:[14,11,'017'],
  'needle-again':[16,9,'074'], dots:[17,6,'167'], board:[21,6,'187'],
  gas:[24,8,'364'], 'half-plane':[27,10,'003'],
  withdrawn:[19,9,'032'], dependencyA:[18,9,''],dependencyB:[20,9,'']
}
const centre=(i,j)=>[(i-18.5)*100,(j-9)*128]
const marked=new Map(Object.entries(places).map(([name,[i,j]])=>[j*38+i,name]))
// Move the chosen examples to the camera marks without duplicating a title.
export function bindPapers(rows){
  const table=Array(rows.length)
  const rest=[...rows]
  for(const [i,k] of marked){
    const withdrawn=k==='withdrawn'||k.startsWith('dependency')
    const number=places[k][2]||'004'
    const index=rest.findIndex(row=>withdrawn?row[3]:row[0]===number)
    if(index<0)throw Error('Missing manuscript for '+k)
    table[i]=rest.splice(index,1)[0]
  }
  return Array.from(table,row=>row||rest.shift())
}
function title(v,text){
  const lines=['']
  for(const word of text.split(/ +/)){
    if((lines.at(-1)+' '+word).length>25&&lines.length<5)lines.push('')
    lines[lines.length-1]+=(lines.at(-1)?' ':'')+word
  }
  for(const [i,row] of lines.entries())v.text(row,-34,-27+i*6,5.1,navy,68,'left')
}
function target(id,span=108,dy=0,r=0){
  const [x,y]=centre(...places[id])
  return [x,y+dy,span,r]
}
function move({id,time:t,local:u,left,next}){
  const wide=[-710,0,5650,0]
  if(t<11.4||id==='papers-detail')return pose(t,[
    [0,...target('unit-again',87,-30)],[.81,...target('unit-again',87,-30)],
    [2.02,...target('unit-again',205,-9,-.033)],[3.45,-951,70,1120,-.057],
    [5.61,...wide],[8.24,...wide],[9.71,-970,85,1550,.046],
    [11.4,...target('unit-again')]
  ])
  if(id==='withdrawn')return pose(u,[
    [0,...target(id,349)],[1.47,...target(id,349)],[2.72,...target(id,90,2,-.036)],
    [3.2,...target(id,76,2)],[4.37,...target(id,20,1.2)],[5.6,...target(id,20,1.2)],
    [7.5,...target(id,120)],[9.56,...target(id,383)],[11.1,...target(id,383)],
    [12.94,...wide]
  ])
  if(id==='title-roll')return pose(u,[
    [0,...wide],[2.24,...wide],[3.86,-137,42,1407,-.021],[6.46,-124,-43,780],
    [7.38,72,8,642],[9.09,...target('withdrawn',124,-15,.023)],[12,...target('withdrawn',349)]
  ])
  const base=target(id)
  if(next==='title-roll')return pose(-left,[[-3.46,...base],[-1.54,...target(id,588,0,-.05)],[0,...wide]])
  if(next==='withdrawn')return pose(-left,[[-4.11,...base],[-1.97,...wide],[0,...target('withdrawn',349)]])
  const to=target(next),a=id==='dots'?1.85:id==='gas'?2.51:2.18
  return pose(-left,[[-a,...base],[-a*.48,mix(base[0],to[0],.48),mix(base[1],to[1],.48),362,-.036],[0,...to]])
}
function question(v,name,u,short){
  function note(label){v.text(label,0,18,4.14,soft,76)}
  function title(label,size=6.7){v.text(label,0,-18,size,navy,75)}
  if(name==='unit-again'){
    const pigment=['#1352bc','#c28c15','#028167','#9e3552','#8260c9']
    title(v.word('color'))
    const x=22,y=3,f=ease(u,.05,3.1)
    v.line(-x,y,x,y,navy,.37)
    for(let i=0;i<=20;i++)v.line(-x+i*x/10,y,-x+i*x/10,y-(i%5?.8:2),navy,.14)
    v.text('1',0,-3,6,navy)
    v.dot(-x,y,2,cobalt);v.dot(x,y,2,pigment[f===1?3:Math.floor(f*5)%5])
    note(v.word(u>(short?6.2:9.4)?'no':'colorQ'))
    for(let i=0;i<5;i++)v.dot(-10+i*5,10,1.5,pigment[i])
  }else if(name==='names'){
    if(short)u*=2.65
    const reveal=ease(u,8.48,9.28)
    v.fade(1-reveal,()=>{
      for(const [i,k] of ['rational','needle','quasi'].entries()){
        v.text(['004','074','003'][i],-35,-15+i*14,4.4,cobalt,10,'left','mono')
        v.text(v.word(k),-20,-15+i*14,5,i===Math.floor(u/3)?navy:soft,57,'left')
        v.line(-35,-9+i*14,35,-9+i*14,rule,.09)
      }
    })
    v.fade(reveal,()=>{
      v.text('003',-35,-18,4.4,cobalt,10,'left','mono')
      v.text(v.word('quasi'),-20,-18,5,navy,57,'left')
      const edge=24*ease(u,9.55,11.24)
      v.box(0,-9,edge,20,pale)
      v.line(-32,11,32,11,soft,.33)
      for(let i=-4;i<=4;i++)v.line(i*8,11,i*8,12.4,soft,.33)
      v.line(0,-9,0,11,navy,.61)
      v.text('1/2',0,17,5.4,navy)
      v.text('0',-32,17,4,soft)
      v.text('1',32,17,4,soft)
      if(edge>0)v.line(edge,-9,edge,11,cobalt,.61)
      v.fade(ease(u,10.85,11.24),()=>v.text('7/8',24,17,5.4,cobalt))
    })
  }else if(name==='numbers'){
    title(v.word('pi'))
    const n=ease(u,1.4,5.1)
    v.text(u>4?'355 / 113':'22 / 7',-18,0,8,cobalt,32)
    v.text('≈',3,0,8,soft)
    v.text('π',23,-1,16.5,navy,21,'center','italic')
    v.line(-30,13,30,13,navy,.24);v.dot(0,13,.68,navy)
    v.dot(26*(1-n)+.53,13,.74,red)
  }else if(name==='needle-again'){
    const a=ease(u,.25,6.3)*Math.PI
    v.dot(0,0,19.4,rule,.18)
    v.line(-19*Math.cos(a),-19*Math.sin(a),19*Math.cos(a),19*Math.sin(a),cobalt,.65)
    v.text(u<3?'3D':'4D',-29,-13,7,navy)
    v.text(v.word('every'),26,15,3.5,soft,21)
  }else if(name==='dots'){
    pentagon(v,u)
  }else if(name==='board'){
    v.grid(-32,-19,38,38,4.75,rule,.22)
    for(const [i,p] of [[0,[2,2]],[1,[3,2]],[2,[3,3]],[3,[4,3]],[4,[5,3]],[5,[5,4]]]){
      if(u>i*.51)v.dot(-32+p[0]*4.75,-19+p[1]*4.75,1.89,navy)
    }
    v.fade(ease(u,5,5.41),()=>v.text(v.word('snake'),23,0,5,cobalt,29))
  }else if(name==='gas'){
    title(v.word('gas'))
    for(let i=0;i<72;i++)v.dot(Math.sin(i*31+u*.55)*30,Math.sin(i*15+u*1.02)*12+6,.34+i%3*.16,i%7?navy:cobalt)
  }else if(name==='half-plane'){
    title(v.word('plane'))
    const f=ease(u,8.4,9.43)
    v.line(21-36*f,-10,21-36*f,11,cobalt,.55)
    v.text('7/8',12,2,9.3,f>.5?rule:navy)
    v.fade(f,()=>v.text('1/2',-25,2,8.8,cobalt))
    if(f>.6)note(v.word('later'))
  }
}
function withdrawals(v,name,u){
  if(name==='withdrawn'){
    v.text(v.word('fault'),0,-14,5.6,navy,72)
    v.text('a',-9,1,7,navy)
    v.text('a',9,1,7,navy)
    v.line(-3.2,1,3.2,1,navy,.79)
    const f=ease(u,3.38,4.05)
    if(f)v.line(0,1-3*f,0,1+3*f,red,.79)
    v.mark(0,1,5.55,5.55,ease(u,4.12,4.75))
    v.text(v.word('cancel'),0,16,3.9,red,74)
  }else{
    v.lines(-34,-21,69,8,4.2,rule,2)
    v.text(v.word('depend'),0,20,4.1,navy,69)
  }
  const f=ease(u,name==='withdrawn'?6.4:8.7,name==='withdrawn'?6.61:8.99)
  v.fade(f,()=>v.section(0,1,-.21,()=>{
    v.box(-35,-12,70,24,'#fff8ed')
    v.border(-35,-12,70,24,red,1.28)
    v.text(v.word('withdrawn'),0,0,14,red,65,'center','bold')
  }))
}
export function archive(v,cue){
  const {id,local:u,time:t}=cue
  v.start(midnight)
  v.papers??=bindPapers(JSON.parse(document.querySelector('#paper-index').textContent)[0].papers)
  const cam=move(cue)
  v.view(...cam)
  const [X,Y,W]=cam
  v.text('10.06',-2565,-667,156,pale,1360)
  v.line(-3180,-485,-2050,-485,'#95c4ff',3)
  v.text(v.word('groups'),-2570,-281,142,pale,1160)
  v.text('722',-2580,117,577,lemon,1215)
  v.text(v.word('sheets'),-2569,607,148,paper,1200)
  const radius=W*(v.portrait?1.72:.78)+100
  const warn=id==='withdrawn'?u:-1
  const inspection=id==='title-roll'?ease(u,5.47,6.25):id==='withdrawn'?1:0
  for(let j=0;j<19;j++)for(let i=0;i<38;i++){
    const [x,y]=centre(i,j)
    if(Math.abs(x-X)>radius||Math.abs(y-Y)>radius)continue
    const index=38*j+i,name=marked.get(index),bad=name==='withdrawn'||name?.startsWith('dependency')
    const stain=bad&&warn>(name==='withdrawn'?6.5:8.87)
    const notice=stain?'#f4adac':bad&&inspection?'#fbdfbb':paper
    v.section(x,y,((i*11+j*7)%9-4)*.004,()=>{
      if(W>2200)v.box(-45,-56,90,112,notice)
      else v.sheet(0,0,90,112,notice)
      if(W<2600){
        const number=v.papers[index][0]
        v.text(number||'10.06',-36,-44,4.4,cobalt,36,'left','mono')
        v.line(-36,-38,36,-38,navy,.27)
        v.lines(-36,33,73,4,3.2,rule,index)
      }
      if(bad&&inspection)v.border(-44,-55,88,110,red,Math.min(7,W*.0028)*inspection)
      if(bad&&warn>=0)withdrawals(v,name,warn)
      else if(name&&!bad&&W<740&&t>8.8)question(v,name,id===name?u:0,cue.short)
      else{
        const lead=name==='unit-again'&&t<8.8
        if(lead){
          v.text('10.06',0,-26,16,navy)
          v.text(v.word('catalogue'),0,-9,6,cobalt,72)
        }
        if(!lead&&W<680)title(v,v.papers[index][2])
        if(W<2150)v.lines(-34,lead||W<680?4:-28,70,lead||W<680?6:12,4.3,'#7e8a99',index)
      }
    })
  }
  if(id==='withdrawn'){
    v.fade(ease(u,9.33,9.76)*(1-ease(u,11.2,12.12)),()=>{
      v.text('10.07     /     '+v.word('stamp'),50,-79,14,lemon,317)
    })
  }
}
