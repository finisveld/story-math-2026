// The two exchanges share one question and the same keystrokes. Only the
// answers diverge. All times are local milliseconds, including the iris.
export const firstLength=12100, lastLength=12900
// In the 25 s exchange the final 48 film frames belong to the silent mark.
export const identAt=lastLength-1600
export const isClosing=id=>id==='last-line'||id==='year-2027'
export const enter=880, noAt=4930, finishAt=7510
export function dialogue(page){
  const line=id=>page.querySelector('#'+id+' .response').textContent
  return {ask:page.querySelector('#year-2027 .ask').textContent,
    early:line('last-line'),late:line('year-2027'),sum:page.querySelector('#last-line .sum').textContent}
}

export function keystrokes(copy,late){
  const shift=late?enter:0
  const q=Array.from(copy.ask)
  const keys=q.map((char,i)=>({
    at:shift+1120+Math.round(1530*i/(q.length-1)),char,part:'ask'
  }))
  const answer=late?copy.late:copy.early
  const stamps=late?[noAt-130,noAt,noAt+1500,6720,6910,7050,7190,finishAt]:[4050,4210,4440]
  for(const [i,char] of Array.from(answer).entries())keys.push({at:stamps[i],char,part:'reply'})
  if(!late){
    const suffix=copy.sum.slice(4)
    for(const [i,char] of Array.from(suffix).entries())keys.push({at:7520+190*i,part:'sum',char})
  }
  return keys
}
export function exchange(keys,late,ms){
  const text={ask:'',reply:'',sum:'1967'}
  for(const {part,char,at} of keys){
    if(ms<at)break
    text[part]+=char
  }
  const t=ms-(late?enter:0)
  const waiting=t>=2920&&!text.reply
  const cursor=late&&ms>=finishAt
    ? ms<finishAt+2700&&(ms-finishAt)%900<450
    : late&&ms>=noAt&&ms<noAt+1500?(ms-noAt)%750<415
    : !waiting&&(!text.ask?t%920<550:!text.reply?t<2870:late||t<4660)
  return {...text,waiting,cursor}
}
