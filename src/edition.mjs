// The same scene identities drive navigation, both editions and the studio timeline.
import {firstLength,lastLength} from './lib/epilogue.mjs'
import book from './lib/scenes.json' with {type:'json'}
const finalQuestion=book.find(s=>s.id==='year-2027').q
const timed={'answer-line':1500,'last-line':firstLength,'year-2026':4800,'year-2027':lastLength}
export const all=book.map(({id,when,name,q,reply,shared,links,annual,hold,shortHold})=>{
  const label=id.endsWith('-line')?'':when
  const prompt=q.replace('½','1/2')
  const title=id==='year-2027'?name:prompt
  const display=id==='why'?'2　3　5　7　11　13　…':name
  const question=({'last-line':finalQuestion,'year-2027':q,'unit-distance':'能不能多连一条？',gold:'六道题，评卷人手里都有参考解答。'})[id]||''
  // Preserve a shot’s reading time across edits to the Mandarin and English copy.
  const duration=timed[id]??hold??Math.max(4800,1600+190*q.length+90*display.length+132*reply.length)
  return {id,label,title,display,body:reply,question,duration,shortHold,extra:!shared,links,annual}
})
export const edition=long=>long?all:all.filter(scene=>!scene.extra).map(scene=>
  scene.shortHold?{...scene,duration:scene.shortHold}:scene)
export const scenes=edition(false)
