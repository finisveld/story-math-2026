import {closeup} from './focus.mjs'
import {lesson} from './lesson.mjs'
import {composeLines} from './typesetting.mjs'

const glyphMs=80, linePauseMs=400, settleMs=100

// The camera can hold the incoming article on screen well before its section
// reaches the top. Start the reading clock once that headline is in view.
export function readingStop(hit, height) {
  if(!hit)return null
  const {row,next,t}=hit
  if(!next||t<=.32)return {row,ready:true}
  if(row.kind==='margin'){
    const heading=next.el.querySelector('h2').getBoundingClientRect()
    if(heading.top>height)return null
    return {row:next,ready:heading.top<=height*.79}
  }
  if(t<.55)return null
  return {row:next,ready:t>=.81}
}

// Tag graphemes after the camera has found shared glyphs. Never mutate text during a seek.
export function printing(page,reduce,recording,isPlaying,callback=null,reveal=null,cues=null){
  const en=globalThis.document?.documentElement?.lang==='en'
  const segmenter=typeof Intl.Segmenter==='function'?new Intl.Segmenter(en?'en':'zh',{granularity:'grapheme'}):null
  // Keep the actual route, including rows with no headline of their own.
  const rows=new Map()
  let previous
  function addRow(id,s){
    const row={s}
    if(previous)previous.next=row
    previous=row
    rows.set(id,row)
    return row
  }
  document.documentElement.classList.add('typeset')
  for(const s of page){
    const row=addRow(s.id,s)
    if(s.dataset.detail!=null)addRow(s.id+'-detail',s)
    const focus=closeup(s)
    const beat=cues?.get(s)??lesson(s,en,focus?.tail)
    if(focus)s.dataset.focusEnd=String(focus.tail)
    if(beat&&!beat.typed){
      row.stop={s,beat,focus,letters:[],duration:0,end:0,last:-1}
      continue
    }
    const head=s.querySelector('h2')
    if(!segmenter||!head?.querySelector('.prompt')||s.classList.contains('mail'))continue
    head.setAttribute('aria-label',head.innerText??head.textContent)
    let time=beat?.intro??0
    const letters=[]
    for(const line of head.children){
      if(letters.length)time+=beat?.linePause??linePauseMs
      for(const part of [...line.childNodes]){
        if(part.nodeType!==Node.TEXT_NODE){
          if(part.classList){letters.push({el:part,time});time+=glyphMs}
          continue
        }
        const fragment=document.createDocumentFragment()
        for(const {segment} of segmenter.segment(part.data)){
          const el=document.createElement('span')
          el.textContent=segment;fragment.append(el)
          letters.push({el,time})
          time+=line.classList?.contains("display")?(en?30:105):(en?24:glyphMs)
        }
        part.replaceWith(fragment)
      }
    }
    if(!en&&head.nodeType===1)composeLines(s,head,letters)
    // When the camera has already brought a text page into view, leave
    // its first complete line on the paper through the cut.
    const line=head.querySelector('.display')||head.querySelector('.prompt')
    const arrival=focus||beat?.intro||s.dataset.detail!=null?0:letters.filter(g=>line.contains(g.el)).length
    if(letters.length)row.stop={s,letters,beat,focus,arrival,duration:time,end:time+linePauseMs+Math.min(870,Math.max(470,letters.length*30)),last:-1}
  }
  function ink(stop,ms){
    if(!stop)return
    const {s,letters,end}=stop
    if(!stop.focus&&!stop.beat&&document.documentElement.classList.contains('screening'))ms=Infinity
    stop.focus?.paint(ms)
    stop.beat?.paint(ms-end,ms)
    const first=document.documentElement.classList.contains('screening')?stop.arrival||0:0
    const n=ms>=end?letters.length+1:Math.max(first,letters.findLastIndex(x=>x.time<=ms)+1)
    if(stop.last===n)return
    stop.last=n
    s.classList.toggle('unprinted',ms<end)
    letters.forEach(({el},i)=>{
      el.classList.toggle('letter-wait',i>=n)
      el.classList.toggle('typing',i===n-1&&n>first&&n<=letters.length)
    })
  }
  // Keep the natural cadence if it fits. Short holds trim the tail before
  // compressing the writing itself; the final frame is always fully settled.
  function holdTime(stop,fraction){
    if(!Number.isFinite(fraction)||fraction>=1)return Infinity
    const hold=Number(stop.s.dataset.hold)
    const span=Number.isFinite(hold)&&hold>0?Math.max(hold,stop.duration):stop.end
    return Math.max(0,fraction)*span
  }

  let visited=null,completed=null
  let directed=false, painted=null, pending=null, manual=null
  // One headline can be non-default: pending arrival, typing or incoming
  // during travel. Restore it even if the source had no stop.
  function paint(stop,ms){
    if(painted!==stop){
      if(painted)painted.s.classList.toggle('appearing',false)
      ink(painted,Infinity)
    }
    painted=stop
    ink(stop,ms)
  }
  function cancelManual(){
    if(pending)clearTimeout(pending.timer)
    if(manual)cancelAnimationFrame(manual.frame)
    pending=manual=null
  }
  // Keyboard navigation must be able to reach the figure before its
  // animated reveal. Do not restart it on the next scroll sample.
  function show(id){
    finishPrint()
    visited=completed=id
  }
  function finishPrint(){
    directed=false
    cancelManual()
    paint(null,Infinity)
  }
  function printFrame(cursor){
    if(!cursor)return finishPrint()
    const row=rows.get(cursor.id)
    if(row&&cursor.phase==='hold')visited=completed=row.s.id
    if(reduce.matches)return finishPrint()
    cancelManual()
    directed=true
    if(cursor.phase==='hold'&&row?.stop)paint(row.stop,holdTime(row.stop,Number(cursor.fraction)))
    else if(cursor.phase==='travel'){
      const composed=document.documentElement.classList.contains('screening')
      paint(row?.next?.stop,composed?0:-1)
      // A direct seek into a join needs the same outgoing frame as a slow scrub.
      if(composed&&row?.stop)ink(row.stop,Number(row.s.dataset.hold))
    }
    else paint(null,Infinity)
    callback?.(cursor)
  }
  // A paused frame still owns the page until the host hands it back.
  function release(){if(directed)finishPrint()}

  let hash
  function hashChanged(){
    finishPrint()
    hash=location.hash
    if(!hash)return
    let id=hash.slice(1)
    try{id=decodeURIComponent(id)}catch{} // A literal '%' can be part of an ID.
    // Chapter links play the scene. A link to a specific control or
    // annotated fragment of text should instead reveal that target at once.
    if(rows.has(id)){
      if(document.activeElement?.closest?.('.visual,#titles'))visited=completed=id
      else visited=completed=null
      return
    }
    const s=document.getElementById(id)?.closest('section')
    if(s)visited=completed=s.id
  }
  // Check ownership before consulting the environment: an obsolete callback
  // must not finish a newer run or a paused frame, even on the same stop.
  function canContinue(){
    if(location.hash!==hash){hashChanged();return false}
    if(isPlaying()||reduce.matches){finishPrint();return false}
    return true
  }
  function startManual(job){
    if(pending!==job||!canContinue())return
    pending=null
    const {stop}=job, start=performance.now()
    completed=stop.s.id
    const run=manual={stop,shown:false}
    paint(stop,0)
    if(stop.s.dataset.detail!=null)reveal?.(stop.s,0)
    function type(now){
      if(manual!==run||!canContinue())return
      const ms=Math.max(0,now-start)
      paint(stop,ms)
      if(ms>=stop.end&&!run.shown){
        run.shown=true
        stop.s.classList.toggle('appearing',true)
      }
      if(ms<(stop.focus?.tail??0)||ms<stop.end||reveal?.(stop.s,ms-stop.end)||ms<stop.end+(stop.beat?.tail??0))run.frame=requestAnimationFrame(type)
      else manual=null
    }
    run.frame=requestAnimationFrame(type)
  }
  function read(hit,y){
    if(directed||recording)return
    if(location.hash!==hash)hashChanged()
    if(!hit||reduce.matches||isPlaying()||!document.documentElement.classList.contains('typeset'))return finishPrint()
    const {row,ready=true}=hit, stop=rows.get(row.id)?.stop
    if(ready&&visited!==row.id){
      visited=row.id
      completed=null
    }
    if(!stop)return finishPrint()
    // A deliberate scroll through the entire interactive track can still
    // jump to the answer. Small movements within a scene never restart it.
    if((manual?.stop===stop||pending?.stop===stop)&&row.start>row.top&&
       stop.s.dataset.detail!=null&&y>=row.start-1){
      completed=row.id
      return finishPrint()
    }
    if(manual?.stop===stop)return
    if(completed===row.id)return finishPrint()
    if(pending?.stop!==stop){
      cancelManual()
      pending={stop}
      paint(stop,-1)
    }
    if(!ready||pending.timer!=null)return
    const job=pending
    job.timer=setTimeout(()=>startManual(job),settleMs)
  }
  reduce.addEventListener('change',finishPrint)
  window.addEventListener('hashchange',hashChanged)
  hashChanged()
  return {finish:finishPrint,frame:printFrame,read,release,show}
}
