import {ease,mix} from './track.mjs'
import {node,rect,write,reveal,drawing,pine,rust,glow,chalk,paper,blue,tint} from './stage.mjs'

// Continue the two equilateral triangles already drawn by the reader.
// This is a zoom exercise, not the asymptotic construction.
export function lattice({a,b,svg,stock}){
  const plane=a.querySelector('#plane'),dash=rect(b.querySelector('.dash'))
  const fixed=Array.from(plane.querySelectorAll('circle'),rect)
  const top=rect(plane.querySelector('[data-handle]'))
  const length=fixed[1].cx-fixed[0].cx
  const ox=fixed[0].cx,oy=fixed[0].cy
  const sign=top.cx<ox?-1:1
  const startX=ox+length*(sign===1?.75:.25),startY=oy-length*Math.sqrt(3)/4
  const links=node('path',{fill:'none',stroke:pine,'stroke-width':2.7},svg)
  const points=node('path',{fill:'none',stroke:pine,'stroke-linecap':'round'},svg)
  const focus=node('line',{stroke:rust,'stroke-linecap':'round'},svg)
  const center={x:innerWidth*.5,y:innerHeight*.5}
  const diagonal=!!plane.querySelector('.extra')
  const label=node('text',{'text-anchor':'middle',x:center.x,y:innerHeight*.91,fill:rust,'font-size':14,'letter-spacing':2},svg)
  label.textContent=document.documentElement.lang==='en'?'Equilateral grid':'等边网格示意'
  return t=>{
    const transition=ease(t,.51,.69)
    stock.style.background=tint(blue,paper,transition)
    const trace=transition<.48?chalk:pine
    write(links,{stroke:trace});write(points,{stroke:trace})
    write(focus,{stroke:transition<.48?glow:rust});write(label,{fill:trace})
    const out=ease(t,.02,.35),pull=ease(t,.09,.73),back=ease(t,.52,.95)
    reveal(a.querySelector('.words'),1-out,-70)
    a.querySelector('.visual').style.opacity=1-ease(t,0,diagonal?.17:.28)
    const q=mix(length,Math.min(innerHeight,innerWidth)/16,pull)
    const cx=mix(startX,center.x,pull),cy=mix(startY,center.y,pull)
    const pos=(i,j)=>[cx+(i+j*sign/2-(sign===1?.75:.25))*q,cy+(.5-j)*q*Math.sqrt(3)/2]
    const n=1+Math.ceil(8*pull)
    let edges='',marks=''
    const radius=mix(.86,Math.min(7.5,innerHeight*.34/q),pull)
    for(let j=1-n;j<=n;j++)for(let i=1-n;i<=n;i++){
      const [x,y]=pos(i,j),d=Math.hypot(x-cx,y-cy)/q
      if(d>radius+.5)continue
      marks+='M'+x+','+y+'h.001'
      for(const [u,v] of [[1,0],[0,1],[-sign,1]]){
        const [xx,yy]=pos(i+u,j+v)
        if(Math.hypot(xx-cx,yy-cy)/q>radius+.5)continue
        const k=ease(radius-d,-.5,.27)
        edges+='M'+x+','+y+'L'+mix(x,xx,k)+','+mix(y,yy,k)
      }
    }
    const alpha=ease(t,diagonal?.01:.15,.23)*(1-ease(t,.65,.83))
    write(links,{d:edges,opacity:alpha*.92})
    write(points,{d:marks,'stroke-width':mix(12,5,pull),opacity:alpha})
    write(label,{opacity:ease(t,.31,.52)*(1-ease(t,.55,.7))})
    const angle=mix(sign*Math.PI/3,0,back),half=mix(q,dash.w,back)/2
    const dx=half*Math.cos(angle),dy=half*Math.sin(angle)
    const x=mix(cx,dash.cx,back),y=mix(cy,dash.cy,back)
    write(focus,{x1:x-dx,y1:y-dy,x2:x+dx,y2:y+dy,'stroke-width':mix(7,1,back),
      opacity:ease(t,diagonal?0:.16,diagonal?.09:.26)*(1-ease(t,.9,1))})
    reveal(b.querySelector('.words'),ease(t,.7,.99),0)
  }
}

export function curve({a,b,svg,stock}){
  const plot=a.querySelector('figure svg'),view=drawing(plot)
  const source=plot.querySelector('polyline')
  const line=node('polyline',{fill:'none',stroke:pine},svg)
  const pins=Array.from(plot.querySelectorAll('circle'),()=>node('circle',{fill:rust},svg))
  const coords=Array.from(source.points,p=>[view.x+p.x*view.scale,view.y+p.y*view.scale])
  const heading=b.querySelector('h2'),r=rect(heading)
  const range=document.createRange()
  range.selectNodeContents(heading)
  const width=range.getBoundingClientRect().width
  const y=r.y+r.h*.97
  source.style.opacity=0
  plot.querySelectorAll('circle').forEach(c=>c.style.opacity=0)
  return t=>{
    const transition=ease(t,.4,.59)
    stock.style.background=tint(blue,paper,transition)
    write(line,{stroke:transition<.48?chalk:pine})
    for(const pin of pins)write(pin,{fill:transition<.48?glow:rust})
    const k=ease(t,.07,.84),fade=1-ease(t,.8,.99)
    reveal(a.querySelector('.words'),1-ease(t,0,.34),-48)
    a.querySelector('figure').style.opacity=1-ease(t,0,.23)
    const focus=Math.sin(k*Math.PI)**2
    const magnify=Math.min(innerWidth*.82/330,innerHeight*.73/277)/view.scale
    const steps=coords.map(([x,yy],i)=>[
      mix(mix(x,r.x+width*i/(coords.length-1),k),innerWidth/2+(x-view.x-view.scale*190)*magnify,focus),
      mix(mix(yy,y,k),innerHeight/2+(yy-view.y-view.scale*146)*magnify,focus)
    ])
    write(line,{points:steps.join(' '),opacity:fade,'stroke-width':mix(1.5*view.scale,1.4,k)+focus})
    pins.forEach((p,i)=>{
      const j=341+Math.round(340*Math.sqrt((1.324717957244746+i-1)/3.52))
      const [cx,cy]=steps[j]
      write(p,{cx,cy,r:mix(5*view.scale,3,k)+4*focus,opacity:fade})
    })
    reveal(b.querySelector('.words'),ease(t,.54,.91),0)
    heading.style.clipPath='inset(0 '+(1-ease(t,.47,.83))*100+'% 0 0)'
  }
}
