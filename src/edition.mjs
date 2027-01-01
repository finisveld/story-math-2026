// The same scene identities drive navigation, both editions and the studio timeline.
import {firstLength,lastLength} from './lib/epilogue.mjs'
import zh from '../narration/zh-Hans.json' with {type:'json'}
import book from '../narration/scenes.json' with {type:'json'}
const finalQuestion=zh['year-2027'].title
const timed={'answer-line':1500,'last-line':firstLength,'year-2026':4800,'year-2027':lastLength}
export const all=book.map(({id,shared,links,annual,hold,shortHold})=>{
  const {label:when,display:name,title:q,body:reply}=zh[id]
  const label=id.endsWith('-line')?'':when
  const prompt=q.replace('½','1/2')
  const title=id==='year-2027'?name:prompt
  const display=id==='why'?'2　3　5　7　11　13　…':name
  const question=({'last-line':finalQuestion,'year-2027':q})[id] ?? zh[id].question ?? ''
  // Preserve a shot’s reading time across edits to the Mandarin and English copy.
  const duration=timed[id]??hold
  return {id,label,title,display,body:reply,question,duration,shortHold,extra:!shared,links,annual}
})
export const edition=long=>long?all:all.filter(scene=>!scene.extra).map(scene=>
  scene.shortHold?{...scene,duration:scene.shortHold}:scene)
export const scenes=edition(false)
