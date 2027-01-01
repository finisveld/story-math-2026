import {mix,ease} from './track.mjs'
import {node,write} from './stage.mjs'

// The nearest printed edge may be the words, a caption or the board's
// controls. Measure the grid items in their actual layout, not DOM order.
function clearance(section,side,join){
  const article=section.firstElementChild
  if(!article)return 0
  const gaps=[]
  for(const item of article.children){
    const mark=item.getBoundingClientRect()
    if(mark.height)gaps.push(side==='top'?mark.top-join:join-mark.bottom)
  }
  return gaps.length?Math.max(0,Math.min(...gaps)):0
}

function paper({a,b,stock,from,to}){
  if(from===to)return from
  // Read the live join in fixed-layer coordinates. A tall article may scroll
  // for several screens before its trailing margin reaches the viewport.
  const {top,height}=stock.getBoundingClientRect()
  const join=b.getBoundingClientRect().top
  const y=join-top
  if(y>=height)return from
  if(y<=0)return to

  // Only measure the ink while the join is on screen. Interpolate inside
  // the blank gap, landing on solid paper at either end in both directions.
  const foot=clearance(a,'bottom',join),head=clearance(b,'top',join)
  const seam=y+mix(-foot,head,y/height)
  return seam<=0?to:seam>=height?from:
    `linear-gradient(${from} ${seam}px,${to} ${seam}px)`
}

export function margin(shot){
  // A short, ruled scale sits in the paper gutter between two ordinary
  // pages. Never overlay the reading area of a tall article.
  const fits=[shot.a,shot.b].every(el=>el.firstElementChild.offsetHeight<=innerHeight+2)
  const w=Math.min(200,innerWidth*.32)
  const scale=fits&&node('path',{stroke:'#1647c0','stroke-width':1,fill:'none'},shot.svg)
  // Repaint both properties together even on re-entry from a clipped shot.
  // The articles, their rules and controls stay in normal scroll motion.
  return t=>{
    shot.stock.style.background=paper(shot)
    shot.stock.style.clipPath='none'
    if(!scale)return
    const y=shot.b.getBoundingClientRect().top
    const x=(innerWidth-w)/2, tip=w*ease(t,.22,.65)
    let d='M'+x+' '+y+'h'+tip
    for(let i=0;i<=10&&w*i/10<=tip;i++){
      const h=i%5===0?5:2
      d+=' M'+(x+w*i/10)+' '+(y-h)+'v'+(2*h)
    }
    write(scale,{d,opacity:.42*ease(t,.21,.43)*(1-ease(t,.6,.79))})
  }
}
