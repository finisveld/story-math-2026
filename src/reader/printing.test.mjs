import test from 'node:test'
import assert from 'node:assert/strict'
import {printing,readingStop} from './printing.mjs'

function element(){
  const names=new Set()
  return {nodeType:1,classList:{
    add:name=>names.add(name),contains:name=>names.has(name),
    toggle:(name,on)=>on?names.add(name):names.delete(name)
  }}
}
function line(data,...prefix){
  const childNodes=[...prefix]
  childNodes.push({nodeType:3,data,replaceWith(fragment){
    childNodes.splice(childNodes.indexOf(this),1,...fragment)
  }})
  return {childNodes,contains:el=>childNodes.includes(el)}
}
function article(id,dataset={hold:'2000'}){
  const s={...element(),id,dataset}
  s.anchor={...element(),id:'首-'+id,textContent:'甲',closest:tag=>tag==='section'?s:null}
  const title=line('👩‍🔬',s.anchor,{nodeType:8}), prompt=line('e\u0301？')
  s.head={children:[title,prompt],innerText:'甲👩‍🔬\ne\u0301？',
    querySelector:key=>key==='.prompt'?prompt:key==='.display'?title:null,
    setAttribute(name,value){this[name]=value}}
  s.querySelector=key=>key==='h2'?s.head:null
  s.glyphs=()=>s.head.children.flatMap(l=>l.childNodes).filter(el=>el.nodeType===1)
  return s
}
function setup(t,{hash='',recording=false,segmenter=true,withCallback=true}={}){
  const intro={id:'intro',dataset:{},querySelector:()=>null}
  const a=article('a'), b=article('b',{detail:'',hold:'2000'})
  const c=article('c',{hold:'150'}), mail=article('mail'), d=article('d',{})
  mail.classList.add('mail')
  const page=[intro,a,b,c,mail,d], calls=[]
  const document={documentElement:element(),createElement:element,
    createDocumentFragment:()=>Object.assign([],{append(el){this.push(el)}}),
    getElementById:id=>page.find(s=>s.id===id)??page.find(s=>s.anchor?.id===id)?.anchor}
  const reduce=Object.assign(new EventTarget(),{matches:false})
  const timers=new Map(), frames=new Map(), location={hash}, window=new EventTarget()
  let now=0, serial=0, playing=false
  const env={document,window,location,Node:{TEXT_NODE:3},innerHeight:1000,
    performance:{now:()=>now},
    setTimeout(fn,delay){timers.set(++serial,{fn,at:now+delay});return serial},
    clearTimeout:id=>timers.delete(id),
    requestAnimationFrame(fn){frames.set(++serial,fn);return serial},
    cancelAnimationFrame:id=>frames.delete(id)}
  if(!segmenter)env.Intl={}
  for(const [name,value] of Object.entries(env)){
    const old=Object.getOwnPropertyDescriptor(globalThis,name)
    Object.defineProperty(globalThis,name,{configurable:true,value})
    t.after(()=>{if(old)Object.defineProperty(globalThis,name,old);else delete globalThis[name]})
  }
  const args=[page,reduce,recording,()=>playing]
  const api=withCallback?printing(...args,cursor=>calls.push(cursor)):printing(...args)
  // Fire the one-shot at its deadline, then deliver one animation frame.
  function tick(ms){
    const end=now+ms
    for(const [id,{fn,at}] of timers){
      if(at>end)continue
      timers.delete(id)
      now=at
      fn()
    }
    now=end
    const batch=[...frames.values()]
    frames.clear()
    for(const fn of batch)fn(now)
  }
  function sample(s,offset=0,t=0){api.read({row:{id:s.id,top:2000},t},2000+offset)}
  function dock(s){sample(s);tick(100)}
  return {api,a,b,c,d,mail,calls,timers,frames,tick,sample,dock,location,window,
    hold:(id,fraction)=>api.frame({id,phase:'hold',fraction}),
    travel:id=>api.frame({id,phase:'travel',fraction:.5}),
    play:on=>{playing=on},motion:on=>{reduce.matches=!on;reduce.dispatchEvent(new Event('change'))}}
}

// n=0: pre-hidden; n>0: typing; omitted: settled, including cursor removal.
function ink(s,n){
  assert.equal(s.classList.contains('unprinted'),n!==undefined,s.id)
  const glyphs=s.glyphs()
  assert.equal(glyphs.length,4)
  glyphs.forEach(({classList},i)=>{
    assert.equal(classList.contains('letter-wait'),n!==undefined&&i>=n,`${s.id} wait ${i}`)
    assert.equal(classList.contains('typing'),i===n-1,`${s.id} cursor ${i}`)
  })
}

test('a plain article stays readable through forward and reverse arrivals',t=>{
  const {a,travel,hold}=setup(t,{recording:true})
  document.documentElement.classList.add('screening')
  const visible=()=>a.glyphs().map(g=>!g.classList.contains('letter-wait'))
  travel('intro')
  assert.deepEqual(visible(),[true,true,true,true])
  hold('a',0)
  assert.deepEqual(visible(),[true,true,true,true])
  hold('a',1)
  assert.ok(visible().every(Boolean))
  travel('intro')
  assert.deepEqual(visible(),[true,true,true,true])
})

test('graphemes, title pause, full accessible label and existing anchor survive seeks',t=>{
  const {a,hold,api,calls,frames,dock}=setup(t,{recording:true})
  const glyphs=a.glyphs()
  assert.deepEqual(glyphs.map(el=>el.textContent),['甲','👩‍🔬','e\u0301','？'])
  assert.equal(glyphs[0],a.anchor)
  assert.equal(a.head['aria-label'],a.head.innerText)
  dock(a);ink(a)
  const cursor={id:'a',phase:'hold',fraction:0}
  api.frame(cursor);ink(a,1)
  assert.equal(calls[0],cursor)
  for(const [ms,n] of [[79,1],[80,2],[559,2],[560,3],[640,4],[2000,undefined],[80,2],[80,2]]){
    hold('a',ms/2000);ink(a,n)
  }
  assert.equal(calls.length,9)
  assert.equal(frames.size,0)
  a.glyphs().forEach((el,i)=>assert.equal(el,glyphs[i]))
})

test('short and missing hold durations, reverse seeks and invalid fractions',t=>{
  const {c,d,hold}=setup(t)
  hold('c',.9);ink(c,4)
  hold('c',1);ink(c)
  hold('c',-.2);ink(c,1)
  hold('d',0);ink(c);ink(d,1)
  hold('d',NaN);ink(d)
  hold('d',1.2);ink(d)
})

test('pause owns even a queue-only frame; release restores it but not a manual run',t=>{
  const {api,a,travel,dock,tick,frames}=setup(t)
  travel('intro');ink(a,0)
  dock(a);api.read(null,0);ink(a,0)
  api.release();api.release();ink(a)
  dock(a);ink(a,1)
  api.release();tick(80);ink(a,2)
  api.finish();ink(a)
  dock(a);ink(a)
  assert.equal(frames.size,0)
})

test('only the real successor is hidden; detail and mail are distinct route rows',t=>{
  const {api,a,b,c,mail,d,travel,hold,dock}=setup(t)
  hold('a',0);travel('a');ink(a);ink(b,0)
  travel('b');ink(b);ink(c)
  hold('b-detail',0);ink(b);ink(c)
  travel('b-detail');ink(c,0)
  hold('c',0);ink(c,1)
  travel('c');ink(c);ink(d)
  assert.equal(mail.glyphs().length,1)
  travel('mail');ink(d,0)
  travel('a');ink(d);ink(b,0)
  api.frame(null);ink(b)
  dock(b);ink(b,1)
})

test('one read masks immediately and starts typing without further scroll or reflow',t=>{
  const {a,sample,tick,timers,frames,calls}=setup(t)
  sample(a);ink(a,0)
  assert.equal(timers.size,1)
  assert.equal(frames.size,0)
  tick(250);ink(a,2)
  assert.equal(timers.size,0)
  assert.equal(frames.size,1)
  tick(2000);ink(a)
  assert.equal(frames.size,0)
  assert.equal(calls.length,0)
})

test('a readable incoming question starts before docking and keeps typing through small scrolls',t=>{
  const {a,b,sample,tick,timers,frames,api,dock}=setup(t)
  const row={id:'intro',kind:'blueprint'},next={id:'a',top:2000}
  api.read(readingStop({row,next,t:.58},1000),1580)
  ink(a,0);assert.equal(timers.size,0)
  api.read(readingStop({row,next,t:.91},1000),1910)
  tick(70);sample(a,30);tick(30);ink(a,1)
  sample(a,200,.15);tick(80);ink(a,2)
  sample(a,250,.19);tick(80);ink(a,2)
  assert.equal(frames.size,1)
  dock(b);ink(a);ink(b,1)
  dock(a);ink(a,1);ink(b)
})

test('moving paper starts a question when its headline enters the reading area',()=>{
  const row={kind:'margin'}
  let top=1040
  const next={el:{querySelector:()=>({getBoundingClientRect:()=>({top})})}}
  const locate=()=>readingStop({row,next,t:.61},1000)
  assert.equal(locate(),null)
  top=890;assert.equal(locate().ready,false)
  top=720;assert.equal(locate().ready,true)
})

test('exit and finish revoke the pending job even if an old callback runs on re-entry',t=>{
  const {a,api,sample,timers,frames,tick,dock}=setup(t)
  sample(a)
  const [old]=timers.values()
  api.read(null,0);ink(a)
  assert.equal(timers.size,0)
  sample(a);old.fn();ink(a,0)
  assert.equal(timers.size,1)
  assert.equal(frames.size,0)
  api.finish();ink(a)
  assert.equal(timers.size,0)
  sample(a);api.frame(null);tick(250);ink(a)
  dock(a);ink(a,1)
})

test('playback takeover revokes arrival; a stale timer cannot disturb a paused frame',t=>{
  const {a,b,api,sample,timers,frames,hold,travel,dock}=setup(t)
  sample(a)
  const [old]=timers.values()
  hold('b',.28);ink(a);ink(b,3)
  assert.equal(timers.size,0)
  old.fn();dock(a);ink(a);ink(b,3)
  travel('intro');old.fn();ink(a,0);ink(b)
  assert.equal(timers.size,0)
  assert.equal(frames.size,0)
  api.release();ink(a)
  dock(a);ink(a,1)
})

test('a cancelled manual callback cannot overwrite a paused seek to the same stop',t=>{
  const {a,b,api,dock,frames,hold,travel}=setup(t)
  dock(a);ink(a,1)
  const [stale]=frames.values()
  hold('a',.28);ink(a,3)
  assert.equal(frames.size,0)
  stale(5000);dock(b);ink(a,3);ink(b)
  travel('a');ink(a);ink(b,0)
  hold('a',.28);ink(a,3);ink(b)
  api.finish();ink(a)
})

test('glyph links reveal immediately, chapter links play the question',t=>{
  const {a,b,c,d,dock,location,window,travel,frames}=setup(t,{hash:'#'+encodeURIComponent('首-b')})
  dock(b);ink(b)
  dock(a);ink(a,1)
  location.hash='#c';window.dispatchEvent(new Event('hashchange'))
  ink(a);dock(c);ink(c,1)
  assert.equal(frames.size,1)
  travel('mail');ink(d,0)
  location.hash='#'+encodeURIComponent('首-d');window.dispatchEvent(new Event('hashchange'))
  ink(d);dock(d);ink(d)
  location.hash='#%';window.dispatchEvent(new Event('hashchange'))
})

test('playing blocks manual starts; reduced motion clears queued and running work',t=>{
  const {a,b,dock,play,motion,frames,travel,hold}=setup(t)
  play(true);dock(a);ink(a)
  travel('intro');ink(a,0)
  motion(false);ink(a)
  play(false);dock(a);ink(a)
  hold('b',0);ink(b)
  motion(true);dock(a);ink(a,1)
  motion(false);ink(a)
  assert.equal(frames.size,0)
})

test('a pending arrival is cancelled by motion preference or playback starting before its first frame',t=>{
  const {a,sample,dock,tick,motion,play,timers,frames}=setup(t)
  sample(a);motion(false);ink(a)
  assert.equal(timers.size,0)
  motion(true);sample(a);play(true);tick(250);ink(a)
  assert.equal(frames.size,0)
  play(false);dock(a);ink(a,1)
})

test('pending arrivals honor both hashchange and a hash changed before event delivery',t=>{
  const {a,b,sample,tick,dock,location,window,timers,frames}=setup(t)
  sample(a);location.hash='#b';window.dispatchEvent(new Event('hashchange'))
  ink(a);dock(b);ink(b,1)
  assert.equal(timers.size,0)
  sample(a);ink(a,0)
  location.hash='#'+encodeURIComponent('首-a')
  tick(250);ink(a);dock(a);ink(a)
  assert.equal(frames.size,0)
})

test('four-argument callers need neither a list nor a callback',t=>{
  const {a,api,travel,hold}=setup(t,{withCallback:false})
  travel('intro');ink(a,0)
  hold('a',0);ink(a,1)
  api.release();ink(a)
})

test('without Segmenter the original text remains intact and the callback still receives frames',t=>{
  const {a,travel,hold,calls}=setup(t,{segmenter:false})
  travel('intro');hold('a',0)
  assert.equal(a.head.children[0].childNodes.at(-1).data,'👩‍🔬')
  assert.equal(a.classList.contains('unprinted'),false)
  assert.equal(calls.length,2)
})
