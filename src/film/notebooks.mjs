import {cobalt,ease,gold,lemon,midnight,navy,paper,red,rule,soft} from './lens.mjs'
import {affine} from './review.mjs'

// Return to the curve in pointTables. This familiar pair is independent of
// the new manuscripts. https://www.lmfdb.org/EllipticCurve/Q/32/a/3
// https://www.lmfdb.org/ModularForm/GL2/Q/holomorphic/32/2/a/a/
const prime=5
const points=affine(prime)
const count=points.length+1
const trace=prime+1-count
const coefficient=-2
const signed=n=>String(n).replace('-','−')

const captions={
  example:['Known example','已知例子'],
  curve:['Elliptic curve','椭圆曲线'],
  form:['Modular form','模形式'],
  term:['Coefficient of q⁵','q⁵ 的系数']
}

function leaf(v,x,heading,t,draw){
  const tilt=x<0?-1:1
  const rest=ease(t,1.12,2.18)
  v.section(x,42+tilt*12*(1-rest),tilt*.048*(1-rest),()=>{
    v.sheet(2,5,650,676,cobalt)
    v.sheet(6,8,624,655,'#bbc8d9',.4)
    v.sheet(0,0,626,652,paper,.6)
    for(let y=-261;y<=262;y+=58){
      v.dot(-282,y,8,navy)
      v.line(-331,y,-282,y,rule,6)
      v.line(-330,y-2,-282,y-2,paper,2)
    }
    v.line(-244,-217,280,-217,rule,3)
    v.text(heading,18,-269,68,navy,510)
    v.section(18,0,0,draw)
  })
}

function equation(v,t){
  v.text('y² = x³ − x',0,-160,74,navy,490)
  v.grid(-224,-85,156,156,39,rule,3)
  for(const [i,[x,y]] of points.entries()){
    const at=1.63+i*.127
    v.dot(-224+x*39,71-y*39,12*ease(t,at,at+.21),cobalt)
  }
  v.fade(ease(t,2.46,2.93),()=>{
    v.text(points.length+' + 1 = '+count,100,-8,76,navy,290)
  })
  v.fade(ease(t,3,3.47),()=>{
    v.text(prime+' + 1 − '+count,0,133,88,navy,495)
  })
}

function form(v,t,caption){
  v.text('q',30,-157,90,navy,90,'left')
  v.text('q⁵',30,-48,90,navy,155,'left')
  v.text('−3',-60,54,82,soft)
  v.text('q⁹ + …',30,54,82,soft,224,'left')
  v.fade(ease(t,3.51,4.05),()=>{
    v.text(caption,0,150,66,navy,481)
  })
  const reveal=ease(t,4.1,4.47)
  v.fade(1-reveal,()=>{
    v.text('?',-60,-48,84,soft)
    v.line(-112,-6,-8,-6,rule,4)
  })
  v.fade(reveal,()=>v.text(signed(coefficient),-60,-48,87,cobalt))
  v.mark(-60,-48,68,50,ease(t,4.31,4.89),red)
}

export function notebooks(v,{local,short}){
  const t=short?local:local/1.2
  const word=key=>captions[key][+!v.en]
  v.start(midnight)
  v.text(word('example'),-34,-371,66,paper,472,'right')
  v.text('p = '+prime,35,-371,88,gold,327,'left','italic')
  v.line(-1,-399,-1,-338,rule,3)
  leaf(v,-360,word('curve'),t,()=>equation(v,t))
  leaf(v,360,word('form'),t,()=>form(v,t,word('term')))

  // The count itself is eight. The Frobenius trace matches the coefficient.
  for(const [side,n] of [[-1,trace],[1,coefficient]]){
    const x=side*360+18
    v.fade(ease(t,4.87,5.25),()=>{
      v.box(x-125,228,250,126,lemon)
      v.text(signed(n),x,292,120,navy)
    })
  }
  v.fade(ease(t,5.23,5.7),()=>{
    v.text('=',0,291,117,lemon)
  })
}
