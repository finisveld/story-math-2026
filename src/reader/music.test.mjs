// Run node --test src/reader/music.test.mjs without a DOM, media files or network.
import test from 'node:test'
import assert from 'node:assert/strict'
import {music} from './music.mjs'

const setting='finisveld:math-2026:score', position=setting+':position'
const now=1770000000000
const mark=(time,at=now)=>JSON.stringify({time,at})
const flush=()=>new Promise(resolve=>setImmediate(resolve))
const denied=()=>Object.assign(new Error('autoplay denied'),{name:'NotAllowedError'})

function target(fields={}){
  const listeners=new Map()
  return Object.assign(fields,{
    addEventListener(type,fn){
      if(!listeners.has(type))listeners.set(type,[])
      listeners.get(type).push(fn)
    },
    emit(type,props){
      const event={type,target:this,...props}
      for(const fn of listeners.get(type)??[])fn(event)
    }
  })
}
function player(){
  return target({
    volume:1,paused:true,currentTime:0,duration:240,error:null,requests:[],loads:0,
    play(){
      // paused may flip before the playing event or settlement of play().
      this.paused=false
      const call={time:this.currentTime}
      this.requests.push(call)
      return new Promise((resolve,reject)=>Object.assign(call,{resolve,reject}))
    },
    pause(){this.paused=true},
    load(){this.loads++;this.paused=true;this.error=null;this.currentTime=0}
  })
}
test('the hosted score waits for a gesture even on a visible page', t=>{
  const audio=Object.assign(player(),{preload:'none',currentSrc:'https://example.org/score.mp3'})
  const {open}=sandbox(t)
  const {gesture,visibility}=open({audio})
  visibility(false)
  assert.equal(audio.requests.length,0)
  gesture('pointerup')
  assert.equal(audio.requests.length,1)
})
function storage(){
  const data=new Map()
  return {
    getItem:key=>data.get(key)??null,
    setItem:(key,value)=>data.set(key,String(value)),
    removeItem:key=>data.delete(key)
  }
}
function sandbox(t){
  const keys=['window','document','localStorage','sessionStorage']
  const saved=keys.map(key=>Object.getOwnPropertyDescriptor(globalThis,key))
  const clock=Date.now
  t.after(()=>{
    Date.now=clock
    keys.forEach((key,i)=>{
      if(saved[i])Object.defineProperty(globalThis,key,saved[i])
      else delete globalThis[key]
    })
  })
  Date.now=()=>now
  const local=storage(), session=storage()
  function open({audio=player(),hidden=false,noStorage=false}={}){
    const win=target(), status={}, attrs={}, icon={}, body={}
    const button=target({
      contains:node=>node===icon || node===button,
      setAttribute:(name,value)=>{attrs[name]=value}
    })
    const doc=target({hidden,querySelector:s=>s==='#music-state'?status:null})
    const access=store=>{
      if(noStorage)throw new Error('storage unavailable')
      return store
    }
    Object.defineProperties(globalThis,{
      window:{configurable:true,value:win},document:{configurable:true,value:doc},
      localStorage:{configurable:true,get:()=>access(local)},
      sessionStorage:{configurable:true,get:()=>access(session)}
    })
    const {transfer}=music(audio,button)
    const gesture=(type,props)=>doc.emit(type,{isTrusted:true,target:body,...props})
    function tap(){
      gesture('pointerup',{target:icon})
      gesture('click',{target:icon})
      button.emit('click',{target:icon})
    }
    function feedback(text,on=true){
      assert.equal(status.textContent,text)
      assert.equal(attrs['aria-label'],'背景音乐 · '+text)
      assert.equal(attrs['aria-checked'],String(on))
    }
    function visibility(hidden){doc.hidden=hidden;doc.emit('visibilitychange')}
    return {audio,win,gesture,tap,feedback,visibility,transfer,icon}
  }
  return {open,local,session}
}

test("Music defaults on and the label waits for playing even when play sets paused=false",async t=>{
  const {audio,win,gesture,feedback}=sandbox(t).open()
  assert.equal(audio.volume,.46)
  assert.equal(audio.requests.length,1)
  win.emit('pageshow',{persisted:false})
  gesture('click')
  audio.emit('play')
  assert.equal(audio.requests.length,1)
  feedback('点按页面播放')
  audio.emit('playing')
  feedback('播放中')
  audio.requests[0].resolve()
  await flush()
  audio.pause();audio.emit('pause')
  feedback('点按页面播放')
  gesture('click')
  audio.emit('pause') // queued for the previous playback; now unpaused
  audio.requests[1].resolve()
  await flush()
  feedback('播放中')
})

test("After autoplay denial, each valid gesture retries only once even if pointerup fails before click",async t=>{
  const {audio,win,gesture,feedback,visibility,icon}=sandbox(t).open()
  audio.requests[0].reject(denied())
  await flush()
  feedback('点按页面播放')
  win.emit('pageshow')
  visibility(true);visibility(false)
  for(const props of [{isTrusted:false},{target:icon},{target:{closest:s=>s==='#cut'}},
    {ctrlKey:true},{metaKey:true},{altKey:true},{button:2}])gesture('click',props)
  gesture('keydown',{key:'Tab'})
  gesture('keydown',{key:'a',repeat:true})
  assert.equal(audio.requests.length,1)
  gesture('pointerup')
  audio.requests[1].reject(denied())
  await flush()
  gesture('click')
  assert.equal(audio.requests.length,2)
  gesture('keydown',{key:'Enter'})
  audio.requests[2].reject(denied())
  await flush()
  gesture('click')
  assert.equal(audio.requests.length,3)
  gesture('click')
  audio.requests[3].resolve()
  await flush()
  feedback('播放中')
})

test("Turning music off blocks late success, playing events and gestures until re-enabled",async t=>{
  const {open,local}=sandbox(t)
  const {audio,tap,gesture,feedback}=open()
  tap()
  assert.equal(local.getItem(setting),'off')
  assert.equal(audio.paused,true)
  audio.paused=false
  audio.requests[0].resolve()
  await flush()
  assert.equal(audio.paused,true)
  audio.paused=false;audio.emit('playing')
  assert.equal(audio.paused,true)
  gesture('click')
  feedback('已关闭',false)
  assert.equal(audio.requests.length,1)
  tap()
  assert.equal(local.getItem(setting),'on')
  assert.equal(audio.requests.length,2)
  audio.requests[1].reject(denied())
  await flush()
  feedback('点按页面播放')
  tap() // A switch click during permission denial must turn off, not unlock.
  feedback('已关闭',false)
  assert.equal(local.getItem(setting),'off')
  assert.equal(audio.requests.length,2)
})

test("Hidden tabs stop playback and stale rejections cannot cancel the next visible request",async t=>{
  const {audio,visibility,gesture,feedback,win}=sandbox(t).open({hidden:true})
  gesture('click');win.emit('pageshow')
  assert.equal(audio.requests.length,0)
  visibility(false);visibility(true)
  assert.equal(audio.paused,true)
  audio.paused=false;audio.emit('play')
  assert.equal(audio.paused,true)
  visibility(false)
  audio.requests[0].reject({name:'NotSupportedError'})
  await flush()
  feedback('点按页面播放')
  assert.equal(audio.paused,false)
  audio.requests[1].resolve()
  await flush()
  feedback('播放中')
  visibility(true)
  feedback('点按页面播放')
  audio.paused=false;audio.emit('playing')
  assert.equal(audio.paused,true)
})

test("A pending play stays unique while paused and stale promises cannot settle a newer request",async t=>{
  const {audio,win,gesture,feedback}=sandbox(t).open()
  audio.paused=true
  gesture('keydown',{key:'a'});win.emit('pageshow')
  assert.equal(audio.requests.length,1)
  win.emit('storage',{key:setting,newValue:'off'})
  feedback('已关闭',false)
  win.emit('storage',{key:setting,newValue:'on'})
  audio.requests[0].resolve()
  await flush()
  feedback('点按页面播放')
  audio.paused=true
  gesture('click')
  assert.equal(audio.requests.length,2)
  audio.paused=false;audio.requests[1].resolve()
  await flush()
  feedback('播放中')
})

test("A muted 153 s position survives a second edition switch before metadata and is consumed once",t=>{
  const {open,local,session}=sandbox(t)
  const first=open()
  first.audio.currentTime=153
  first.tap();first.transfer()
  assert.equal(session.getItem(position),mark(153))
  const slow=player()
  Object.defineProperty(slow,'currentTime',{get:()=>0,set(){throw new Error('not ready')}})
  const second=open({audio:slow})
  assert.equal(session.getItem(position),null)
  second.feedback('已关闭',false)
  assert.equal(slow.requests.length,0)
  second.transfer()
  assert.equal(session.getItem(position),mark(153))
  const third=open()
  assert.equal(third.audio.currentTime,153)
  assert.equal(session.getItem(position),null)
  assert.equal(third.audio.requests.length,0)
  third.tap()
  assert.equal(local.getItem(setting),'on')
  assert.equal(third.audio.requests[0].time,153)
  assert.equal(open().audio.currentTime,0)
})

test("A deferred seek ignores play, retries on loadedmetadata or playing and never rewinds",t=>{
  const {open,session}=sandbox(t)
  for(const event of ['loadedmetadata','playing']){
    session.setItem(position,mark(153,now-29999))
    const audio=player()
    let ready=false,time=7
    Object.defineProperty(audio,'currentTime',{get:()=>time,set(value){if(ready)time=value}})
    const {feedback}=open({audio})
    assert.equal(time,7)
    ready=true;audio.emit('play')
    assert.equal(time,7)
    feedback('点按页面播放')
    audio.emit(event)
    assert.equal(time,153)
    if(event==='loadedmetadata')audio.emit('playing')
    feedback('播放中')
    time=154;audio.emit('playing');audio.emit('loadedmetadata')
    assert.equal(time,154)
  }
})

test("Transfer prevents restarts until BFCache return restores the preference and position",async t=>{
  const {open,local,session}=sandbox(t)
  const {audio,win,feedback,visibility,transfer,tap}=open()
  audio.currentTime=17
  transfer()
  assert.equal(audio.paused,true)
  assert.equal(session.getItem(position),mark(17))
  win.emit('pagehide')
  visibility(false)
  win.emit('storage',{key:setting,newValue:'on'})
  win.emit('pageshow',{persisted:false})
  audio.paused=false;audio.requests[0].resolve()
  await flush()
  assert.equal(audio.paused,true)
  local.setItem(setting,'off');session.setItem(position,mark(82))
  win.emit('pageshow',{persisted:true})
  feedback('已关闭',false)
  assert.equal(audio.requests.length,1)
  assert.equal(session.getItem(position),null)
  tap()
  assert.equal(audio.requests[1].time,82)
  win.emit('pagehide')
  assert.equal(audio.paused,true)
  assert.equal(session.getItem(position),null)
  win.emit('pageshow',{persisted:true})
  assert.equal(audio.requests[2].time,82)
})

test("Transfers accept zero and exclude the exact end, and restores reject expired or malformed data",t=>{
  const {open,local,session}=sandbox(t)
  local.setItem(setting,'off')
  // Both sides of an edition switch accept zero and exclude the exact end.
  for(const time of [0,239.999]){
    const first=open()
    first.audio.currentTime=time
    first.transfer()
    assert.equal(session.getItem(position),mark(time))
    const audio=player()
    audio.currentTime=7
    open({audio})
    assert.equal(audio.currentTime,time)
    assert.equal(session.getItem(position),null)
  }
  for(const raw of ['{','null','{}',mark(10,now-30000),mark(10,now+1),mark(10,String(now)),
    mark(-1),mark('5'),mark(null),mark(240),mark(241),`{"time":1e999,"at":${now}}`]){
    session.setItem(position,raw)
    const audio=player()
    audio.currentTime=7
    open({audio})
    assert.equal(audio.currentTime,7,raw)
    assert.equal(session.getItem(position),null,raw)
  }
  for(const time of [-1,NaN,Infinity,240,241]){
    const page=open()
    page.audio.currentTime=time
    page.transfer()
    assert.equal(session.getItem(position),null)
  }
})

test("Persistent NotSupportedError allows off/on/off toggles without reloading on ordinary input",async t=>{
  const {open,local}=sandbox(t)
  const {audio,feedback,tap,gesture,visibility}=open()
  async function fail(index){
    audio.requests[index].reject({name:'NotSupportedError'}) // audio.error can still be null
    await flush()
    feedback('播放失败')
    gesture('keydown',{key:'a'});gesture('pointerup');gesture('click');gesture('click')
    visibility(true);visibility(false)
    feedback('播放失败')
    assert.equal(audio.loads,index)
    assert.equal(audio.requests.length,index+1)
  }
  await fail(0)
  tap()
  feedback('已关闭',false)
  assert.equal(local.getItem(setting),'off')
  assert.equal(audio.loads,0)
  assert.equal(audio.requests.length,1)
  tap()
  feedback('点按页面播放')
  assert.equal(local.getItem(setting),'on')
  await fail(1)
  tap()
  feedback('已关闭',false)
  assert.equal(local.getItem(setting),'off')
  assert.equal(audio.paused,true)
  assert.equal(audio.loads,1)
  assert.equal(audio.requests.length,2)
})

test("After a transient media failure, re-enabling music reloads once and resumes playback",async t=>{
  const {audio,feedback,tap,gesture}=sandbox(t).open()
  audio.currentTime=22
  audio.error={code:3}
  audio.requests[0].reject(new Error('decode'))
  await flush()
  feedback('播放失败')
  gesture('click');gesture('keydown',{key:'Enter'})
  tap()
  feedback('已关闭',false)
  assert.equal(audio.loads,0)
  assert.equal(audio.requests.length,1)
  tap()
  assert.equal(audio.requests[1].time,22)
  audio.requests[1].resolve()
  await flush()
  feedback('播放中')
  gesture('pointerup');gesture('click')
  assert.equal(audio.loads,1)
  assert.equal(audio.requests.length,2)
})

test("After a media error, stale rejection respects external mute and external enable skips reload",async t=>{
  const {audio,feedback,win,gesture}=sandbox(t).open()
  audio.error={code:2};audio.emit('error')
  feedback('播放失败')
  win.emit('storage',{key:setting,newValue:'off'})
  audio.requests[0].reject(denied())
  await flush()
  feedback('已关闭',false)
  win.emit('storage',{key:setting,newValue:'on'})
  gesture('click')
  feedback('播放失败')
  assert.equal(audio.loads,0)
  assert.equal(audio.requests.length,1)
})

test("With read-only storage, BFCache preserves local mute over an outdated saved preference",t=>{
  const {open,local,session}=sandbox(t)
  local.setItem(setting,'on')
  local.setItem=session.setItem=()=>{throw new Error('quota')}
  const {tap,win,feedback,audio,transfer}=open()
  tap();win.emit('pagehide');win.emit('pageshow',{persisted:true})
  feedback('已关闭',false)
  assert.equal(audio.requests.length,1)
  tap()
  assert.equal(audio.requests.length,2)
  transfer()
  assert.equal(audio.paused,true)
})

test("Playback recovers from blocked storage, synchronous throws and legacy play without a Promise",t=>{
  const audio=player()
  let calls=0
  audio.play=()=>{if(++calls===1)throw denied();audio.paused=false}
  const {feedback,gesture,win,tap,transfer}=sandbox(t).open({audio,noStorage:true})
  feedback('点按页面播放')
  gesture('keydown',{key:'a'})
  feedback('点按页面播放')
  audio.emit('playing')
  feedback('播放中')
  tap();win.emit('pagehide');win.emit('pageshow',{persisted:true})
  feedback('已关闭',false)
  tap()
  assert.equal(calls,3)
  transfer()
  assert.equal(audio.paused,true)
})
