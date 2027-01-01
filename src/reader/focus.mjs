import { closeups } from '../lib/closeups.mjs'
import { addition } from '../lib/lesson.mjs'
import { ease } from '../camera/track.mjs'

function part(parent,style,text=''){
  const el=document.createElement('span')
  el.className=style
  el.textContent=text.replaceAll('|','\n')
  parent.append(el)
  return el
}
function drawing(card,kind,en){
  if(kind==='drafts'){
    const stack=part(card,'draft-stack')
    for(let i=0;i<50;i++)part(stack,i===12||i===39?'fault':'')
  }
  if(kind==='tables'){
    const tables=part(card,'prime-tables')
    for(const prime of [2,3,5])part(tables,'','p = '+prime)
  }
  if(kind==='books'||kind==='exam'){
    const desk=part(card,'desk')
    part(desk,'book',kind==='exam'?'First Proof':'BSD')
    part(desk,'book',kind==='exam'?'02':en?'Langlands':'朗兰兹')
  }
  if(kind==='single'||kind==='depend'){
    const stack=part(card,'dependencies')
    for(let i=0;i<3;i++)part(stack,'')
  }
  if(kind==='ruler'||kind==='force'||kind==='collision')part(card,'trace')
}
export function closeup(section){
  const frames=closeups[section.id]
  if(!frames)return
  // Keep each new year's entrance with its scene in both cuts. Other
  // close-ups are selected individually to leave room for the illustrations.
  const year=frames[0][3]==='year'&&/^~\d{4}$/.test(frames[0][1])
  if(!year&&!['triple','decline','arithmetic','gold','perfect','library','cap-limit'].includes(section.id))return
  const en=document.documentElement.lang==='en'
  const words=section.querySelector('.words')
  const insert=part(words,'insert')
  insert.setAttribute('aria-hidden','true')
  section.classList.add('has-insert')
  const cards=frames.map(([,english,zh,kind])=>{
    const [legend,title,note]=(en?english:zh).split('~')
    const card=part(insert,'exposure')
    card.dataset.form=kind||'words'
    if(legend)part(card,'close-year',legend)
    const subject=part(card,'subject',title)
    const longest=Math.max(...title.split('|').map(line=>Array.from(line).reduce((width,c)=>width+(/[^\x00-\xff]/.test(c)?1:/[MW]/.test(c)?.93:/[A-Z]/.test(c)?.72:.51),0)))
    subject.style.setProperty('--fit',(95/longest).toFixed(2)+'cqw')
    if(note)part(card,'foot',note)
    drawing(card,kind,en)
    return card
  })
  // Give silent readers a beat with the long wait before revealing the reply.
  const reply=section.id==='inbox'?words.querySelector('p.entry + p.entry'):null
  const tail=frames.at(-1)[0]+(reply?2100:0)
  const grid=section.id==='arithmetic'
  const dates={silver:[1530,2700],gold:[4170,5260],perfect:[2740,3530]}
  const score=dates[section.id]
  const marks=grid?[...section.querySelectorAll('figure circle[opacity="1"]')]:
    score?[...section.querySelectorAll('figure path')]:[]
  let count=marks.length,active=-1
  function reveal(n){
    for(let i=Math.min(n,count);i<Math.max(n,count);i++){
      marks[i].classList.toggle('unfilled',i>=n)
    }
    count=n
  }
  function paint(ms){
    reply?.classList.toggle('letter-wait',ms<tail)
    const index=frames.findIndex(([end])=>ms<end)
    if(active!==index){
      if(active>=0)cards[active].classList.remove('exposed')
      active=index
      if(index>=0)cards[index].classList.add('exposed')
      section.classList.toggle('in-focus',index>=0)
    }
    if(grid){
      reveal(Math.round(200*ease(ms,addition.start,addition.all))+
        Math.floor(51*ease(ms,addition.compare,addition.last)))
    }
    if(score){
      const previous=section.id==='perfect'?35:0
      reveal(previous+Math.round((marks.length-previous)*ease(ms,...score)))
    }
    if(index<0){
      if(grid)section.querySelector('figcaption')?.classList.remove('comparison')
      return
    }
    const start=index===0?0:frames[index-1][0]
    const enter=index===0?1:ease(ms,start,start+245)
    const card=cards[index]
    card.style.setProperty('--arrival',enter)
    if(section.id==='arithmetic'){
      const label=section.querySelector('figcaption')
      if(label)label.classList.toggle('comparison',ms>=addition.last)
    }
  }
  return {paint,tail}
}
