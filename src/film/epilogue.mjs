import {paper,navy,midnight,cobalt,lemon,pale,clamp,ease,mix} from './lens.mjs'
import {drawStory} from '../lib/story-ident.mjs'
import {enter,keystrokes,exchange,identAt} from '../lib/epilogue.mjs'

// Measure the complete line. A partial reply always grows from its
// original left edge, on the final baseline, even across the descender in "yet".
function line(v,label,full,x,y,size,max,ink,caret,accent){
  const g=v.g
  g.font='500 '+size+'px "Times New Roman", StorySong, "Noto Serif SC", serif'
  size*=Math.min(1,max/g.measureText(full).width)
  g.font='500 '+size+'px "Times New Roman", StorySong, "Noto Serif SC", serif'
  const metrics=g.measureText(full)
  const baseline=y+(metrics.actualBoundingBoxAscent-metrics.actualBoundingBoxDescent)/2
  g.textAlign='left'
  g.fillStyle=ink
  g.fillText(label,x,baseline)
  const edge=x+g.measureText(label).width+size*.075
  if(caret)v.box(edge,baseline-size*.72,size*.087,size*.8,accent)
  return edge
}

function year(v,late,progress,x,y,caret){
  const color=late?paper:navy,accent=late?lemon:cobalt
  const em=mix(640,166,progress)
  line(v,late?'2027':'1967','2027',mix(-640,x,progress),mix(0,y,progress),em,1400,color,caret,accent)
}

// Start on the same blank sheet as the preceding overhead shot. The
// cursor becomes the centre of the blue reveal and resolves into 2027.
function bridge(v,ms,state,x,y){
  const k=ease(ms,6470,7420),open=ease(ms,9450,11350)
  const g=v.g
  const edge=line(v,state.sum,'1967 + 60 =',mix(x,-620,k),mix(y,0,k),mix(166,226,k),1250,navy,
    k===1&&ms<9450&&(ms<8680||(ms-8680)%880<500),cobalt)
  if(!open)return
  const cx=mix(edge,0,open),r=open*Math.hypot(v.W,v.H)*840/v.unit
  g.save()
  g.beginPath()
  g.arc(cx,0,r,0,Math.PI*2)
  g.clip()
  v.start(midnight)
  v.fade(ease(ms,9920,11060),()=>year(v,true,0,0,0,false))
  g.restore()
}

export function epilogue(copy){
  const keys=[keystrokes(copy,false),keystrokes(copy,true)]
  return function draw(v,id,ms){
    const late=id==='year-2027'
    const state=exchange(keys[+late],late,ms)
    if(late&&ms>=identAt){
      v.start('#000')
      v.g.save()
      v.g.resetTransform()
      drawStory(v.g,v.W,v.H,ms-identAt)
      v.g.restore()
      return state
    }
    const ink=late?paper:navy,accent=late?lemon:cobalt
    const t=ms-(late?enter:0)
    const narrow=clamp((v.H/v.W-.65)*1.2)
    const x=-535-100*narrow,y=-232-208*narrow
    const answerY=-y*.85
    const pull=ease(t,late?-650:200,late?110:1010)
    v.start(late?midnight:paper)
    if(!late&&ms>=6470){
      bridge(v,ms,state,x,y)
      return state
    }
    year(v,late,pull,x,y,t>=0&&!state.ask&&state.cursor)
    v.fade(pull*(late?1:1-ease(ms,5990,6470)),()=>{
      const rule=late?pale:navy
      v.box(x,y*.48,-2*x,Math.max(v.pixel,1.6),rule+'52')
      const size=136+36*narrow
      if(state.ask)line(v,state.ask,copy.ask,x,0,size,-2*x-24,ink,!state.reply&&state.cursor,accent)
      if(state.waiting){
        for(let i=0;i<3;i++){
          const bounce=Math.sin(Math.PI*clamp((t-2920-i*142)/560))
          v.dot(x+14+i*49,answerY-27*bounce,13,accent)
        }
      }
      if(state.reply)line(v,state.reply,late?copy.late:copy.early,x,answerY,166+50*narrow,-2*x,
        accent,state.cursor,accent)
    })
    if(late&&ms>=10350){
      v.fade(ease(ms,10350,11040),()=>v.box(-v.W*v.pixel,-v.H*v.pixel,2*v.W*v.pixel,2*v.H*v.pixel,'#000'))
    }
    return state
  }
}
