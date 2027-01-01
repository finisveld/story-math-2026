import {connectFilter} from './filter.mjs'
import {connectResults} from './results.mjs'

import {fold,lookup} from './lookup.mjs'
export function catalogue(dialog){
  const en=document.documentElement.lang==='en'
  const q=s=>dialog.querySelector(s)
  const input=q('input'),view=q('#index-view'),group=q('#division'),output=q('output')
  const list=q('ul'),info=q('#catalog-note'),defaultInfo=info.innerHTML,defaultHint=input.placeholder
  const groups=Array.from(list.children)
  const labels=new Map(groups.map(el=>[el.querySelector('i').textContent,el.querySelector('a').textContent]))
  const groupsView=connectFilter(dialog,({groups,total})=>{
    if(view.value==='groups')output.textContent=groups?groups+(en?' groups · ':' 组 · ')+total+(en?' papers':' 篇'):(en?'No matches in this view':'当前视图无匹配项')
  })
  let detach=connectResults(dialog),data,rows=[],composing=false,shown=0
  q('#close').onclick=()=>dialog.close()
  const more=q('#show-more')
  function render(append=false){
    detach()
    if(!append){
      shown=0
      list.replaceChildren()
      dialog.scrollTop=0
    }
    const batch=document.createDocumentFragment()
    for(const r of rows.slice(shown,shown+800)){
      const li=document.createElement('li'),a=document.createElement('a'),i=document.createElement('i')
      i.textContent=r.id
      a.textContent=r.title;a.target='_blank';a.rel='noopener noreferrer';a.href=r.url
      li.append(i,a)
      if(r.flag){
        const small=document.createElement('small')
        small.dataset.status='withdrawn';small.textContent=en?'Withdrawn':r.flag;li.append(small)
      }
      batch.append(li)
      shown++
    }
    list.append(batch)
    more.hidden=shown===rows.length
    if(!more.hidden)more.textContent=(en?'Show more · ':'继续显示　')+shown+' / '+rows.length
    detach=connectResults(dialog)
  }
  function search(){
    if(view.value==='groups'||composing)return
    const hex=['month','annual'].includes(view.value)
    rows=lookup(data,input.value,view.value)
    output.textContent=hex?rows.length+(en?' entries':' 条题录'):new Set(rows.map(r=>r.id)).size+(en?' groups · ':' 组 · ')+rows.length+(en?' papers':' 篇')
    render()
  }
  function change(){
    const mode=view.value
    group.hidden=mode!=='groups'
    if(mode==='groups'){
      detach()
      list.replaceChildren(...groups)
      info.innerHTML=defaultInfo;input.placeholder=defaultHint
      more.hidden=true
      groupsView.refresh()
      detach=connectResults(dialog)
      return
    }
    const hex=mode==='month'
    input.placeholder=hex?(en?'ID or title':'编号或英文题名'):(en?'Group or manuscript title':'组号、中文短题或英文题名')
    if(mode==='annual'){
      input.placeholder=(en?'Date or problem':'日期或英文题面')
      info.textContent=(en?'Selected 2026 problems from Post-Cutoff, retaining the original dates. Follow a problem for sources and review status.':'Post-Cutoff 年度题面节选，日期按原目录，点击题面查看原出处与核验进度。')
      data=JSON.parse(q('#year-index').textContent).map(([date,title,url])=>({id:date.slice(5).replace('-','.'),text:fold([date,date.replaceAll('-','.'),title].join(' ')),title,url}))
    }else if(hex){
      info.textContent=(en?'December listings on Hexagon, in reverse ID order. Review stages vary. Follow a title to the original manuscript.':'Hexagon 十二月公开题录，按编号倒序。包含不同学科和核读状态，仅供查找原稿，不计入已证成果。')
      data=JSON.parse(q('#month-index').textContent).map(([id,title])=>{
        const flag=id.startsWith('2612.09648')?(en?'Withdrawn':'已撤回'):''
        return {id,title,flag,text:fold([id,title,flag].join(' ')),url:'https://hexagonmath.org/'+id}
      })
    }else{
      info.textContent=(en?'OpenAI manuscripts by original title. Follow a title to its entry in the selected edition. The 6 October list keeps all three withdrawn papers in place.':'OpenAI 稿件按英文原题列出，点击题名可查看对应版本的原始条目。10 月 6 日的清单保留了三篇撤回稿。')
      const {url,papers}=JSON.parse(q('#paper-index').textContent)[Number(mode)]
      data=papers.map(([id,line,title,flag])=>{
        const label=id==='032'&&mode==='0'?'K3 曲面与霍奇猜想':id==='079'&&Number(mode)<2?'三维局部光滑性':
          id==='158'&&mode!=='3'?(en?'Five colors':'平面五色不够'):labels.get(id)
        return {id,title,flag,text:fold([id,label,title,flag].join(' ')),url:url+line}
      })
    }
    search()
  }
  view.onchange=change
  input.addEventListener('compositionstart',()=>{composing=true})
  input.addEventListener('compositionend',()=>{composing=false;search()})
  input.addEventListener('input',e=>{if(!e.isComposing)search()})
  more.onclick=()=>{const start=shown;render(true);list.children[start]?.querySelector('a').focus()}
  new ResizeObserver(()=>{if(dialog.open)dialog.style.scrollPaddingTop=(q('.finder').offsetHeight+10)+'px'}).observe(q('.finder'))
  return {open(){dialog.showModal();if(view.value==='groups')groupsView.refresh();input.focus()}}
}
