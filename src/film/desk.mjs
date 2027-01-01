import {navy,paper,pale,lemon,rule,red,gold,cobalt,midnight,blue,soft,clamp,ease,mix,pose,tau} from './lens.mjs'
const pi=Math.PI
function pencil(v,x,y,a){
  v.section(x,y,a,()=>{
    v.box(8,-4,437,25,'#14142939')
    v.box(0,-11,423,23,'#bc4e2d')
    v.box(0,-11,423,5,'#fa9164')
    v.box(0,6,423,6,'#752a1b')
    v.box(410,-12,25,25,gold)
    v.path([[0,-11],[0,12],[-46,0]],null,0,'#edcd89')
    v.path([[-32,-4],[-32,4],[-46,0]],null,0,navy)
  })
}
function locks(v,t){
  v.section(0,602,.012,()=>{
    for(let i=9;i>=0;i--)v.sheet(i*10-45,i*13-58,1065,669)
    v.text('First Proof     /     02',-441,-286,52,cobalt,505,'left')
    v.text(v.word('nelson'),430,-286,39,soft,300,'right')
    v.line(-444,-221,445,-221,rule,2)
    for(let i=-1;i<=1;i++){
      v.section(i*259,-21,0,()=>{
        v.border(-64,-98,128,190,navy,3)
        v.border(-51,-85,102,164,rule,1.5)
        v.dot(20,-10,13,navy)
        v.path([[20,-11],[31,25],[9,25]],navy,0,navy)
        if(t<2.88||(t<6.01&&i!==0))return
        const f=ease(t,i===0?2.89:6.13,i===0?3.6:6.64)
        v.fade(f,()=>{
          v.dot(-58,170,24,cobalt,7);v.line(-33,170,72,170,cobalt,7)
          for(let j=0;j<3;j++)v.line(29+18*j,170,29+18*j,185+8*((j+i+2)%3),cobalt,6)
        })
      })
    }
    v.text(v.word(t<2.88?'sealed':t<6?'key':'keys'),0,243,48,navy,903)
  })
  pencil(v,618,412,1.36)
  v.text(v.word('grader'),0,1146,52,pale,890)
}
function workbooks(v,s){
  v.section(0,-635,pi,()=>{
    for(const sign of [-1,1]){
      v.section(sign*236,-16,sign*.085,()=>{
        for(let i=4;i>=0;i--)v.sheet(i*2.6,i*3.5,402,536,'#f4eddb',.22)
        v.sheet(0,0,406,543,sign<0?blue:'#0a192b',.16)
        v.box(-184,-270,2,541,'#ffffff40')
        v.box(-177,-270,2,541,'#00000050')
        v.text(sign<0?'I':'II',0,-184,29,gold)
        v.text(sign<0?'BSD':v.word('langlands'),0,-36,84,paper,321)
        v.line(-108,34,108,34,gold,1.3)
        v.text(v.word('student'),0,176,23,pale,323)
      })
    }
    pencil(v,547,-184,1.26)
    v.text(v.word('table'),0,-356,35,pale,950)
    v.fade(ease(s,6.85,7.54),()=>v.text(v.word('again'),0,341,67,lemon,906))
  })
}
function letter(v,u){
  v.section(-1630,-627,pi,()=>{
    for(let i=16;i>=0;i--){
      const k=ease(u,.17,3.02)
      v.section(i*(.8+4*k),i*4.35,.0009*i,()=>v.sheet(0,0,845,1073,'#f9f5eb',.14))
    }
    v.text(v.word('archiveDate'),-328,-440,33,soft,650,'left')
    v.line(-328,-387,325,-387,navy,1.35)
    v.text(v.word('correspondence'),-328,-296,73,navy,671,'left','italic')
    v.lines(-328,-182,668,9,33,'#c4bfb1')
    v.text('17',-295,229,94,cobalt)
    v.text(v.word('pages'),-216,235,42,soft,463,'left')
    v.line(-334,337,323,337,rule,1.6)
    v.text(v.word('noAnswer'),-330,414,51,navy,661,'left')
    v.text(v.word('reply'),36,760,68,paper,1040)
  })
}
function calendar(v){
  v.section(-3205,-633,pi,()=>{
    v.sheet(0,0,1248,783)
    v.text('2027',-530,-237,152,cobalt,520,'left')
    v.text(v.word('jan'),504,-201,45,navy,562,'right')
    for(const [i,id] of ['first','workshop','bonn'].entries()){
      const y=-20+139*i
      v.line(-520,y-75,514,y-75,rule,1.25)
      v.text(['14','19','—'][i],-507,y,51,soft,93,'left','mono')
      v.text(v.word(id),-314,y,55,navy,830,'left')
    }
  })
}
export function desk(v,{id,local:t,left,short}){
  if(id==='year-2026'){
    v.start(blue)
    v.view(...pose(t,[[0,0,0,1805],[.92,0,0,1805],[3.55,0,0,1770]]))
    v.text('2026',0,0,798,paper,1550)
    return
  }
  const exam=id==='exam'
  v.start(midnight)
  const atBooks=[0,-635,1660,pi],overLetter=[-1630,-276,1030,pi]
  const timetable=[-3205,-633,1740,pi],home=[-5300,-635,1770,pi]
  let cam
  if(exam)cam=pose(t,[[0,0,574,2050],[2.7,0,574,1570],[5,0,563,1410],[7.24,0,574,1450],[10.2,0,574,1660]])
  if(id==='unity')cam=left<3.75?pose(-left,[[-3.75,...atBooks],[-2.26,-532,-603,2590,pi+.039],[0,...overLetter]]):
    pose(t,[[0,0,34,3210],[1.87,0,34,3210],[3.51,16,610,1590],[4.1,16,610,1590],[5.66,632,-7,2630,1.48],[7.8,...atBooks]])
  if(id==='letter')cam=left<2.75?pose(-left,[[-2.75,-1630,-1210,1430,pi],[-1.42,short?-3540:-2320,-791,short?4800:2804,pi],[0,...(short?home:timetable)]]):
    pose(t,[[0,...overLetter],[1.82,...overLetter],[3.08,-1630,-846,1190,pi],[4.9,-1630,-846,1190,pi],[7.68,-1630,-1210,1430,pi]])
  if(id==='calendar')cam=left<2?pose(-left,[[-2,-3205,-649,1596,pi],[-1,-4180,-685,3100,pi+.04],[0,...home]]):
    pose(t,[[0,...timetable],[4,...timetable],[6.44,-3205,-636,1609,pi],[9.1,-3205,-645,1590,pi],[11.32,-3205,-649,1596,pi]])
  v.view(...cam)
  for(let i=-35;i<28;i++)v.line(-7800,i*133,2400,i*133,'#ffffff08',2.5)
  // The same table is seen from opposite sides. There is exactly one orbit.
  v.box(-1100,-58,2200,116,'#0d2755')
  v.line(-1100,0,1100,0,'#90abd864',2)
  v.dot(-779,0,16,gold,2.2)
  locks(v,exam?t:7)
  if(!exam)workbooks(v,id==='unity'?t:18)
  if(id!=='exam'){
    if(id!=='unity'||t>9.6)letter(v,id==='unity'?0:id==='letter'?t:12)
    if(!short)calendar(v)
    v.section(-5300,-635,pi,()=>{
      v.sheet(0,0,1990,1398)
      v.line(-635,-650,-635,650,'#d6a298',1.4)
      v.line(-623,-650,-623,650,'#d6a298',.75)
      v.text('1967',0,0,708,navy)
    })
  }
}

export function folio(v,{id,local:t}){
  const late=id==='shtuka'
  v.start(paper)
  const close=[0,92,1154]
  v.view(...pose(t,late?
    [[0,...close],[1.34,...close],[2.9,0,-924,1170],[4.87,0,-924,1170],[6.54,1550,-918,2169,-.038],[8.43,2074,-918,1750],[11.71,2074,-791,1670]]:
    [[0,0,0,5110],[1.23,488,1431,1251,.026],[2.17,488,1431,1251,.026],[3.72,0,472,2254],[5.2,...close],[8.02,...close],[9.63,0,241,2185]]))
  v.sheet(0,0,1970,3170,'#fffdf6')
  v.text('Feng     /     Yun     /     Zhang',0,-1311,61,soft,1365)
  v.line(-718,-1210,718,-1210,rule,3)
  if(late){
    v.text('Shtuka',0,-956,243,navy,1203)
    v.text(v.word('curves'),0,-725,65,cobalt,1211)
  }else v.lines(-751,-1057,1502,7,52,rule)
  v.lines(-752,-581,1514,7,51,rule)
  v.text('§ 6.2.1',-846,-94,49,navy,201,'left')
  v.text(v.word('location'),0,-83,42,soft,833)
  v.box(-357,104,721,62,'#f6d878a6')
  v.text('IMO Gold',0,89,148,navy)
  v.lines(-721,293,1461,16,58,rule)
  if(!late)v.fade(ease(t,7,7.54),()=>{
    v.box(-487,266,979,107,'#fffdf6')
    v.text(v.word('authors'),0,311,42,cobalt,941)
  })
  v.text('46',493,1440,133,navy)
  if(late){
    for(const [i,k] of ['candidate','lectures'].entries()){
      v.section(1677+i*795,-931,i?.061:-.04,()=>{
        v.sheet(0,0,676,731)
        v.text(v.word(k),0,-176,50,navy,575)
        v.lines(-267,-62,535,8,37,rule)
      })
    }
    v.text('?',2075,-911,188,red)
    v.text(v.word('question'),2075,-502,52,cobalt,1553)
    v.fade(ease(t,11.94,12.71),()=>{
      for(let j=0;j<14;j++)v.line(1330+j*90,-433,1380+j*90,-433,red,4)
      v.text('?',2620,-432,53,red)
      v.text(v.word('localQuestion'),2075,-378,48,navy,1506)
    })
  }
}
