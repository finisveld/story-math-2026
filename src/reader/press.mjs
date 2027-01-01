import {waveLayout} from './wave.mjs'
import {ease} from '../camera/track.mjs'

// The interview and its paper backdrop move together as the next date pushes in.
export function createReprise(scene){
  const pile=scene.querySelector('.dispatches')
  const index=scene.querySelector('.past-sources')
  const replies=Array.from(pile.querySelectorAll('.dispatch'))
  const cards=replies.map((el,i)=>{
    const phase=i/(replies.length-1)
    const start=1180+3770*phase
    return {el,start,duration:270-125*phase,turn:i%2?-1:1}
  })
  const before=pile.querySelector('.past-sheet')
  const after=pile.querySelector('.reply-sheet')
  const elapsed=after.querySelector('.elapsed')
  const title=pile.querySelector('.held-title')
  const beats=[
    ['.interview .dateline',5980,6340],
    ['.interview .speaker',6100,6470],
    ['.estimate',6330,6790],
    ['.estimate b',6490,6770],
    ['.original',6610,7010],
    ['.reply-sheet .dateline',10600,10950],
    ['.reply-sheet .speaker',10750,11180],
    ['.today span',11380,11530],
    ['.today strong',11950,12200],
  ].map(([selector,start,end])=>({el:pile.querySelector(selector),start,end}))
  function paint(t){
    // Hold the title in the center from the reply to the original statement.
    // An infinite clock restores the regular reading page.
    title.hidden=!(t>=15600&&Number.isFinite(t)&&document.documentElement.classList.contains('screening'))
    const active=t>=1180
    const show=ease(t,12750,13100)
    index.style.setProperty('--shown',show)
    pile.toggleAttribute('data-rolling',active)
    if(!active)return
    pile.style.setProperty('--night',ease(t,2260,3850))
    const part=ease(t,5780,6370)
    pile.style.setProperty('--shade',part)
    for(const {el,start,duration,turn} of cards){
      if(t<start){el.style.visibility='hidden';continue}
      el.style.visibility='visible'
      const f=1-ease(t,start,start+duration)
      el.style.opacity=1-f
      el.style.transform='translate(-50%,-50%) translate('+turn*f*9+'cqw,'+(-f*21+turn*part*7)+'cqh) rotate(calc(var(--tilt) + '+turn*(8*f+3*part)+'deg)) scale('+(1+.33*f-.055*part)+')'
    }
    const push=ease(t,8870,9520)
    const lift=ease(t,10410,10830)
    elapsed.style.opacity=1-lift
    elapsed.style.transform='translateY('+(-lift*25)+'%) scale('+(1.18-.18*ease(t,9170,9650))+')'
    before.style.transform='translateX('+(-100*push)+'%)'
    after.style.transform='translateX('+(100*(1-push))+'%)'
    for(const {el,start,end} of beats){
      const k=ease(t,start,end)
      el.style.opacity=k
      el.style.transform='translateY('+(1-k)*.19+'em)'
    }
  }
  return {paint,typed:false,tail:13150}
}

// The announcement precedes the typed title. Reactions only start after
// the wave, on its own clock. Nothing here advances on a CSS timer.
export function createPress(scene){
  const lead=scene.querySelector('.lead'),title=lead.querySelector('.display')
  const bulletin=scene.querySelector('.bulletin')
  const declaration=bulletin.querySelector('.declaration')
  const waves=Array.from(bulletin.querySelectorAll('.replies'),group=>group.querySelectorAll('.echo'))
  const intro=2420,linePause=1040,land=620,clearAt=1360
  let now=Infinity,centerX=0,centerY=0,scale=1
  function fit(){
    const w=scene.clientWidth,h=scene.clientHeight
    if(!w||!h||!title.offsetWidth)return
    const {axis,bottom}=waveLayout(w,h)
    bulletin.style.setProperty('--axis',axis*100+'%')
    bulletin.style.setProperty('--guide-end',bottom*100+'%')
    centerX=(w-title.offsetWidth)/2-title.offsetLeft
    centerY=(h-title.offsetHeight)/2-title.offsetTop
    scale=Math.max(1,Math.min(w*.76/title.offsetWidth,h*.43/title.offsetHeight))
    place(now)
  }
  function place(t){
    now=t
    const dt=t-intro
    const distance=1-ease(dt,land,clearAt)
    lead.style.setProperty('--news-x',centerX*distance+'px')
    lead.style.setProperty('--news-y',centerY*distance+'px')
    lead.style.setProperty('--news-scale',1+(scale-1)*distance)
    lead.style.setProperty('--news-label',1-ease(t,0,320)+ease(dt,land+160,clearAt))
  }
  function frame(t,ms){
    place(t)
    // The quoted response follows the entire announcement, even on a cold seek.
    const late=document.documentElement.classList.contains('screening')
    if(late&&ms>=0)ms=t-12100
    const active=t>=0&&(t<intro||ms>=1740&&ms<8520)
    bulletin.toggleAttribute('data-rolling',active)
    if(!active)return
    const words=late?Number(t<intro):ease(t,80,420)*(1-ease(t,intro-380,intro-50))
    declaration.style.opacity=words
    declaration.style.setProperty('--inked',ease(t,490,1020))
    bulletin.style.setProperty('--rail',ease(ms,1740,2130)*(1-ease(ms,7980,8520)))
    waves.forEach((rows,group)=>rows.forEach((el,i)=>{
      // The screening pairs each assessment with its spoken line. Manual reading keeps both groups.
      const second=late?el.dataset.screening==='second':group===1
      const start=(second?5090:1740)+(late?0:395*i)
      const end=(second?7830:4500)+(late?0:70*i)
      const k=ease(ms,start,start+360)
      const exit=ease(ms,end,end+390)
      el.style.opacity=k*(1-exit)
      el.style.setProperty('--offset',(2.6*(1-k)+1.5*exit)+'cqw')
      el.style.setProperty('--beam',1-ease(ms,start+180,start+600))
    }))
  }
  const observer=new ResizeObserver(fit)
  observer.observe(scene)
  observer.observe(title)
  fit()
  return {intro,linePause,frame,openAt:8300,replyStart:8940}
}
