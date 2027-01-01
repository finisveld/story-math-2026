import english from './scenes.en.json'
import { all, edition } from '../edition.mjs'
export { edition } from '../edition.mjs'
import raw from '../../research/notes/2026-longlist.md?raw'
import catalog from '../../research/notes/2026-openai-index.md?raw'

export type Shot = (typeof all)[number]
export const labels=Object.fromEntries(all.map(({id,title,display})=>[id,display||title]))
export const chapters={'answer-line':'序幕',gold:'金牌','year-2026':'2026','unit-distance':'五月 · 单位距离','unit-reveal':'五月 · 只是碰巧？',philadelphia:'七月 · 费城',current:'九月 · 纳维–斯托克斯',papers:'十月 · 722 篇','title-roll':'十月 · 首日题名',kakeya:'十月 · 挂谷与菲尔兹奖',unforced:'十一月 · 拿掉外力',riemann:'十一月 · 黎曼猜想',tensor:labels.tensor,december:'十二月 · 不变子空间',powers:labels.powers,rank:'BSD 猜想',cohomology:'合成算术上同调','last-f':'四维球面上的爱因斯坦度量',seven:'12 月 31 日 · 57 篇新稿',censorship:'强宇宙监督猜想','tensor-curve':'算术张量曲线',reciprocity:'朗兰兹互反',shtuka:'整数上的 Shtuka',everything:labels.everything,triple:'同色的勾股数','last-line':'尾声 · 1967 → 2027',sources:'资料出处'}
const links=new Map(Array.from(raw.matchAll(/^\[([\w-]+)\]: (https:\/\/\S+)/gm),m=>[m[1],m[2]]))
export function source(key:string){
  const href=links.get(key)
  if(!href)throw Error('Missing source '+key)
  return {href,host:new URL(href).hostname.replace(/^www\./,'')}
}
const headings=Array.from(catalog.matchAll(/^## ([^\r\n]+)/gm))
export const groups=headings.map(([,title])=>title)
export const records=Array.from(catalog.matchAll(/^\| (\d{3}) \| ([^|]+) \| (\d+) \| (\d+) \|/gm),row=>{
  const [,id,title,count,line]=row
  const group=headings.findLastIndex(h=>h.index<row.index)
  if(group<0)throw Error('Missing catalog group '+id)
  const href='https://github.com/openai/math/blob/a2bbc6fd79ca59f967fa6599169d1e688ca75185/CONTENTS.md?plain=1#L'+line
  return {id,title,group,count:Number(count),href}
})
if(records.length!==386 || records.reduce((sum,r)=>sum+r.count,0)!==821)throw Error('Review catalog release')

// Both languages follow the same cuts, with the same IDs and hold times.
export function englishEdition(long:boolean):Shot[]{
  const questions:Record<string,string>={'last-line':english['year-2027'].title,'unit-distance':'Can you add one more?',gold:'The examiners had an answer key.'}
  return edition(long).map(s=>{
    const copy=english[s.id as keyof typeof english]
    if(!copy)throw Error('Missing English scene '+s.id)
    const links=s.links.map(([name,href])=>[name.replace(/ 等$/,' et al.').replace(' 项目',' project'),href])
    return {...s,...copy,links,display:s.id==='why'?'2　3　5　7　11　13　…':copy.display,
      title:s.id==='year-2027'?'2027':copy.title.replace('½','1/2'),
      question:s.id==='year-2027'?copy.title:questions[s.id]??''}
  })
}
export const chaptersEnglish:Record<string,string>={
  'answer-line':'Prologue',gold:'Gold', 'year-2026':'2026', 'unit-distance':'May · Unit Distance',
  'unit-reveal':'May · Just luck?',philadelphia:'July · Philadelphia',current:'September · Navier–Stokes',
  papers:'October · 722 papers','title-roll':'October · The first list',kakeya:'October · The Fields Medals',
  unforced:'November · No external force',riemann:'November · Riemann',tensor:english.tensor.display,december:'December · Invariant subspaces',
  powers:english.powers.display,rank:'The BSD conjecture',cohomology:'Arithmetic cohomology','last-f':'Einstein metrics on the four-sphere',seven:'31 December · 57 new papers',censorship:'Strong cosmic censorship','tensor-curve':'The arithmetic tensor curve',reciprocity:'Langlands reciprocity',
  shtuka:'Shtukas over the integers',everything:english.everything.title,triple:'Pythagorean triples','last-line':'Epilogue · 1967 → 2027',sources:'Sources'
}
