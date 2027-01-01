import {createPress,createReprise} from './press.mjs'
import {drawWave} from './wave.mjs'
import {ease} from '../camera/track.mjs'
import {geometryNames} from './geometry-names.mjs'

// Hold-relative clocks, shared by a wheel arrival, a projection and a studio seek.
// The camera may move the article, but never rewinds the local choreography.
export function beats(page,recording){
  const score=document.getElementById('score')
  const effects=[...document.querySelectorAll('audio[data-effect]')]
  const silence=()=>{for(const sound of effects)if(!sound.paused)sound.pause()}
  score?.addEventListener('pause',silence)
  document.addEventListener('visibilitychange',()=>{if(document.hidden)silence()})
  function accent(name){
    if(recording||!score||score.paused||score.muted||document.hidden)return
    const fx=effects.find(a=>a.dataset.effect===name)
    if(!fx)return
    silence()
    fx.volume=Math.min(1,score.volume*(name==='pressure'?1.22:1.85))
    fx.currentTime=0
    fx.play().catch(()=>{})
  }
  const cues=new Map()
  for(const s of page){
    if(['tensor','powers','cohomology'].includes(s.id)){
      cues.set(s,geometryNames(s))
      continue
    }
    const mode=s.dataset.beat
    if(!mode)continue
    const wave=mode==='wave',question=s.id==='unit-reveal',fan=mode==='needle'||s.id==='kakeya'
    const scene=s.querySelector('.words')
    if(mode==='reprise'){
      cues.set(s,createReprise(scene))
      continue
    }
    const press=s.id==='riemann'?createPress(scene):null
    const canvas=scene.querySelector('.wave canvas')
    const kind=s.id==='current'?'flow':'zeros'
    const fx=wave?(kind==='flow'?'pressure':'converge'):question?'press':null
    const typed=wave||mode==='needle'
    const rows=Array.from(scene.querySelectorAll('.voice'))
    const entries=Array.from(scene.querySelectorAll('.entry'))
    const heading=scene.querySelector('h2'),body=scene.querySelector('.answer')
    const fanPlate=scene.querySelector('.needle-plate')
    const number=scene.querySelector('.number')
    const conditions=scene.querySelectorAll('.force-ledger>div')
    const label=scene.querySelector('.voices-label')
    const marks=fanPlate?.querySelectorAll('.dimensions>*')
    const blast=scene.querySelector('.impact'),lead=scene.querySelector('.lead')
    const replyStart=press?.replyStart??(wave?2450:850)
    const tail=rows.length?replyStart+rows.length*860:fan?3200:mode==='batch'?600+entries.length*180:conditions.length?2200:800
    let struck=false,painted,frameTime=Infinity
    function draw(ms){
      if(!canvas)return
      const c=canvas.getContext('2d')
      if(!c)return
      const w=canvas.clientWidth,h=canvas.clientHeight,r=Math.min(recording?2:1.5,devicePixelRatio)
      if(!w||!h)return
      const x=Math.round(w*r),y=Math.round(h*r)
      const t=Math.min(2400,Math.max(0,ms-(kind==='flow'?0:960)))
      if(canvas.width!==x||canvas.height!==y){
        canvas.width=x;canvas.height=y
        painted=null
      }
      if(painted?.t===t&&painted.w===w&&painted.h===h)return
      c.resetTransform()
      c.clearRect(0,0,x,y)
      c.setTransform(x/w,0,0,y/h,0,0)
      drawWave(c,kind,w,h,t)
      painted={t,w,h}
    }
    function appear(el,k,shift=14){
      if(!el)return
      el.style.setProperty('--enter',k)
      el.style.setProperty('--rise',(1-k)*shift+'px')
    }
    function paint(ms,clock){
      press?.frame(clock,ms)
      // Fade the article out for the two quotes, then bring back the sources.
      const delayed=press&&document.documentElement.classList.contains('screening')
      const responseTime=delayed?clock-press.responsesAt:ms
      frameTime=ms
      // Start the press on the first frame, including a cold offline arrival.
      if(ms<0||!Number.isFinite(ms))struck=false
      else if(!struck){
        struck=true
        if(fx&&ms<350)accent(fx)
      }
      if(wave){
        // A single light front. No oscillating full-screen flashes.
        draw(ms)
        const rounding=kind==='flow'?0:480
        const close=ease(ms,rounding-125,rounding+110)
        const fade=ease(ms,rounding+1170,rounding+1660)
        const open=press&&!delayed?ease(ms,press.openAt,press.openAt+490):fade
        lead.style.setProperty('--presence',(1-close+open)*(delayed?1-ease(responseTime,1400,1740)+ease(responseTime,8060,8520):1))
        blast.style.setProperty('--presence',close*(1-fade))
        blast.style.setProperty('--zoom',1+.19*(1-ease(ms,rounding,rounding+360))+.075*open)
        canvas.style.opacity=String(.12+.88*ease(ms,0,kind==='flow'?150:980))
      }
      if(!typed){
        const onScreen=document.documentElement.classList.contains('screening')
        appear(heading,onScreen?1:ms<0?0:ease(ms,question?-90:0,question?120:210),mode==='batch'?16:0)
        heading.style.setProperty('--punch',1+(question?.33:.095)*(onScreen?ease(ms,0,86):1)*(1-ease(ms,86,420)))
      }
      if(conditions.length){
        appear(conditions[0],ease(ms,280,650))
        appear(conditions[1],ease(ms,950,1350))
        appear(body,ease(ms,1570,1990))
      }else if(body)appear(body,ease(ms,typed?0:280,typed?450:690))
      for(const [i,link] of rows.entries()){
        const start=(delayed?8700:replyStart)+i*840
        const v=ease(responseTime,start,start+380)
        appear(link,v,20)
        link.style.visibility=v>0?'visible':'hidden'
      }
      if(label){
        const v=delayed?ease(responseTime,8390,8720):ease(ms,replyStart-310,replyStart+20)
        appear(label,v,4)
        label.style.visibility=v>0?'visible':'hidden'
      }
      for(const [i,el] of entries.entries()){
        const start=fan?360+i*1230:160+i*180
        appear(el,ease(ms,start,start+400),24)
      }
      if(fan){
        const rotor=ease(ms,120,2720)
        fanPlate.style.setProperty('--rotation',(-80+236*rotor)+'deg')
        fanPlate.style.setProperty('--sweep',(360*rotor)+'deg')
        marks.forEach((el,i)=>appear(el,ease(ms,180+i*500,540+i*500),8))
      }
      if(number)appear(number,ease(ms,0,280))
    }
    if(canvas){
      const repaint=()=>draw(frameTime)
      new ResizeObserver(repaint).observe(canvas)
      window.addEventListener('resize',repaint)
    }
    cues.set(s,{paint,typed,tail,intro:press?.intro,linePause:press?.linePause})
  }
  return cues
}
