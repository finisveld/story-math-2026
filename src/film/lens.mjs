// The camera looks down at a plane. All dimensions, including the ink and
// the paper edges, live in that plane. A rest is an actual stationary frame.
export const navy='#101f39', cobalt='#1949c9', blue='#103797', midnight='#071b40'
export const paper='#f6f5ee', pale='#cadeff', gold='#f5cd74', lemon='#e0ff76', red='#b52d42'
export const soft='#54657e',rule='#a9b8cc'
export const clamp=x=>Math.max(0,Math.min(x,1))
export const mix=(a,b,t)=>a+(b-a)*t
export const ease=(t,a,b)=>{const u=clamp((t-a)/(b-a));return u*u*(3-2*u)}
export const tau=Math.PI*2
export const arc=t=>Math.sin(t*Math.PI)
export const key=(n,m=3)=>String(n).padStart(m,'0')
export function pose(t,stops){
  const i=stops.findIndex(s=>s[0]>t)
  if(i<=0)return (i===0?stops[0]:stops.at(-1)).slice(1,5)
  const [a,x,y,w,r=0]=stops[i-1],[b,X,Y,W,R=0,bow=0]=stops[i]
  const f=ease(t,a,b)
  // A dolly moving in a straight line through 3D space has a linear
  // footprint. Interpolate large focal changes exponentially instead.
  const z=Math.pow(W/w,f)
  const d=W===w?f:(z-1)/(W/w-1)
  return [mix(x,X,d),mix(y,Y,d)+bow*arc(f),w*z,mix(r,R,f)]
}
export class Lens{
  constructor(canvas,en,copy,alpha=false){
    this.canvas=canvas
    this.g=canvas.getContext('2d',{alpha})
    this.en=en
    this.copy=copy
    this.metrics=new Map()
    this.stock=new Map()
  }
  word(id){
    const pair=this.copy[id]
    if(!pair)throw Error('Missing film copy '+id)
    return pair[+!this.en]
  }
  resize(w,h){
    const c=this.canvas
    if(c.width!==w||c.height!==h){
      c.width=w;c.height=h
      this.stock.clear()
    }
    this.W=w;this.H=h
    this.unit=Math.min(w,h*16/9)
    this.portrait=h>w
  }
  view(x=0,y=0,span=1600,angle=0){
    const g=this.g,k=this.unit/span
    g.setTransform(k,0,0,k,this.W*.5,this.H*.5)
    g.rotate(angle)
    g.translate(-x,-y)
    g.textAlign='center'
    g.textBaseline='alphabetic'
    g.globalAlpha=1
    this.camera=[x,y,span,angle]
    this.pixel=1/k
  }
  // Keep the extra height on a phone from revealing the next subject.
  framePortrait(){
    if(!this.portrait)return
    const c=this.g,center=this.H*.5,span=this.unit
    c.save()
    c.resetTransform()
    for(const sign of [-1,1]){
      const inner=center+sign*.282*span,outer=center+sign*.331*span
      const veil=c.createLinearGradient(0,inner,0,outer)
      veil.addColorStop(0,this.background+'00')
      veil.addColorStop(1,this.background)
      c.fillStyle=veil
      c.fillRect(0,inner,this.W,sign*center)
    }
    c.restore()
  }
  start(color=paper){
    this.background=color
    const c=this.g,w=this.W,h=this.H
    c.resetTransform()
    c.globalAlpha=1
    if(!this.stock.has(color)){
      const fabric=document.createElement('canvas')
      fabric.width=w;fabric.height=h
      const brush=fabric.getContext('2d')
      brush.fillStyle=color;brush.fillRect(0,0,w,h)
      const light=brush.createRadialGradient(.36*w,.34*h,1,.36*w,.34*h,Math.hypot(.67*w,.68*h))
      light.addColorStop(0,'#ffffff08');light.addColorStop(.65,'#0a246003');light.addColorStop(1,'#08182a14')
      brush.fillStyle=light;brush.fillRect(0,0,w,h)
      if(this.stock.size>=5)this.stock.delete(this.stock.keys().next().value)
      this.stock.set(color,fabric)
    }
    c.drawImage(this.stock.get(color),0,0)
    this.view()
  }
  clear(){
    this.g.resetTransform()
    this.g.clearRect(0,0,this.W,this.H)
    this.view()
  }
  section(x,y,a,fn){
    const c=this.g
    c.save();c.translate(x,y);c.rotate(a);fn();c.restore()
  }
  fade(amount,fn){
    if(amount<=0)return
    const a=this.g.globalAlpha
    this.g.globalAlpha=a*Math.min(1,amount);fn();this.g.globalAlpha=a
  }
  box(x,y,w,h,color){
    const g=this.g;g.fillStyle=color;g.fillRect(x,y,w,h)
  }
  border(x,y,w,h,color,width=1){
    const g=this.g;g.strokeStyle=color;g.lineWidth=width;g.strokeRect(x,y,w,h)
  }
  path(pts,color,width,fill){
    const g=this.g;g.beginPath()
    for(const [x,y] of pts)g.lineTo(x,y)
    if(fill){g.closePath();g.fillStyle=fill;g.fill()}
    if(width>0){g.lineWidth=width;g.strokeStyle=color;g.stroke()}
  }
  line(x,y,X,Y,color,width=1){
    const g=this.g;g.beginPath();g.moveTo(x,y);g.lineTo(X,Y)
    g.lineWidth=width;g.strokeStyle=color;g.stroke()
  }
  dot(x,y,r,color,width=0){
    if(!(r>0))return
    const c=this.g;c.beginPath();c.arc(x,y,r,0,tau)
    if(width){c.strokeStyle=color;c.lineWidth=width;c.stroke()}
    else{c.fillStyle=color;c.fill()}
  }
  text(label,x,y,size,color=navy,max=Infinity,align='center',style=''){
    const g=this.g
    const face=style==='mono'?'Consolas, "Courier New"':style==='sans'?'Arial':'"Times New Roman"'
    const weight=style==='bold'?'bold':style==='italic'?'italic':'500'
    // Measure at a fixed em. Tables never reflow during a move.
    const token=face+weight+label
    let m=this.metrics.get(token)
    if(!m){
      g.font=weight+' 100px '+face+', StorySong, "Noto Serif SC", serif'
      const s=g.measureText(label)
      m=[s.width/100,(s.actualBoundingBoxAscent-s.actualBoundingBoxDescent)/200]
      if(this.metrics.size>3000)this.metrics.clear()
      this.metrics.set(token,m)
    }
    const em=Math.min(size,max/Math.max(.01,m[0]))
    g.fillStyle=color;g.textAlign=align
    g.font=weight+' '+em+'px '+face+', StorySong, "Noto Serif SC", serif'
    g.fillText(label,x,y+em*m[1])
    return em*m[0]
  }
  grid(x,y,w,h,cell,color,width=1){
    const c=this.g;c.beginPath()
    for(let i=x;i<=x+w+.01;i+=cell){c.moveTo(i,y);c.lineTo(i,y+h)}
    for(let i=y;i<=y+h+.01;i+=cell){c.moveTo(x,i);c.lineTo(x+w,i)}
    c.strokeStyle=color;c.lineWidth=width;c.stroke()
  }
  sheet(x,y,w,h,color=paper,depth=1){
    const d=Math.min(w,h)*.014*depth
    this.box(x-w/2+d*1.6,y-h/2+d*2,w,h,'#07183525')
    this.box(x-w/2+d*.7,y-h/2+d,w,h,'#07183529')
    this.box(x-w/2,y-h/2,w,h,color)
    this.border(x-w/2,y-h/2,w,h,'#21325135',Math.max(.4*this.pixel,w*.001))
  }
  lines(x,y,w,count,step,color=rule,seed=1){
    for(let i=0;i<count;i++){
      const k=seed+i
      this.box(x,y+i*step,w*(i===count-1?.52:.82+((k*17)%13)/75),step*.13,color)
    }
  }
  mark(x,y,w,h,f,color=red){
    const g=this.g,a=clamp(f)
    if(a<=0)return
    g.save();g.beginPath()
    g.ellipse(x,y,w,h,-.09,-.36,-.36+6.6*a)
    g.lineWidth=Math.min(w,h)*.06;g.strokeStyle=color;g.stroke()
    g.restore()
  }
}
