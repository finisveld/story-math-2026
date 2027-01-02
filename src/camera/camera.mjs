import {connectStages,pinStage} from './shot-settle.mjs'
import {track,reelFor} from './track.mjs'
import {node,blue,dark,paper} from './stage.mjs'
import {cuts} from './cuts.mjs'
import {margin} from './margin.mjs'
import {medal} from './medal.mjs'
import {dawn} from './dawn.mjs'
import {discovery} from './discovery.mjs'
import {proof} from './proof.mjs'
import {fluids} from './fluids.mjs'
import {manuscripts} from './manuscripts.mjs'
import {finale} from './finale.mjs'

const reels={dawn,discovery,proof,fluids,manuscripts,finale}
const named={medal,...cuts}
const tone=el=>el.matches('.year,.blue')?blue:el.matches('.gold,.wall')?dark:'transparent'

// The reader paints the new frame before releasing the old camera move.
// Only the opening's custom properties belong to the camera. Keep current
// scene variables, including removals, when undoing the temporary styles.
const sceneVariable=name=>name.startsWith('--')&&!name.startsWith('--opening-')
function saveStyles(elements){
  const styles=elements.map(el=>[el,el.getAttribute('style')])
  return ()=>{
    for(const [el,css] of styles){
      if(el.getAttribute('style')===css)continue
      const live=new Map()
      for(const name of el.style)if(sceneVariable(name))live.set(name,el.style.getPropertyValue(name))
      if(css===null)el.removeAttribute('style')
      else el.setAttribute('style',css)
      for(const name of Array.from(el.style)){
        if(sceneVariable(name)&&!live.has(name))el.style.removeProperty(name)
      }
      for(const [name,value] of live)el.style.setProperty(name,value)
    }
  }
}

function tag(el,needle,name){
  if(!el)return
  const walk=document.createTreeWalker(el,NodeFilter.SHOW_TEXT)
  while(walk.nextNode()){
    const text=walk.currentNode, start=text.data.indexOf(needle)
    if(start<0)continue
    const part=text.splitText(start)
    part.splitText(needle.length)
    const span=document.createElement('span')
    span.className='anchor '+name
    part.replaceWith(span)
    span.append(part)
    return
  }
}

export function camera(page){
  const main=page[0].parentElement
  const stock=document.createElement('div')
  const stage=document.createElement('div')
  stock.className='stock'
  stage.className='relay'
  for(const layer of [stock,stage])layer.setAttribute('aria-hidden','true')
  main.before(stock)
  main.after(stage)
  const en=document.documentElement.lang==='en'
  const labels=[
    ['inbox p','黎曼猜想','topic'],['mail h2','黎曼猜想','topic'],
    ['inbox-return h2','黎曼猜想','topic'],['riemann small','黎曼猜想','topic'],
    ['riemann h2','2','two'],['why h2','2','two'],['year-2026 h2','0','zero'],
    ['year-2026 h2','6','six'],
    ['unit-reveal small','—','dash']
  ]
  for(const [selector,text,role] of labels)tag(document.querySelector('#'+selector),en&&role==='topic'?'Riemann':en&&role==='dash'?'–':text,role)
  for(const el of main.querySelectorAll('small:not(.year small),blockquote:not(.year blockquote)')){
    const rule=document.createElement('i')
    rule.className='rule'
    rule.setAttribute('aria-hidden','true')
    el.prepend(rule)
  }
  let frame,active,restoreStock,releaseLayers
  const arrivals=new Set()
  let current,receiving
  // Both full pages stay pinned across the entire transfer. Margins and
  // oversize articles keep their original reading geometry.
  const optical=row=>row?.kind&&row.kind!=='margin'
  function dock(row,next){
    if(current===row&&receiving===next)return
    for(const old of [current,receiving]){
      if(old&&old!==row&&old!==next)pinStage(old.el,old.el.firstElementChild)
    }
    if(row)pinStage(row.el,row.el.firstElementChild,arrivals.has(row.el),!!optical(row))
    if(next)pinStage(next.el,next.el.firstElementChild,true,!!optical(next))
    current=row
    receiving=next
  }
  function stop(){
    if(!active)return
    active.undo()
    stage.replaceChildren()
    stock.replaceChildren()
    delete stage.dataset.cut
    active=null
  }
  function reset(){
    stop()
    dock()
    releaseLayers?.()
    releaseLayers=null
    arrivals.clear()
    restoreStock?.()
    restoreStock=null
    stage.hidden=stock.hidden=true
    main.classList.remove('tracking')
    frame=null
  }
  function measure(reduced){
    reset()
    if(reduced)return
    // The stock also carries the page tone between shots.
    restoreStock=saveStyles([stock])
    main.classList.add('tracking')
    stage.hidden=stock.hidden=false
    const frames=page.filter(el=>!el.hidden).map(el=>{
      const box=el.getBoundingClientRect()
      return {id:el.id,el,plate:el.classList.contains('blue'),top:box.top+scrollY,height:box.height,
        article:el.firstElementChild.getBoundingClientRect().height}
    })
    frame=track(frames,innerHeight)
    const links=[]
    for(const {top} of frames){
      const hit=frame(top+.1)
      if(hit?.next&&optical(hit.row)){
        arrivals.add(hit.next.el)
        links.push([hit.row.el,hit.next.el])
      }
    }
    releaseLayers=connectStages(links)
  }
  function start(row,next){
    const a=row.el,b=next.el
    // Illustration opacity and board handles belong to the current frame.
    // Undoing a join must not restore their values from the previous frame.
    const targets='*:not(.scene-art,.insert,.insert *,.product-study *,#plane [data-handle], #titles *, .prompt > span:not(.anchor), .display > span:not(.anchor), [data-beat] :is(.lead,.dispatches,.dispatches *,.past-sources,.bulletin,.bulletin *,.impact,.voice,.voices-label,.dimensions>*,.needle-plate,.wave canvas,.force-ledger>div,.number,.answer,.entry), [data-beat=strike] h2, [data-beat=batch] h2)'
    const undo=saveStyles([stock,stage,a,b,...a.querySelectorAll(targets),...b.querySelectorAll(targets)])
    try{return mount(row,next,undo)}
    catch(error){
      undo()
      stage.replaceChildren()
      stock.replaceChildren()
      throw error
    }
  }
  function mount(row,next,undo){
    const a=row.el,b=next.el
    const svg=node('svg',{'aria-hidden':'true',width:'100%',height:'100%'},stage)
    const params={a,b,svg,stage,stock,from:tone(a),to:tone(b),travel:row.end-row.start}
    stock.style.background=params.from
    if(row.kind==='margin'){
      const paint=margin(params)
      return {row,undo,paint:t=>paint(t)}
    }
    const reel=reelFor(row)
    const factory=reel?reels[reel][row.id]:named[row.kind]
    if(['sheet','stamp','archive'].includes(row.kind))stage.style.zIndex='0'

    const outgoing=a.firstElementChild,incoming=b.firstElementChild
    const paint=factory(params)
    if(typeof paint!=='function')throw new TypeError('No painter for '+row.kind+' ('+a.id+' to '+b.id+')')
    return {row,undo,paint(t){
      outgoing.style.pointerEvents=t>.5?'none':''
      incoming.style.pointerEvents=t<=.5?'none':''
      paint(t)
    }}
  }
  function update(y,cue){
    if(!frame)return
    const hit=frame(y)
    // Register the equals sign at departure, before the first subpixel
    // of movement rounds to a new scroll position.
    const departing=hit?.row.kind==='six'&&cue?.id===hit.row.id&&cue.phase==='travel'
    const moving=hit?.next&&(departing||y>hit.row.start+.51)&&y<hit.row.end-.51
    // A rounded endpoint must show the same page as the stock below it.
    if(hit?.next&&y>=hit.row.end-.51)dock(hit.next)
    else if(hit&&(optical(hit.row)||y<=hit.row.start+.51))dock(hit.row,moving?hit.next:undefined)
    else dock()
    if(!moving){
      stop()
      // A rounded scroll position can land before the title clock changes.
      // Cover the outgoing blue window edge with the receiving page's paper.
      const ground=hit&&tone(hit.next&&y>=hit.row.end-.51?hit.next.el:hit.row.el)
      stock.style.background=ground==='transparent'?paper:ground||'transparent'
      return
    }
    if(active?.row!==hit.row){
      stop()
      active=start(hit.row,hit.next)
      stage.dataset.cut=hit.row.kind
    }
    try{active.paint(hit.t)}
    catch(error){stop();throw error}
  }
  return {reset,measure,update,locate:y=>frame?.(y)}
}
