import {paper,blue,navy,midnight,soft,cobalt,pale,rule,lemon,gold,red,ease,mix,pose,clamp,tau,key} from './lens.mjs'

const origin=i=>(i-2.5)*213
const standards={silver:[2024,28,pale,'AlphaProof   /   AlphaGeometry 2'],gold:[2025,35,gold,'Gemini Deep Think'],perfect:[2026,42,lemon,'']}
function rack(v,id,t,assemble=1){
  const [year,result,tint,model]=standards[id],full=id==='perfect',silver=id==='silver'
  const ink=silver?navy:paper
  const count=full?35+Math.round(7*ease(t,2.24,4.09)):Math.round(result*(silver?ease(t,1.58,3.47):ease(t,3.78,5.63)))
  const show=ease(t,silver?3.47:full?4.12:5.66,silver?3.89:full?4.56:6.04)
  v.fade(assemble*(1-show),()=>{
    v.text(year+'   /   IMO',-603,-303,70,silver?cobalt:tint,380,'left')
    v.text(model||v.word('sites'),613,-303,75,ink,787,'right')
  })
  for(let i=0;i<6;i++){
    const x=origin(i)
    v.fade(assemble,()=>{
      v.border(x-79,-152,158,306,silver?soft:tint,2.2)
      v.text(key(i+1,2),x,-199,26,silver?soft:pale,115,'center','mono')
      for(let j=0;j<7;j++){
        const y=118-j*39,active=i*7+j<count
        if(active||i<(silver?4:5))v.box(x-57,y-12,114,24,active?(silver?'#3f6384':tint):silver?'#dbe3e9':'#112953')
      }
    })
  }
  v.fade(show,()=>{
    v.text(result+' / 42',-600,-305,114,silver?cobalt:tint,383,'left')
    v.text(v.word(id),606,-300,62,ink,728,'right')
  })
  const tag=full?'report':silver?t<7.23?'translated':'days':t<7.01?'timed':'known'
  v.fade(assemble*ease(t,1.25,1.71),()=>{
    if(id!=='gold'||t<11.65)v.text(v.word(tag),0,278,60,ink,1150)
    if(silver&&t>7.23)v.line(-177,355,177,355,red,3)
  })
}
function roundOne(v,{id,local:t,left}){
  v.start(paper)
  const cam=id==='aime'?pose(t,[[0,0,983,1590],[2.1,0,983,1590],[3.34,332,1037,826],[4.81,332,1037,826],[6.02,0,978,1490],[8.55,0,978,1490],[9.48,0,1377,1320]])
    :pose(-left,[[-4,0,0,1600],[-2.3,0,37,1890,.026],[0,0,983,1590]])
  v.view(...cam)
  rack(v,'silver',id==='aime'?13:t)
  v.line(-691,505,691,505,rule,2)
  v.text('2024.09    /    AIME',-643,680,57,cobalt,603,'left')
  v.text(v.word('average'),635,680,42,soft,600,'right')
  for(let i=0;i<2;i++){
    const x=i===1?332:-332
    v.fade(!i&&id==='aime'?1-ease(t,2.14,2.61)+ease(t,5.3,5.89):1,()=>{
    v.text(i?'o1':'GPT-4o',x,879,83,navy)
    const p=id==='aime'?ease(t,.7+i*.88,1.2+i*.88):0
    v.fade(p,()=>v.text(i?'11.1':'1.8',x,1061,174,cobalt))
    for(let j=0;j<15;j++){
      const x0=x-233+j*32
      v.border(x0-10,1192,20,32,rule,1.4)
      v.box(x0-10,1192,20*clamp(p*(i?11.1:1.8)-j),32,cobalt)
    }
    })
  }
  v.text(v.word('reason'),0,1483,68,navy,1140)
}

function coins(v,t,left){
  v.start(midnight)
  const fly=ease(-left,-2.81,-.49),k=ease(t,2.4,4.27)
  v.view(...pose(t,[[0,0,0,1600],[1.88,0,0,1600],[3.46,0,12,1490],[8,0,12,1490],[10.7,0,0,1600]]))
  v.fade(1-fly,()=>{
    v.text('2025.05',-641,-239,65,pale,311,'left')
    v.text('AlphaEvolve',-642,-78,118,paper,718,'left')
    v.text(v.word('sphere'),-638,59,48,pale,588,'left')
    v.fade(k,()=>v.text('≥ 593',-638,219,134,lemon,570,'left'))
    v.text(v.word(t>6?'more':'diagram'),369,342,36,pale,484)
    v.dot(369,-4,103,lemon)
  })
  for(let i=0;i<6;i++){
    const a=i*tau/6-Math.PI,progress=ease(fly,0,.83+i*.033)
    const x=mix(369+207*Math.cos(a),origin(i),progress)
    const y=mix(-4+207*Math.sin(a),0,progress)
    v.fade((1-ease(progress,.75,1))*ease(t,-.09+i*.14,.37+i*.14),()=>{
      v.dot(x,y,103-31*progress,pale,3.2)
      v.dot(x,y,95-31*progress,'#bdd6ff61',1)
    })
  }
  if(fly>0)rack(v,'gold',0,ease(fly,.62,1))
}
function answers(v,{id,local:t,left,short}){
  v.start(midnight)
  const goldShot=id==='gold',review=id==='gold-review'
  const deep=[origin(5),0,184,0],wide=[0,0,1600,0]
  const camera=goldShot?pose(-left,[[-4.04,...wide],[-2.35,398,0,599,.022],[short?-1.35:0,...deep],...(short?[[0,origin(5),206,172]]:[])])
    :review?pose(-left,[[-3,...deep],[-1.65,origin(5),95,364],[0,origin(5),206,172]])
    :id==='library'?pose(t,[[0,origin(5),206,172],[3.52,origin(5),206,172],[5.13,origin(5),359,175,-.021],[8.25,origin(5),359,175,-.021],[10.63,origin(5),523,192]])
    :pose(t,[[0,origin(5),523,192],[3.8,origin(5),523,192],[6.48,origin(5),527,211]])
  if(goldShot&&left>4.04)camera.splice(0,4,...pose(t,[[0,0,0,1600],[1.1,304,-303,860],[2.49,304,-303,860],[3.64,...wide]]))
  v.view(...camera)
  rack(v,'gold',goldShot?t:12)
  v.section(origin(5),0,0,()=>{
    const f=goldShot?ease(-left,-2,-.28):1
    v.fade(f,()=>{
      v.sheet(0,0,147,109)
      v.text(v.word('examiners'),0,-32,10,cobalt,127)
      for(const i of [0,1]){
        const y=-8+i*28
        v.fade(review?ease(t,i*3.2+.62,i*3.2+1):goldShot&&!short?0:1,()=>{
          v.text(i?'OpenAI':'Gemini',-59,y,9,navy,42,'left')
          v.text(v.word(i?'external':'imo'),58,y,7.1,soft,65,'right')
          v.line(-58,y+10,58,y+10,rule,.24)
        })
      }
    })
    if(!goldShot||short){
      v.line(0,57,0,141,gold,.73)
      v.dot(0,99,3.5,gold)
      v.sheet(0,206,154,130)
      v.text('2025.12',0,188,19,cobalt)
      v.text(v.word('case'),0,211,8.4,navy,144)
      v.lines(-62,231,121,5,3.2,rule)
      v.section(0,359,.021,()=>{
        v.sheet(0,0,152,154,'#ecdfc8')
        v.lines(-60,-61,120,5,5,'#ae9e84')
        v.text('2016',0,-7,42,navy)
        v.text(v.word('old'),0,26,7.7,navy,130)
        v.lines(-60,48,119,4,5,'#ae9e84')
      })
      v.text(v.word('unknown'),0,503,10,paper,168)
      v.line(-45,552,45,552,gold,.58)
    }
  })
}
export function exams(v,cue){
  if(cue.id==='silver'||cue.id==='aime')return roundOne(v,cue)
  if(cue.id==='spheres')return coins(v,cue.local,cue.left)
  if(cue.id==='perfect'){
    v.start(midnight)
    v.view(...pose(cue.local,[[0,0,0,1600],[1.65,0,0,1600],[2.61,origin(5),0,669],[3.87,origin(5),0,669],[5.01,0,0,1600]]))
    rack(v,'perfect',cue.local);return
  }
  answers(v,cue)
}
