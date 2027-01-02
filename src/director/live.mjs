import {connectStudio} from '@finisveld/web-film/studio'
import {isClosing,identAt} from '../lib/epilogue.mjs'
import {closeups} from '../lib/closeups.mjs'
import {validateEdits} from './edits.mjs'
import timing from './timing.json' with {type:'json'}

// Imported only in the local development server. Resolve the chapter names
// from this page's own contents and keep position on its measured clock.
export function connect({short,labels,present,clock,apply}){
  const contents=new Map([...document.querySelectorAll('[data-chapters] a[href^="#"]')]
    .map(a=>[a.hash.slice(1),a.textContent.trim()]))
  const ids=new Set(clock().scenes.map(s=>s.id))
  const saved=timing[short?'short':'full']
  const listeners=new Set()
  let y=scrollY

  function timeline(){
    const {duration,scenes}=clock()
    const chapters=[],text=[],animation=[]
    for(const scene of scenes){
      const {id,ms,hold}=scene
      const detail=id.endsWith('-detail')
      const base=detail?id.slice(0,-7):id
      const section=document.getElementById(base)
      const label=labels[base]||base
      scene.label=detail?label+' · Detail':label
      scene.editable=!isClosing(id)
      scene.source=isClosing(id)?'src/lib/epilogue.mjs'
        :saved[id]?'src/director/timing.json'
        :detail?'src/director/projection.mjs'
        :['answer-line','year-2026'].includes(id)?'src/edition.mjs':'narration/scenes.json'
      if(contents.has(id))chapters.push({id,label:contents.get(id),ms})
      if(detail)continue
      let offset=0
      const cards=section.querySelectorAll('.insert .subject')
      for(const [index,card] of cards.entries()){
        const end=Math.min(hold,closeups[id][index][0])
        if(end>offset)animation.push({label:card.textContent.trim(),ms:ms+offset,end:ms+end})
        offset=end
      }
      if(section.dataset.beat&&offset<hold){
        animation.push({label:section.dataset.beat,ms:ms+offset,end:ms+hold})
      }
      if(id==='year-2027')animation.push({label:'Signature',ms:ms+identAt,end:ms+hold})
      const phrases=new Map()
      for(const line of section.querySelectorAll('[data-entrance],[data-ink-at]')){
        const at=Number(line.dataset.entrance??line.dataset.inkAt)
        if(at<hold)phrases.set(at,((phrases.get(at)??'')+' '+line.textContent).trim())
      }
      for(const [at,label] of phrases)text.push({label,ms:ms+at})
    }
    return {duration,chapters,scenes,tracks:[
      {label:'Animation',items:animation},{label:'Text',items:text.sort((a,b)=>a.ms-b.ms)}
    ]}
  }

  function seek(ms){
    // scrollTo emits asynchronously. Remember the actual (rounded) position
    // to distinguish this seek from a later manual takeover.
    y=present(ms).y
  }
  function scroll(){
    if(scrollY===y)return
    y=scrollY
    const ms=clock().fromScroll(y)
    present(ms,true)
    for(const listener of listeners)listener(ms)
  }
  addEventListener('scroll',scroll,{passive:true})
  window.filmStudio={
    timeline,seek,
    edit(edits){
      apply(validateEdits(edits,ids,short))
      y=scrollY
    },
    subscribe(fn){listeners.add(fn);return ()=>listeners.delete(fn)},
    dispose(){removeEventListener('scroll',scroll);listeners.clear()}
  }
  connectStudio(window.filmStudio)
}
