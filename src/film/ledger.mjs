import {navy,cobalt,paper,soft,red,rule,mix,ease,pose,key} from './lens.mjs'

function sum(v,t){
  const color=navy
  v.text('1946',-320,0,242,color)
  v.text('+',54,0,230,color)
  v.text('80',314,0,242,color)
  v.text('=',589,0,224,color)
  if(t<4.2&&t%1.16<.74)v.box(702,-108,4,216,cobalt)
}

function header(v,y,year,model,tag){
  const k=year-2019
  v.line(-830,y-175,894,y-175,rule,1.4)
  v.text(key(k,2),-756,y-100,30,soft,114,'center','mono')
  v.text(year,-135,y,180,cobalt,417)
  v.line(122,y-83,122,y+83,rule,1.7)
  v.fade(1-ease(Math.abs(v.camera[1]-y),830,1000),()=>v.fade(ease(v.camera[0],-128,80),()=>v.text(model,191,y-10,150,navy,650,'left')))
  v.fade(ease(v.camera[0],-128,80),()=>v.text(tag,198,y+110,39,soft,610,'left'))
}

function arithmetic(v,t){
  header(v,580,2020,'GPT-3',v.word('arithmetic'))
  for(let j=0;j<2;j++){
    const cx=j?433:-155,n=j?51:200
    const f=j?ease(t,10,11.95):ease(t,7.73,9.08)
    const count=Math.round(n*f)
    v.fade(j?1-ease(t,7.81,8.36)+ease(t,9.61,10.51):1,()=>v.text(v.word(j?'four':'two'),cx,817,46,j?cobalt:navy))
    for(let i=0;i<200;i++){
      const x=cx+(i%20-9.5)*21,y=1010+(Math.floor(i/20)-4.5)*21
      v.dot(x,y,i<count?6.45:4.3,i<count?(j?cobalt:navy):'#c2cbd5')
    }
    v.fade(ease(f,.9,1),()=>{
      v.text(j?'25.5%':'100%',cx,1222,113,j?cobalt:navy)
      v.text((n*10)+' / 2000',cx,1312,31,soft,255,'center','mono')
    })
  }
  const x=443.5,y=957.5
  v.mark(x,y,16,16,ease(t,11.96,12.46))
  v.line(x+13,y+9,x+27,y+32,red,1.5*ease(t,12.46,12.7)||.001)
}

function classroom(v,t){
  header(v,1850,2021,'GSM8K',v.word('verifier'))
  v.text(v.word('school'),-320,2104,61,navy,450,'left')
  v.text(v.word('test'),842,2105,35,soft,335,'right')
  v.line(-320,2175,842,2175,rule,2)
  for(let i=0;i<2;i++){
    const x=-30+575*i,f=ease(t,19.08+i*2.23,19.75+i*2.23)
    v.fade(i?ease(t,20.71,21.27):1,()=>v.text(v.word(i?'machine':'child'),x,2258,42,soft))
    v.fade(f,()=>v.text(i?'55%':'60%',x,2438,220,i?cobalt:navy))
    for(let k=0;k<20;k++){
      const y=2622-(k%5?26:44)
      v.line(x-205+k*21,2622,x-205+k*21,y,rule,2)
    }
    v.box(x-205,2565,420*f*(i?.55:.6),13,i?cobalt:navy)
  }
}

function reasoning(v,t){
  header(v,3100,2022,'LaMDA 137B',v.word('work'))
  v.text('40 − 14 = 26',259,3470,124,navy)
  v.text(v.en?'26 eaten':'吃掉 26 块',259,3670,72,cobalt)
  v.fade(ease(t,30.22,31.22),()=>v.text(v.en?'26 left':'剩下 26 块',259,3870,72,red))
}

function scoring(v,t,short){
  header(v,4440,2023,'FunSearch',v.word('cap'))
  const a=short?43:45.9
  for(const [k,x] of [[0,-145],[1,472]]){
    v.grid(x-172,4778,344,344,172,'#bac5d5',1.4)
    for(let i=0;i<9;i++){
      const selected=k?[0,2,6,8]:[0,4,8]
      const f=selected.includes(i)?ease(t,38+k*1.23+i*.09,38.36+k*1.23+i*.09):0
      v.dot(x-172+i%3*172,4778+Math.floor(i/3)*172,5+12*f,f>0?cobalt:soft)
    }
  }
  const f=ease(t,39.47,40.19)
  if(f)v.line(-337,4758,-337+384*f,4758+384*f,red,4.4)
  v.text(v.word('criterion'),-145,5204,35,navy,410)
  v.text(v.word('example'),472,5204,35,soft,395)
  v.line(-360,5320,828,5320,cobalt,2)
  v.text(v.word('author'),-357,5440,73,navy,1110,'left')
  v.text(v.word('score'),-356,5720,54,cobalt,260,'left')
  v.line(-113,5764,681,5764,navy,2)
  v.fade(1-ease(t,a-.9,a),()=>v.text('4',300,5704,116,cobalt))
  v.fade(ease(t,a+.08,a+.85),()=>v.text(v.word('blank'),155,6000,84,cobalt,904))
}

// A single tall galley. The pointer at the right of a sum is never an
// answer by a model. The blue figures are the results of separate tests.
export function ledger(v,{time:t,short}){
  const stops=[
    [0,0,0,1770],[3.04,0,0,1770],[4.69,-138,19,358,-.06],
    [4.92,-138,19,358,-.06],[5.64,-136,580,671],[6.13,-136,580,671],
    [6.81,218,623,1530],[7.98,218,623,1530],
    [8.81,-155,1063,1028],[9.59,-155,1063,1028],[10.63,433,993,827],
    [11.43,433,993,827],[12.19,443,960,262,.03],[12.4,443,960,262,.03],
    [13.08,433,1128,826],[14.33,433,1128,826],[15.02,139,1270,1570,-.018],
    [16.34,-137,1854,874],[16.65,-137,1854,874],[17.38,228,1894,1480],
    [18.51,228,1894,1480],[19.32,-13,2367,1120],[20.79,-13,2367,1120],
    [21.65,247,2389,1440],[23.81,247,2389,1440],[24.91,245,2630,1810,.033],
    [25.9,-132,3100,826],[26.26,-132,3100,826],[27.14,230,3131,1445],
    [28.25,230,3131,1445],[29.03,235,3588,1340],[29.62,194,3654,182],
    [29.99,194,3654,182],[30.64,194,3617,131],[31.5,194,3617,131],
    [32.83,56,3692,1655],[35.03,56,3692,1655],
    [36.2,-132,4440,906],[36.56,-132,4440,906],[37.49,229,4460,1440],
    [38.2,229,4460,1440],[39.24,147,4960,1290],[40.95,147,4960,1290],
    [42.34,166,5545,1450],[short?43.2:45.22,166,5545,1450],
    [short?44.76:46.67,170,5845,1210],[short?47.5:50.3,170,5845,1210],
    [53.2,153,6000,894]
  ]
  v.start(paper)
  const camera=pose(t,stops)
  v.view(...camera)
  const [,y,w]=camera
  const near=(a,b)=>y+w*(v.portrait?1.5:.6)>a&&y-w*(v.portrait?1.5:.6)<b
  v.line(-635,-1080,-635,7230,'#d6a298',1.4)
  v.line(-623,-1080,-623,7230,'#d6a298',.75)
  for(let i=-6;i<48;i++)v.line(-643,i*146,-618,i*146,red,.9)
  if(near(-300,219)){
    sum(v,t)
    v.dot(-138,38,6*ease(t,3.77,4.47),red)
    const y2=38+mix(0,349,ease(t,4.79,5.66))
    v.line(-138,38,-138,y2,red,1.35)
  }
  if(t>3.5&&near(392,1428))arithmetic(v,t)
  if(near(1640,2710))classroom(v,t)
  if(near(2900,4030))reasoning(v,t)
  if(near(4238,6150))scoring(v,t,short)
}
