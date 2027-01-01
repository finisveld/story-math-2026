// Original schematic diagrams. The marks in a scorecard are counts, not problem numbers.
const times=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
function figure(body,caption){
 return '<figure><svg viewBox="0 0 380 292" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">'+body+'</svg><figcaption>'+caption+'</figcaption></figure>'
}
function score(n){
 const row=times(6,i=>{
  const x=39+i*61
  return '<g transform="translate('+x+' 146)"><rect x="-24" y="-78" width="48" height="156"/>'+
   times(i<n?7:0,j=>'<path stroke-width="12" d="M-15 '+(60-j*20)+'h30"/>')+'</g>'
 })
 return figure(row,'每题 7 分　／　'+n+' 道满分')
}
function point(i,r){
 const a=i*Math.PI/3
 return [190+Math.cos(a)*r,146+Math.sin(a)*r]
}
function coins(){
 const coin=(x,y,center=false)=>'<g transform="translate('+x+' '+y+')" '+(center?'class="accent"':'')+'><circle r="49"/><circle r="44" stroke-width=".65"/><circle r="2.5" fill="currentColor"/></g>'
 return figure(coin(190,146,true)+times(6,i=>coin(...point(i,98)))+'<path d="M92 146h196" stroke-dasharray="3 4"/>','平面上有六枚硬币能碰到中间那枚')
}
function chart(){
 const grid=(x,n)=>times(200,i=>'<circle cx="'+(x+i%10*15)+'" cy="'+(15+Math.floor(i/10)*13.8)+'" r="3.8" fill="currentColor" stroke="none" opacity="'+(i<n?1:.14)+'"/>')
 return figure(grid(29,200)+'<g class="accent">'+grid(219,51)+'</g>','每点代表十道题　100% 与 25.5%')
}
function party(){
 const edges=times(6,i=>times(i,j=>'<path '+((i-j)%2?'class="accent"':'stroke-dasharray="4 5"')+' d="M'+point(i,135)+'L'+point(j,135)+'"/>'))
 return figure(edges+times(6,i=>'<circle cx="'+point(i,135)[0]+'" cy="'+point(i,135)[1]+'" r="7" fill="currentColor"/>'),'六人之间的十五对关系　／　两种线')
}
function primes(){
 const isPrime=n=>{if(n<2)return false;for(let i=2;i*i<=n;i++)if(n%i===0)return false;return true}
 return figure(times(100,i=>'<text x="'+(29+i%10*36)+'" y="'+(22+28*Math.floor(i/10))+'" stroke="none" fill="currentColor" text-anchor="middle" font-size="19" opacity="'+(isPrime(i+1)?1:.22)+'">'+(i+1)+'</text>'),'从 1 数到 100　／　25 个素数')
}
function curve(){
 // y² = x³ - x + 1 sampled on the real locus. Mark three rational points.
 const upper=[],lower=[]
 for(let i=0;i<=340;i++){
  const x=-1.324717957244746+3.52*(i/340)**2
  const y=Math.sqrt(Math.max(0,x*x*x-x+1))
  upper.push([151+x*94,146-y*43]);lower.push([151+x*94,146+y*43])
 }
 return figure('<path opacity=".32" d="M0 146h380M151 0v292"/><polyline points="'+lower.reverse().concat(upper).join(' ')+'"/>'+[-1,0,1].map(x=>'<circle class="accent" cx="'+(151+94*x)+'" cy="103" r="5" fill="currentColor"/>').join(''),'椭圆曲线上的三个点　／　纵坐标都是 1')
}
export function illustration(id){
 const draw={arithmetic:chart,spheres:coins,silver:()=>score(4),gold:()=>score(5),perfect:()=>score(6),party,why:primes,rank:curve,cohomology:curve}
 return Object.hasOwn(draw,id)?draw[id]():''
}
