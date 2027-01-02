import {ease} from './camera/track.mjs'
import {dialogue,isClosing,firstLength,lastLength} from './lib/epilogue.mjs'
import {epilogue} from './film/epilogue.mjs'
import {endingSound} from './reader/ending-sound.mjs'
import {endingPages} from './reader/ending.mjs'
import {passages} from './reader/passages.mjs'
import {theatre} from './film/theatre.mjs'
import {pianoCues} from './reader/piano.mjs'
import {shotLength} from './director/projection.mjs'
import {setCopy} from './reader/typesetting.mjs'
import { landingAt } from './camera/coast.mjs'
import { createStoryCamera } from './camera/shot-settle.mjs'
import { camera } from './camera/camera.mjs'
import { passage } from './camera/track.mjs'
import { sample } from './geometry/unit.mjs'
import { createRenderer } from './geometry/render.mjs'
import { createPainter } from './wall/painter.mjs'
import { beats } from './reader/beats.mjs'
import { printing } from './reader/printing.mjs'
import { createTitleRoll } from './reader/roll.mjs'
import { music } from './reader/music.mjs'
import { studio } from './director/studio.mjs'
import { connect } from './geometry/controls.mjs'
import { makePageLink, readLink } from './transfer/links.mjs'
import { connectMenu } from './reader/menu.mjs'
import { capture, restore } from './place/place.mjs'
import { splitSources } from './place/sources.mjs'
import { resolveMark } from './marks/resolve.mjs'
import { bookmarks } from './marks/bookmarks.mjs'
import { track } from './marks/resume.mjs'
import { catalogue } from './catalog/reader.mjs'
import { desk } from './wall/desk.mjs'
import { playback } from './director/playback.mjs'

const one = s=>document.querySelector(s)
const all = s=>[...document.querySelectorAll(s)]
const en=document.documentElement.lang==='en'
const page = all('main section')
const short=document.documentElement.dataset.length==='short'
const authoredHolds=new Map(page.map(section=>[section.id,Number(section.dataset.hold)]))
let timingEdits={}
function lengthOf(id){
  return timingEdits[id]??shotLength(id,authoredHolds.get(id),short)
}
const cohomology=one('#cohomology')
const beforeNames=cohomology.previousElementSibling.id
const reduce = matchMedia('(prefers-reduced-motion: reduce)')
const board = one('#plane')
const recording=(location.protocol==='file:'||location.hostname==='127.0.0.1'||location.hostname==='localhost')&&new URLSearchParams(location.search).has('studio')
if(recording)document.documentElement.classList.add('recording')
if(!en)setCopy(page)
const exchange=dialogue(document)
const closing=epilogue(exchange)
const house=theatre(en,page)
const showPassage=passages(page)
const ending=endingPages(closing)
let directedEnding=null
const render=createRenderer(board,one('.keys output'))
let offset = sample(0)
let free = false
function draw(next){
  offset=next
  render(next)
}
function claim(){takeControl();printer.show('unit-distance');free=true}
connect(board,{read:()=>offset,draw,takeOver:claim})
one('#square').onclick=()=>{claim();draw(sample(0))}
one('#solve').onclick=()=>{claim();draw(sample(1))}

const wall=one('#papers article')
const total=wall.querySelector('.number')
const paperCanvas=document.createElement('canvas')
paperCanvas.setAttribute('aria-hidden','true')
const stack=document.createElement('figure')
const counter=document.createElement('figcaption')
stack.append(paperCanvas,counter)
wall.append(stack)
let painter
const g=paperCanvas.getContext('2d')
function paintWall(){
  const w=paperCanvas.clientWidth,h=paperCanvas.clientHeight
  if(!w||!h)return
  const dpr=Math.min(2,devicePixelRatio)
  paperCanvas.width=w*dpr;paperCanvas.height=h*dpr
  g.setTransform(paperCanvas.width/w,0,0,paperCanvas.height/h,0,0)
  painter=createPainter(desk(w,h,722),g)
}
function expose(progress){
  if(!painter)return
  const marked=reduce.matches?1:clamp((progress-.84)/.12)
  const count=painter.paint(clamp(progress/.82),reduce.matches,marked)
  if(total.textContent!==String(count))total.textContent=count
  const label=en?count+' / 722 in view'+(marked>.5?' · 10.07 · 3 withdrawn':''):'画面内　'+count+' / 722 篇'+(marked>.5?'　10.07 · 3 篇撤回':'')
  if(counter.textContent!==label)counter.textContent=label
}

const lens=camera(page)
let player,frame,rehearsal,running=false
const titles=one('#titles')
const beforeTitles=titles?.closest('section').previousElementSibling?.id
const titleRoll=createTitleRoll(titles)
let readingTitles=false
function inspectTitles(event){
  if(event.defaultPrevented)return
  readingTitles=true
  titleRoll.takeOver()
}
for(const type of ['wheel','pointerdown','touchstart','keydown'])titles?.addEventListener(type,inspectTitles,{passive:true})
let blend=null,presentedCue=null
function projectCue(cursor){
  presentedCue=cursor
  const quiet=cursor.id==='everything'||(cursor.id==='shtuka'&&cursor.phase==='travel')||
    (cursor.id==='cohomology'&&cohomology.classList.contains('naming'))||
    (cursor.id===beforeNames&&cursor.phase==='travel'&&cursor.fraction>.52)
  document.documentElement.classList.toggle('title-view',quiet)
  if(cursor.id!=='title-roll')readingTitles=false
  // During the incoming scroll the first rows are already visible. A render
  // worker may have visited the end of the list on its preceding frame.
  if(cursor.phase==='travel'&&cursor.id===beforeTitles)titleRoll.update({id:'title-roll',phase:'hold',fraction:0})
  else titleRoll.update(cursor,readingTitles?'read':'auto')
  showPassage(cursor)
  house.draw(cursor)
  if(isClosing(cursor.id)){
    const ms=cursor.fraction*(cursor.id==='last-line'?firstLength:lastLength)
    directedEnding={id:cursor.id,ms}
    ending.draw(cursor.id,ms)
  }else{
    directedEnding=null
    if(cursor.phase==='travel'&&['letter','calendar'].includes(cursor.id))ending.draw('last-line',0)
  }
  piano?.frame(cursor)
  sound?.(directedEnding)
  const close=cursor.id==='unit-distance-detail'
  const at=close&&cursor.phase==='hold'?Math.min(1,cursor.fraction*Number(unit.dataset.detailHold)/5100):0
  // Keep all four sides one unit long while the two upper vertices rotate.
  // Pause just short of the solution until the audience has seen the question.
  if(!free&&(close||cursor.id==='unit-distance')){
    const t=close?(cursor.phase==='hold'?.82+.18*ease(at,0,.22):1)
      :cursor.phase==='hold'?.54*ease(cursor.fraction,.57,.86)
      :.54+.28*ease(cursor.fraction,.1,.8)
    const angle=t*Math.PI/6
    const k=blend?ease(cursor.ms-blend.ms,0,1300):1
    draw(k===1?{x:Math.sin(angle),y:Math.cos(angle)}:
      {x:blend.x*(1-k)+k*Math.sin(angle),y:blend.y*(1-k)+k*Math.cos(angle)})
    if(k===1)blend=null
  }else if(!free){
    blend=null
    if(cursor.phase==='travel'&&cursor.id===beforeBoard)draw(sample(0))
  }
  const zoom=free?0:ease(at,0,.24)*(1-ease(at,.76,1))
  if(zoom>0)document.documentElement.style.setProperty('--fifth',zoom)
  else document.documentElement.style.removeProperty('--fifth')
}
const printer=printing(page,reduce,recording,()=>running,projectCue,null,beats(page,recording))
const address=new URL(location.href)
const score=recording?null:music(one('#score'),one('#music'),address.searchParams.has('quiet'))
const piano=score?pianoCues(one('#score'),one('#piano')):null
const sound=piano?endingSound(exchange,one('#score'),piano):null
const play=one('#play'),gear=one('#gear'),menu=one('nav')
const unit=one('#unit-distance')
const beforeBoard=page[page.indexOf(unit)-1]?.id
function markChapter(){
  const links=all('nav a[href^="#"]')
  const active=links.filter(a=>one(a.hash).offsetTop<=scrollY+innerHeight*.4).at(-1)
  for(const a of links){
    if(a===active)a.setAttribute('aria-current','location')
    else a.removeAttribute('aria-current')
  }
}
one('#book').addEventListener('click',markChapter)
const clamp=x=>Math.max(0,Math.min(1,x))
const citations=all('footer ol li,#old-doubts,#riemann-press')
let positions=[],limit=0
const maximum=()=>Math.max(0,document.documentElement.scrollHeight-innerHeight)
function position(){
  return {...capture(positions,scrollY,limit),long:document.documentElement.dataset.length==='long'}
}
function measure(keep=null){
  document.documentElement.classList.toggle('screening',!reduce.matches)
  for(const s of page){
    s.dataset.hold=lengthOf(s.id).hold
    if(isClosing(s.id)||s.id==='answer-line')continue
    const dwell=Number(s.dataset.hold)
    const motion=s.matches('.engraved,.illustrated,[data-beat],[data-focus-end],.year,#title-roll,#unity,#tensor,#powers')
    // Leave at least half a screen of scroll per change of paragraph.
    const reading=s.querySelectorAll('[data-entrance]').length*55
    const length=s.hasAttribute('data-detail')?215:motion?Math.max(reading,Math.min(135,Math.max(36,Math.round(dwell/170)))):0
    // Align the recording with the integer offsets used for camera stops.
    const height=(100+length)+'svh'
    s.style.minHeight=reduce.matches?'':recording?'round(up,'+height+',1px)':height
  }
  lens.measure(reduce.matches)
  limit=maximum()
  positions=[...page,one('footer')].filter(el=>!el.hidden).map(el=>{
    const box=el.getBoundingClientRect()
    return {id:el.id,top:box.top+scrollY,height:box.height,extra:el.hasAttribute('data-long')}
  })
  const footer=positions.pop()
  positions.push(...splitSources(footer,citations.map(el=>({
    id:el.id,top:el.getBoundingClientRect().top+scrollY,extra:el.hasAttribute('data-extra')
  }))))
  const visible=page.filter(s=>!s.hidden)
  const rows=[]
  for(const [i,s] of visible.entries()){
    const top=s.offsetTop
    const end=top+Math.max(0,s.offsetHeight-s.firstElementChild.offsetHeight)
    const active=s.hasAttribute('data-detail')
    const kind=passage(s.id,visible[i+1]?.id)
    const {hold,travel}=lengthOf(s.id)
    s.dataset.travel=travel
    const rest=reduce.matches||kind==='six'?top:s.id==='last-line'?visible[i+1].offsetTop:end
    const span=rest-top
    rows.push({id:s.id,top,rest:active?top+.39*span:rest,hold,travel})
    if(active){
      const detail=lengthOf(s.id+'-detail')
      s.dataset.detailTravel=travel
      s.dataset.detailHold=detail.hold
      s.dataset.travel=detail.travel
      rows.push({id:s.id+'-detail',top:reduce.matches?end:top+.57*span,rest:reduce.matches?end:rest,...detail})
    }
  }
  rows.at(-1).travel=0
  ending.measure(rows)
  house.measure(rows,reduce.matches)
  if(recording)rehearsal=studio(rows,reduce.matches)
  if(!player)player=playback(rows,reduce.matches)
  else{
    const state=player.replace(rows,reduce.matches)
    if(running)printer.frame(state.cursor)
    const keepY=keep?restore(positions,keep,limit):null
    if(state.y!=null||keepY!=null)scrollTo(0,state.y??keepY)
  }
  if(keep&&manual)manual=position()
  titleRoll.reflow()
  paintWall()
  draw(offset)
  update()
}
let manualCamera
function update(){
  if(!menu.hidden)markChapter()
  const y=running||recording?scrollY:manualCamera?.position()??scrollY
  const hit=lens.locate(y)
  if(reduce.matches)house.still(y)
  const r=unit.getBoundingClientRect()
  if(r.bottom<=0||r.top>=innerHeight)free=false
  if(!running&&!recording&&!reduce.matches){
    const cursor=player.read(y)
    if(cursor.phase==='end'&&!isClosing(hit?.row.id)){
      printer.finish()
      if(directedEnding)piano?.leave()
      directedEnding=null
      sound?.(null)
    }else printer.frame(cursor)
  }
  if(reduce.matches&&!free&&r.bottom>0&&r.top<innerHeight){
    draw(sample(Number(y-scrollY-r.top>=(r.height-unit.querySelector('article').offsetHeight)/2)))
  }
  const papers=wall.parentNode.getBoundingClientRect()
  if(papers.bottom>0&&papers.top<innerHeight){
    const factor=clamp((y-scrollY-papers.top)/Math.max(1,papers.height-wall.offsetHeight))
    expose(clamp((factor-.035)/.91))
  }
  if(titles&&reduce.matches){
    const rect=titles.getBoundingClientRect()
    titleRoll.update(rect.bottom>0&&rect.top<innerHeight?{id:'title-roll'}:null,'read')
  }
  lens.update(y,presentedCue)
}
function pause(){
  player?.pause()
  running=false;cancelAnimationFrame(frame)
  play.setAttribute('aria-pressed','false')
  gear.removeAttribute('data-playing');gear.setAttribute('aria-label',(en?'Reader settings':'阅读设置'))
}
function closeNav(){
  disclosure.close()
}
function advance(time){
  if(!running)return
  const state=player.tick(time)
  printer.frame(state.cursor)
  scrollTo(0,state.y)
  update()
  if(!state.playing){pause();return}
  frame=requestAnimationFrame(advance)
}
function start(){
  closeNav()
  if(running){pause();return}
  const y=manualCamera?.position()??scrollY
  const state=player.start(performance.now(),y)
  if(free)blend={...offset,ms:state.cursor.ms}
  free=false
  running=state.playing
  scrollTo(0,state.y)
  manualCamera?.reset()
  printer.frame(state.cursor)
  update()
  gear.setAttribute('data-playing','');play.setAttribute('aria-pressed','true')
  gear.setAttribute('aria-label',(en?'Pause playback':'暂停自动播放'))
  frame=requestAnimationFrame(advance)
}
function takeControl(){
  if(running)manualCamera?.holdOff()
  pause()
  player.forget()
}
const cut=one('#cut')
const labels=JSON.parse(one('main').dataset.labels)
const targetIds=one('main').dataset.targets.split(' ')
const alternate=one('#alternate')
alternate.hidden=true
if(location.protocol!=='file:')alternate.href=alternate.dataset.route
function changeEdition(mark,link=alternate){
  const muted=score?.transfer()===false
  const to=link.getAttribute('href')
  const href=makePageLink(location.href,to,mark,link===alternate?targetIds:currentIds)
  // Carry a one-way mute flag across isolated file origins. Playback time
  // only travels through the tab's session storage.
  const target=new URL(href??link.href)
  if(muted)target.searchParams.set('quiet','1')
  location.assign(target.href)
}
cut.onclick=()=>changeEdition(position())
function linkManuscript({currentTarget: manuscript}){
  const {id,fraction}=position()
  const scene=id.startsWith('ref-')?id.slice(4)
    :id==='old-doubts'?'inbox-return':id==='riemann-press'?'riemann':id
  const url=new URL(manuscript.href)
  url.hash=scene
  url.search=''
  if(scene===id&&fraction>0)url.searchParams.set('progress',String(fraction))
  if(one('#music').getAttribute('aria-checked')==='false')url.searchParams.set('quiet','1')
  manuscript.href=url.href
}
// Keep a native link for keyboard navigation, copied links and opening a new tab.
for(const link of all('#manuscript,#read-manuscript')){
  for(const type of ['pointerenter','focus','click'])link.addEventListener(type,linkManuscript)
  link.addEventListener('click',event=>{
    if(!event.ctrlKey&&!event.metaKey&&!event.shiftKey&&!event.altKey)score?.transfer()
  })
}
const translation=one('#translation')
if(location.protocol!=='file:')translation.href=translation.dataset.route
for(const language of [one('#language'),one('#switch-language')]){
  language.href=translation.href
  language.onclick=event=>{
    if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return
    event.preventDefault()
    if(location.hostname==='story.finisveld.com'){
      try{document.cookie='finisveld_locale='+language.lang+'; Path=/; Max-Age=31536000; SameSite=Lax; Domain=finisveld.com; Secure'}catch{}
    }
    changeEdition(position(),translation)
  }
}
let storage
try{storage=recording?null:window.localStorage}catch{storage=null}
const book=bookmarks(storage,'finisveld:math-2026:reader')
const tracker=track(book,position,window)
const currentIds=[...page.map(s=>s.id),'sources',...citations.map(s=>s.id)]
const editions=document.documentElement.dataset.length==='long'?[currentIds,targetIds]:[targetIds,currentIds]
const resolve=mark=>resolveMark(mark,...editions)
const lastVisit=resolve(tracker.previous)
function markTitle(id){
  if(id==='sources')return (en?'Sources':'资料出处')
  if(id==='old-doubts')return (en?'Riemann · Earlier posts':'黎曼猜想 · 当年的原帖')
  if(id==='riemann-press')return (en?'Riemann · Coverage':'黎曼猜想 · 报道与原帖')
  return id.startsWith('ref-')?(en?'Source · ':'出处 · ')+labels[id.slice(4)]:labels[id]
}
function revisit(mark){
  if(!mark)return
  takeControl()
  if(mark.long!==position().long)return changeEdition(mark)
  const y=restore(positions,mark,maximum())
  if(y==null)return
  scrollTo(0,y)
  closeNav()
  gear.focus({preventScroll:true})
}
one('#resume').hidden=!lastVisit
one('#resume').onclick=()=>revisit(lastVisit)
function refreshMarks(){
  const holder=one('#favorites')
  holder.replaceChildren()
  for(const mark of book.list()){
    const row=document.createElement('div')
    const jump=document.createElement('button')
    const remove=document.createElement('button')
    jump.dataset.jump=''
    const target=resolve(mark)
    jump.disabled=!target
    jump.textContent=(mark.long?(en?'Full · ':'完整 · '):(en?'Short · ':'短 · '))+(target?markTitle(target.id):(en?'Scene removed':'原章节已移除'))
    if(target&&target.id!==mark.id)jump.textContent+=(en?' (nearby scene)':'（相邻章节）')
    jump.onclick=()=>revisit(target)
    remove.textContent='×'
    remove.setAttribute('aria-label',(en?'Remove bookmark ':'删除书签 ')+jump.textContent)
    remove.onclick=()=>{
      const durable=book.remove(mark.id)
      one('#remember').focus({preventScroll:true})
      refreshMarks()
      one('#saved').textContent=durable?(en?'Bookmark removed':'书签已移除'):(en?'Removed from this page':'仅从本页移除')
    }
    row.append(jump,remove)
    holder.append(row)
  }
}
one('#remember').onclick=()=>{
  one('#saved').textContent=book.save(position())?(en?'Saved on this device':'已存至本机'):(en?'Kept on this page only':'仅留在本页')
  refreshMarks()
}
one('#book').addEventListener('click',()=>{
  one('#saved').textContent=''
  refreshMarks()
  menu.scrollTop=0
})
one('aside').hidden=recording
play.onclick=start
const disclosure=connectMenu(one('aside'),{pause,isPlaying:()=>running})
for(const a of all('nav a[href^="#"]'))a.onclick=e=>{
  if(e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return
  takeControl()
  if(e.detail===0)document.getElementById(a.hash.slice(1))?.focus({preventScroll:true})
}
for(const type of ['wheel','touchstart','pointerdown'])addEventListener(type,e=>{
  if(!e.target.closest('aside,#sound-start')){takeControl();closeNav()}
},{passive:true})
addEventListener('keydown',e=>{
  if(e.defaultPrevented)return
  if(e.key==='Tab'&&!e.shiftKey&&e.target.matches?.('#unit-distance,#title-roll')){
    takeControl()
    printer.show(e.target.id)
  }
  if(e.key==='Escape'){pause();closeNav()}
  if(['ArrowDown','ArrowUp','PageDown','PageUp','Home','End',' '].includes(e.key)&&!e.target.closest('aside,#sound-start'))takeControl()
})
addEventListener('blur',pause)
document.addEventListener('visibilitychange',()=>{if(document.hidden){pause();tracker.flush()}})
let manual
function reflow(){measure(manual??position())}
addEventListener('resize',reflow)
addEventListener('hashchange',update)
addEventListener('pageshow',e=>{if(e.persisted)measure()})
one('footer details').addEventListener('toggle',()=>measure())
reduce.addEventListener('change',()=>{
  if(reduce.matches){directedEnding=null;sound?.(null);piano?.leave();titleRoll.takeOver()}
  reflow()
})
new ResizeObserver(()=>{board.dispatchEvent(new Event('resize'));draw(offset)}).observe(board)
addEventListener('pagehide',e=>e.persisted?tracker.flush():tracker.dispose())
const catalog=one('dialog')
const finder=catalogue(catalog)
one('#browse').onclick=()=>{
  takeControl()
  closeNav()
  finder.open()
}
catalog.addEventListener('close',()=>gear.focus({preventScroll:true}))
if(!recording)manualCamera=createStoryCamera({
  enabled:()=>!reduce.matches&&!running&&!catalog.open,
  exclude:'aside,#sound-start',landing:sample=>landingAt(lens.locate,sample),repaint:update
})
// Let the camera update its native target before reading its position.
// Otherwise the first jump after a wheel gesture can repaint the old pose.
addEventListener('scroll',()=>{
  // The live bridge paints manual takeovers itself. A delayed event from
  // scrollTo must not redraw the same scene a second time during playback.
  if(import.meta.env.DEV&&recording&&window.filmStudio)return
  manual=position()
  if(!recording)tracker.changed()
  update()
},{passive:true})
reduce.addEventListener('change',()=>manualCamera?.reset())
measure()
const navigation=performance.getEntriesByType('navigation')[0]?.type
const entry=address.searchParams.has('progress')&&navigation==='navigate'&&readLink(location.href,currentIds)
if(address.searchParams.has('progress')||address.searchParams.has('quiet')){
  address.searchParams.delete('quiet')
  address.searchParams.delete('progress')
  try{history.replaceState(history.state,'',address.href)}
  catch{
    for(const a of all('a[href^="#"]')){
      address.hash=a.hash
      a.href=address.href
    }
  }
}
document.fonts.ready.then(()=>measure())
if(recording){
  const nextFrame=()=>new Promise(resolve=>requestAnimationFrame(resolve))
  window.mathTiming=()=>({duration:rehearsal.duration,cues:rehearsal.cues.map(c=>({...c}))})
  function present(ms,manual=false){
    free=false
    const {cursor,y}=rehearsal.frame(ms)
    printer.frame(cursor)
    document.documentElement.style.setProperty('--caret',cursor.ms%1240<620?'1':'0')
    if(!manual)scrollTo(0,y)
    update()
    return {...cursor,y:scrollY}
  }
  // Immediate seeks leave the final paint to the capture compositor.
  window.mathDirectorFrame=async (ms,immediate=false)=>{
    await document.fonts.ready
    if(!immediate)await nextFrame()
    const cursor=present(ms)
    if(!immediate)await nextFrame()
    return {...cursor,y:scrollY}
  }
  if(import.meta.env.DEV&&address.searchParams.has('live')){
    Promise.all([import('./director/live.mjs'),document.fonts.ready]).then(([{connect}])=>{
      connect({
        short, labels, present, clock:()=>rehearsal,
        apply(edits){timingEdits=edits;measure()}
      })
    })
  }
}else if(!entry&&address.searchParams.has('play')&&!address.hash){
  // Opt-in preview links use the normal Play control. Never take the page
  // back from a reader who moved or paused while the fonts were loading.
  const pending=new AbortController()
  const {signal}=pending
  const startId=address.searchParams.get('play')
  const opening=startId?page.find(s=>s.id===startId):page[0]
  for(const type of ['wheel','touchstart','pointerdown','keydown','pagehide','hashchange']){
    addEventListener(type,()=>pending.abort(),{signal,passive:true})
  }
  document.fonts.ready.then(()=>requestAnimationFrame(()=>{
    if(signal.aborted)return
    pending.abort()
    if(opening&&!running&&scrollY===0){
      if(startId){
        scrollTo(0,opening.offsetTop)
        manualCamera?.reset()
        update()
      }
      if(!reduce.matches&&!document.hidden)start()
    }
  }))
}else if(entry){
  const pending=new AbortController()
  const {signal}=pending
  for(const type of ['pagehide','pointerdown','wheel','keydown','touchstart','hashchange','popstate']){
    addEventListener(type,()=>pending.abort(),{signal,passive:true})
  }
  addEventListener('load',async()=>{
    await document.fonts.ready
    requestAnimationFrame(()=>{
      if(signal.aborted)return
      pending.abort()
      measure(entry)
      gear.focus({preventScroll:true})
    })
  },{once:true,signal})
}
