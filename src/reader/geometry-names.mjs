import {clamp,ease,mix} from '../camera/track.mjs'

// Keep the same pieces of type on the page through both substitutions.
// The dates belong to the papers, so only the landed title carries a date.
export const nameLanding=5800

export function namePose(ms){
  return {
    euclidean:1-ease(ms,1200,1360),
    shift:ease(ms,1360,1660),
    arithmetic:ease(ms,1660,1820),
    geometry:1-ease(ms,2600,2790),
    carry:ease(ms,2790,3160),
    synthetic:ease(ms,3160,3350),
    toward:1-ease(ms,4800,5110),
    dock:ease(ms,4800,5470),
    read:ease(ms,5470,nameLanding)
  }
}

function run(root,text){
  const el=document.createElement('span')
  el.textContent=text
  root.append(el)
  return el
}

export function geometryNames(section){
  const en=document.documentElement.lang==='en'
  const rewrite=section.id==='cohomology',zeta=section.id==='powers'
  const article=section.querySelector('article'),heading=section.querySelector('.display')
  const picture=section.querySelector('.product-study')
  const art=picture?.querySelector('svg')
  const stage=document.createElement('div')
  stage.className='insert name-take'
  stage.setAttribute('aria-hidden','true')
  article.append(stage)
  const split=text=>en?text.split(' '):[text.slice(0,2),text.slice(2,4),text.slice(4)]
  const title=id=>split(document.getElementById(id).querySelector('.display').textContent)
  let words=[heading.textContent]
  if(rewrite){
    const [synthetic,,cohomology]=title('cohomology')
    words=[...title('tensor'),title('powers')[0],en?'Toward':'向',en?synthetic.toLowerCase():synthetic,cohomology]
  }
  const type=words.map(text=>run(stage,text))
  const tensor=en?1:0,euclidean=en?0:1
  const ticks=[...section.querySelectorAll('.odd-values g')]
  let frame,clock=Infinity

  // Measure in article coordinates. These stay fixed while two sticky
  // pages share the frame, even on a reverse seek through the join.
  function measure(){
    const box=article.getBoundingClientRect(),target=heading.getBoundingClientRect()
    const w=box.width,h=Math.min(box.height,innerHeight)
    const size=parseFloat(getComputedStyle(stage).fontSize)
    const gap=en?size*.221:0
    // A worker can remeasure mid-title. Measure each English line in its
    // own case, independent of the words last painted on this page.
    if(rewrite&&en){
      type[3].style.textTransform='none'
      type[5].style.textTransform='none'
    }
    const widths=type.map(el=>parseFloat(getComputedStyle(el).width))
    function recase(i,style){
      type[i].style.textTransform=style
      widths[i]=parseFloat(getComputedStyle(type[i]).width)
    }
    function set(ids){
      const length=ids.reduce((n,i)=>n+widths[i],0)+gap*(ids.length-1)
      let x=-length/2
      const positions={}
      for(const i of ids){positions[i]=x;x+=widths[i]+gap}
      return {length,positions}
    }
    const a=set(rewrite?[0,1,2]:[0])
    const b=rewrite?set([3,tensor,2]):a
    if(rewrite&&en)recase(3,'lowercase')
    const c=rewrite?set([4,5,3,6]):a
    if(rewrite&&en)recase(5,'capitalize')
    const final=rewrite?set([5,3,6]):a
    const scale=Math.min(1,w*.88/Math.max(a.length,b.length,c.length))
    const land=parseFloat(getComputedStyle(heading).fontSize)/size
    const fig=picture?.getBoundingClientRect()
    const portrait=clamp((h/w-.8)/1.2)
    frame={w,h,portrait,scale,land,fig,box,x:target.left-box.left,y:target.top-box.top+target.height/2,
      a:a.positions,b:b.positions,c:c.positions,end:final.positions,half:final.length/2}
  }

  function drawProducts(ms,dock){
    const {w,h,fig,box,portrait}=frame
    const paired=ease(ms,300,1610),lift=ease(ms,2680,3560)
    const width=Math.min(w*.88,h*1.12)
    const focus=mix(width,Math.min(width,h*.77),lift)
    const dx=w/2-(fig.left-box.left+fig.width/2)
    const dy=h*(.5+mix(.123,.07,portrait)*lift)-(fig.top-box.top+fig.height/2)
    art.style.transform=`translate(${dx*(1-dock)}px,${dy*(1-dock)}px) scale(${mix(focus/fig.width,1,dock)})`
    art.style.setProperty('--apart',zeta?0:1-paired)
    art.style.setProperty('--sum',zeta?1:ease(ms,1260,2120))
    if(zeta){
      art.style.setProperty('--fold',ease(ms,700,1800))
      for(const [i,el] of ticks.entries()){
        el.style.opacity=ease(ms,1510+260*i,1950+260*i)
      }
    }
  }

  function paint(_,ms){
    const done=clock>=nameLanding
    clock=ms
    const live=ms<nameLanding
    if(done&&!live)return
    section.classList.toggle('naming',live)
    if(!live){
      article.style.removeProperty('--read-in')
      if(art){
        art.removeAttribute('style')
        for(const el of ticks)el.removeAttribute('style')
      }
      return
    }
    if(!frame)measure()
    const {w,h,portrait,x,y,scale,land,a,b,c,end,half}=frame
    const p=namePose(ms)
    article.style.setProperty('--read-in',p.read)
    const baseline=mix(h*(rewrite?.5:mix(.317,.372,portrait)),y,p.dock)
    function place(i,left,opacity){
      const target=end[i]??left
      const dx=mix(w/2+left*scale,x+(target+half)*land,p.dock)
      type[i].style.transform=`translate(${dx}px,${baseline}px) translateY(-50%) scale(${mix(scale,land,p.dock)})`
      type[i].style.opacity=opacity
    }
    if(!rewrite){
      drawProducts(ms,p.dock)
      place(0,a[0],ease(ms,2870,3530))
      return
    }
    place(euclidean,a[euclidean],p.euclidean)
    place(tensor,mix(a[tensor],b[tensor],p.shift),p.geometry)
    place(2,mix(a[2],b[2],p.shift),p.geometry)
    place(3,mix(b[3],c[3],p.carry),p.arithmetic)
    place(4,c[4],p.synthetic*p.toward)
    place(5,c[5],p.synthetic)
    place(6,c[6],p.synthetic)
    if(en){
      type[3].style.textTransform=ms<2880?'none':'lowercase'
      type[5].style.textTransform=ms<5320?'none':'capitalize'
    }
  }
  const reflow=()=>{frame=null;if(clock<nameLanding)paint(0,clock)}
  const observer=new ResizeObserver(reflow)
  observer.observe(article)
  observer.observe(heading)
  document.fonts.ready.then(reflow)
  return {typed:false,paint,tail:nameLanding}
}
