// Fixed editorial breaks live with the Mandarin text. Everything else can
// still reflow with font preferences and landscape orientation.
const cuts={
  aime:'15 道题，',silver:'有道题，', 'gold-review':'那一周，',beyond:'要是连出题的人',shelves:'十三份答案，',
  library:'这项新发现，',curve:'第十个找到了。','test-two':'第四题，', 'volume-two':'重心是唯一的内部格点。',
  routes:'从这儿回家，','unit-again':'尺子两头，',dots:'正五边形，画上对角线。',gas:'从两颗球相撞，',
  'half-plane':'一个「拟」字，',withdrawn:'第二天，',why:'老师，',tensor:'乘两个大数，',riemann:'非平凡零点，',
  december:'总有一块地方，','sphere-four':'两份反例，',periods:'隔了五天，',beal:'两个高次幂的和，',
  rank:'在椭圆曲线上，',avalanche:'明天上课，','last-a':'闭上眼，','last-c':'走了一百步，',coefficient:'六天前，',
  'last-e':'从 1 到 n，','last-f':'最远的两点，','last-g':'边上的数越走越大，','last-h':'只许平移，',censorship:'同样的过去，',reciprocity:'两本笔记，',
  'last-j':'读完标题，',letter:'十七页信纸，'
}
const terms=/含空行|公布了命题|说不准|还剩多少|仍然未知|算术上同调|乘了个数|这个系数|Gemini Deep Think|AlphaGeometry 2|GPT-5\.2 Pro|DeepSeek|AlphaProof|GPT-4o|[0-9.]+ \/ [0-9.]+|[0-9.]+ [题年行维项个组篇次页]|≥ 593|第 [0-9]+ [组题页]|千禧年难题|费马大定理|从静止出发|临界渗流|问题|怎么|一个符号|第一个|正确率|最后一个/g
export function keepTerms(text, pattern=terms){
  for(const node of [...text.childNodes]){
    if(node.nodeType!==Node.TEXT_NODE)continue
    const parts=document.createDocumentFragment()
    let from=0
    for(const m of node.data.matchAll(pattern)){
      const span=document.createElement('span')
      span.className='kept'
      span.textContent=m[0]
      parts.append(node.data.slice(from,m.index),span)
      from=m.index+m[0].length
    }
    if(from)node.replaceWith(parts,node.data.slice(from))
  }
}

export function setCopy(page){
  for(const s of page){
    for(const text of s.querySelectorAll('.words p,.words small')){
      if(text.matches('small')&&['current','lattice'].includes(s.id)){
        const [one,two]=s.id==='current'?['09.08 · 千禧年难题','三维 · 从静止出发']:['08.28 — 09.04','临界渗流与费马大定理']
        if(text.textContent===one+' · '+two){
          const rest=document.createElement('span')
          rest.className='next-date'
          rest.textContent=two
          text.replaceChildren(one,rest)
        }
      }
      keepTerms(text)
    }
  }
}

export function composeLines(section,head,letters){
  const p=head.querySelector('.prompt'),first=cuts[section.id]
  if(first&&p?.textContent.startsWith(first)){
    const all=[...p.childNodes],top=document.createElement('span'),bottom=document.createElement('span')
    top.className=bottom.className='phrase'
    for(const el of all)(top.textContent.length<first.length?top:bottom).append(el)
    p.append(top,bottom)
    if(Math.max(top.textContent.length,bottom.textContent.length)<=10)p.classList.add('short-lines')
  }
  // A pair arrives together even if the browser started a fresh line here.
  // Leave the cadence of the next pair and all sound effects unchanged.
  if(!section.matches('[data-beat=wave]')){
    for(const line of head.children){
      const run=letters.filter(g=>line.contains(g.el))
      const text=run.map(g=>g.el.textContent).join('')
      if(!text||!/[\u3400-\u9fff]/.test(text))continue
      let offset=0
      for(const unit of text.match(/[^，。！？、\n]+[，。！？、]?|\n/gu)??[]){
        const end=Math.min(run.length,offset+[...unit].length)
        for(let i=offset;i<end;i+=2){
          if(i+1<end)run[i+1].time=run[i].time
          if(i===end-1&&i>offset)run[i].time=run[i-1].time
        }
        offset=end
      }
    }
  }
}
