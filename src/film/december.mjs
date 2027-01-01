import {paper,pale,lemon,gold,navy,midnight,soft,blue,cobalt,rule,red,pose,ease,mix,tau,key} from './lens.mjs'

// The same desk through December 19. Only the incoming sheet moves.
// The dates follow the order of the essay, including its returns to Dec 6 and 12.
const notes=[
  ['december','02','Anthropic','T(V)  ⊆  V ?'],
  ['sphere-four','04   /   07','OpenAI     /     Anthropic','3D     →     4D'],
  ['resolution','06','Bhatt     /     Kollár','y² = x³'],
  ['abc','07','decDD','a + b = c'],
  ['adams','11   /   14','Axiom','I      +      II'],
  ['powers','12','OpenAI      /      382','ζ(3)     ζ(5)     ζ(7)    …'],
  ['periods','12','OpenAI      /      382  –  384','a + b = c'],
  ['beal','14','OpenAI      /      385','Aˣ  +  Bʸ  =  Cᶻ'],
  ['powers-two','14  –  18','decII','72  =  2³  ×  3²'],
  ['rank','19','decJJ','rank   ?=   ord₁ L'],
  ['tate','19','OpenAI      /      386','E     /     ℚ']
]
const poses=[[-51,-17,-.04],[64,54,.039],[-36,34,-.096],[18,-48,.025],
  [43,6,.126],[57,-42,-.035],[-71,31,-.145],[-36,-38,-.013],[54,43,.13],[9,-32,-.047],[-21,22,.057]]
function folio(v,i,local,front,short){
  const [,date,by,example]=notes[i],k='dec'+String.fromCharCode(65+i)
  const [x,y,a]=poses[i],u=i?1-ease(local,0,.57):0
  const dx=i%2?-1960:1810
  v.section(x+u*dx,y-u*903,a+u*.42,()=>{
    v.sheet(0,0,1224,746,i%4===1?'#f7f8fd':paper)
    v.line(-520,-207,520,-207,navy,2)
    v.text('12.'+date,-518,-268,70,cobalt,363,'left')
    v.text(v.word('authorList'),520,-273,32,soft,503,'right')
    if(!front){v.lines(-514,-91,1028,13,31,rule,i);return}
    v.text(by.startsWith('dec')?v.word(by):by,520,-233,31,navy,608,'right')
    v.text(v.word(k),0,-127,76,navy,1014)
    v.text(v.word(k+'a'),0,-15,41,soft,1038)
    let label=example
    if(i===3)label=local<5?example:local<8?'1 + 8 = 9':local<11?'1 × 8 × 9 = 72':'2 × 3 = 6'
    if(i===7&&local>(short?4.65:7.1))label='x, y, z   >   2'
    if(i===9&&local>7.32)label='rank   =   ord₁ L'
    const ink=local>(short&&i!==3?4.15:6.42)&&[1,3,7,9].includes(i)?red:cobalt
    v.text(label,0,125,109,ink,909)
    const caption=short&&i!==3?ease(local,3.96,4.4):ease(local,6.62,7.14)
    v.fade(caption,()=>{
      v.line(-458,229,458,229,rule,1.2)
      v.text(v.word(k+'b'),0,281,42,navy,1026)
    })
    if(i===3)v.mark(0,125,298,81,ease(local,11.41,12.02))
    if(i===1)v.mark(252,121,112,85,ease(local,3.43,4.63))
    if(i===9)v.mark(-38,126,62,56,ease(local,7.05,7.44))
  })
}
function clay(v,t){
  v.start(paper)
  v.text(v.word('date'),0,-278,48,cobalt)
  v.line(-188,-180,188,-180,navy,1.7)
  v.text(v.word('clay'),0,-55,101,navy,1204)
  v.text(v.word('complement'),0,143,49,soft,1180)
  if(t<5.22)return
  v.start(paper)
  v.text(v.word('explain'),0,0,92,navy,1318)
}
export function december(v,{id,local:t,short,left,next}){
  if(id==='avalanche')return clay(v,t)
  const i=notes.findIndex(row=>row[0]===id)
  const [x,y,r]=poses[i]
  const total=t+left
  const linger=i===3||i===7||i===9
  // Match the exact opening view at both sides of every incoming sheet.
  const wide=[0,0,1910,0],tight=[x-Math.sin(r)*95,y+Math.cos(r)*95,1032,-r]
  const read=[x,y,1506,-r]
  const end=total-(next==='avalanche'?3.15:0)
  // The brief papers make one move to the result. A second push is
  // reserved for the longer examples, with each step of abc on its own cue.
  const cam=short&&i!==3?pose(t,[
    [0,...wide],[.82,...wide],[2.16,...read],[end-1.32,...read],[end,...wide]
  ]):pose(t,[[0,...wide],[1.31,...wide],[2.34,...read],[3.9,...read],
    [5.29,...(linger?tight:read)],[6.42,...(linger?tight:read)],[7.61,...read],
    [end-1.56,...read],[end,...wide]])
  v.start('#15315a')
  v.view(...cam)
  const stack=notes.map((_,j)=>j).filter(j=>j<=i&&(!short||[0,1,3,7,9].includes(j)))
  for(const j of stack){
    folio(v,j,j===i?(i===3&&short?t*1.35:t):18,j===i||t<.48&&j===stack.at(-2),short)
  }
  if(next!=='avalanche'||left>=3.15)return
  for(let j=0;j<16;j++){
    const a=ease(3.15-left,.31*j-.009*j*j,.31*j-.009*j*j+.43)
    if(!a)break
    const x=Math.sin(j*4)*435+(1-a)*(j%2?-2100:1950),y=Math.cos(j*4)*241-1250*(1-a)
    v.section(x,y,Math.sin(j*7)*.38+.22*(1-a),()=>{
      v.sheet(0,0,1084,782,j%3?paper:'#e0e6f0')
      v.lines(-410,-280,815,3,41,navy,j)
      for(let c=0;c<2;c++)v.lines(-416+c*441,-76,388,14,26,rule,c+j)
    })
  }
}
