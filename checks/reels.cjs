// With the dev server running: [BROWSER_PATH=/path/to/chrome] node checks/reels.cjs
const {chromium}=require('playwright-core')
const root=(process.env.STORY_PREVIEW||'http://127.0.0.1:4398')+'/math-2026/'
const chrome=process.env.BROWSER_PATH||process.env.CHROME_PATH

// Independent of the production dispatch table: a missing registration must not
// turn into an expected margin. In particular, curve and lattice are also ids.
const reels={
  dawn:'answer-line arithmetic words cap silver aime mail',
  discovery:'first-pages footnote shelves coefficients exam fel runners curve party',
  proof:'unit-reveal other-desk product test-two jacobian perfect philadelphia honors more-awards',
  fluids:'kinetic volume critical lattice pressure current century',
  manuscripts:'closed penalty collatz october shorter unforced',
  finale:'why tensor december powers rank avalanche shtuka unity letter'
}

// Run the seeks and comparisons in the page. Only diagnostics cross the wire.
function sweep({short,reels}){
  const owner=new Map(Object.entries(reels).flatMap(([name,ids])=>ids.split(' ').map(id=>[id,name])))
  function expected(from,to){
    if(from==='answer-line')return 'six'
    if(from==='shelves')return 'margin'
    if(/^last-[d-h]$/.test(from))return 'intertitle'
    if(to==='gold')return from==='spheres'?'medal':'margin'
    if(from==='gold')return 'archive'
    if(to==='mail'||to==='riemann')return 'phrase'
    if(to==='year-2026'||to==='year-2027')return 'year'
    if(from==='year-2026')return 'date'
    if(from==='unit-distance')return 'lattice'
    if(to==='papers')return 'sheet'
    if(from==='papers'&&to==='withdrawn')return 'stamp'
    if(from==='cohomology')return 'curve'
    if(to==='cohomology'||to==='everything'||from==='everything')return 'intertitle'
    if(short&&['why','tensor'].includes(from))return from
    if(to==='why')return 'prime'
    if(to==='last-line')return 'sum'
    if(['words','coefficients','volume','shorter','why','tensor','december','powers','shtuka'].includes(from))return 'margin'
    if(short?['kinetic','critical'].includes(from):['cap','aime','exam','fel','rank','avalanche'].includes(from))return 'margin'
    return owner.has(from)?from:'margin'
  }
  function check(ok,message){if(!ok)throw new Error(message)}
  function seek(y){
    scrollTo({top:y,left:0,behavior:'instant'})
    dispatchEvent(new Event('scroll'))
    check(Math.abs(scrollY-y)<.51,`seek to ${y} clamped to ${scrollY}`)
  }
  const rail=document.querySelector('.relay')
  check(rail,'missing .relay')
  seek(0)
  const ids=new Set()
  const rows=Array.from(document.querySelectorAll('main section'),(el,i)=>{
    check(el.id&&!ids.has(el.id),`section ${i}: empty or duplicate id '${el.id}'`)
    ids.add(el.id)
    check(el.firstElementChild,`${el.id}: missing article`)
    return {el,id:el.id,top:el.offsetTop,height:el.offsetHeight,article:el.firstElementChild.offsetHeight}
  })
  const n=rows.length-1
  // Strip only the temporary typewriter masks in this camera-style sweep.
  // Each landing now starts fresh, even on repeat visits. Keep the actual
  // glyph spans and every camera rule. arrival.cjs checks the live masks.
  document.documentElement.classList.remove('typeset')
  check(n===(short?53:111),`expected ${short?53:111} edges, found ${n}: ${rows.map(r=>r.id).join(' ')}`)
  const edges=rows.slice(0,-1).map((a,i)=>{
    const b=rows[i+1],fits=Math.max(a.article,b.article)<=innerHeight+2
    let kind=fits?expected(a.id,b.id):'margin'
    if(fits&&kind==='margin'&&[a,b].some(r=>r.el.classList.contains('blue')))kind='blueprint'
    const full=kind==='six'||(fits&&a.id==='last-line')
    const start=a.top+(full?0:Math.max(0,a.height-a.article))
    return {a,b,start,kind,label:`${a.id} -> ${b.id} (${kind})`,fits}
  })
  const problems=[],margins=[]
  if(!short){
    for(const [id,name] of owner){
      if(!edges.some(e=>e.a.id===id))problems.push(`${name}: missing outgoing section ${id}`)
    }
  }
  const from=short?'curve':'party'
  const required=[['answer-line','arithmetic'],[from,'unit-distance']]
  if(short)required.push(['current','papers'],['letter','last-line'])
  for(const [a,b] of required){
    if(!edges.some(e=>e.a.id===a&&e.b.id===b))problems.push(`missing edge ${a} -> ${b}`)
  }
  for(const e of edges){
    if(e.kind!=='margin')continue
    const reason=e.fits?'scale':`oversized ${e.a.article}/${e.b.article}px vs ${innerHeight+2}px`
    margins.push(`${e.a.id}->${e.b.id} (${reason})`)
  }

  // Compare visual fields, not serialized markup, generated paint-server ids or
  // exact floats. Keep interior path geometry even when the bounds don't move.
  const numbers=/[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?/g
  function close(key,a,b){
    if(a===b)return true
    if(key==='text'||key==='tag'||a.replace(numbers,'#')!==b.replace(numbers,'#'))return false
    const left=a.match(numbers)||[],right=b.match(numbers)||[]
    return left.length===right.length&&left.every((x,i)=>{
      // Don't give alpha (including rgba), filters, or fractional scales a
      // tenth of a unit of slack just because boxes tolerate a tenth of a px.
      const pixels=key==='box'||(key==='transform'&&a.startsWith('matrix(')&&i>=4)
      const eps=pixels ? .1 : ['path','ends','line'].includes(key) ? .01 : .001
      return Math.abs(+x-right[i])<=eps
    })
  }
  function same(before,after,where){
    check(before.length===after.length,`${where}: ${before.length} nodes became ${after.length}`)
    before.forEach((old,i)=>{
      for(const key in old){
        const x=old[key],y=after[i][key]
        if(!close(key,x,y)){
          let j=0
          while(j<x.length&&x[j]===y[j])j++
          const excerpt=v=>v.slice(Math.max(0,j-20),j+60)
          throw new Error(`${where}: ${old.tag}[${i}].${key} changed: ${excerpt(x)} -> ${excerpt(y)}`)
        }
      }
    })
  }
  const paint=value=>(value||'').replace(/url\([^)]*\)/g,'url')
  function cameraStyle(el,s){
    const hidden=s===el.style?'':`${el.hasAttribute('hidden')} ${el.getAttribute('aria-hidden')}`
    return {tag:el.localName,visibility:`${s.display} ${s.visibility} ${hidden}`,
      position:s.position,pointer:s.pointerEvents,opacity:s.opacity,transform:s.transform,translate:s.translate,scale:s.scale,rotate:s.rotate,
      filter:paint(s.filter),clip:paint(s.clipPath),mask:paint(s.maskImage)}
  }
  const tree=el=>[el,...el.querySelectorAll('*')]
  // Watch persistent page elements by reference. The plane can redraw its SVG,
  // replace buttons and update counters; the papers caption also changes on seek.
  // On controls check camera overrides, not :disabled/:empty presentation.
  const interactive=id=>id==='unit-distance'||id==='papers'
  const controls='button, input, select, textarea, [role="button"], output, figcaption'
  const restStyle=(el,control)=>cameraStyle(el,control?el.style:getComputedStyle(el))
  // The adjacent offscreen sheet is intentionally covered between two
  // overlapping shots. Check that state, then inspect the undimmed sheet
  // synchronously so a lingering opacity or input override still fails.
  function readSheet(row,inspect){
    const el=row.el
    if(!el.hasAttribute('data-camera-covered'))return inspect()
    const box=el.getBoundingClientRect(),css=getComputedStyle(el)
    check(box.bottom<=1||box.top>=innerHeight-1,row.id+' covered on screen')
    check(!el.hasAttribute('data-camera-track')&&css.pointerEvents==='none'&&css.opacity==='0',
      row.id+' inactive sheet is visible or can intercept input')
    el.removeAttribute('data-camera-covered')
    try{return inspect()}finally{el.setAttribute('data-camera-covered','')}
  }
  for(const row of rows)readSheet(row,()=>{
    const article=row.el.firstElementChild
    const watched=new Set([row.el,article,...article.children,
      ...article.querySelectorAll(`h1, h2, h3, p, figure, #plane, .keys, ${controls}`)])
    row.clean=[]
    for(const el of watched){
      const control=interactive(row.id)&&el.matches(controls)
      if(!control&&el.matches('#plane *, .keys *, figcaption *, button *, output *'))continue
      row.clean.push({el,control,style:restStyle(el,control)})
    }
  })
  function restored(row,reference=row.clean){
    return readSheet(row,()=>compareSheet(row,reference))
  }
  function compareSheet(row,reference){
    const before=[],after=[]
    for(const {el,control,style} of reference){
      if(control&&!row.el.contains(el))continue // a widget replaced this control
      check(el.isConnected&&row.el.contains(el),`${row.id} lost ${el.localName} wrapper`)
      before.push(style)
      after.push(restStyle(el,control))
    }
    same(before,after,`${row.id} not restored`)
  }

  // A group, a definition, or a transparent/offscreen primitive is not ink.
  // A stroked horizontal/vertical line can have a zero-area client rect.
  function paintAlpha(value){
    if(!value||value==='none'||value==='transparent')return 0
    const alpha=value.match(/^(?:rgba\(.*,[ ]*|[^()]+\(.*\/\s*)([.\d]+)(%?)\)$/)
    return alpha?Number(alpha[1])/(alpha[2]?100:1):1
  }
  function clippedOut(el,clip){
    // getBoundingClientRect includes even fully inset-clipped text.
    if(!clip.startsWith('inset('))return false
    const [t,r=t,b=t,l=r]=clip.slice(6,-1).split(' round ')[0].split(/\s+/)
    const px=(v,size)=>parseFloat(v)*(v.endsWith('%')?size/100:1)
    const {width,height}=el.getBoundingClientRect()
    return (width>0&&px(l,width)+px(r,width)>=width)||(height>0&&px(t,height)+px(b,height)>=height)
  }
  function visible(el,s,r,textOnly=false){
    if(el===rail||s.visibility!=='visible'||el.closest('defs,clipPath,mask,pattern,marker,symbol'))return false
    const w=Math.min(innerWidth,r.right)-Math.max(0,r.left)
    const h=Math.min(innerHeight,r.bottom)-Math.max(0,r.top)
    if(w<0||h<0||Math.max(w,h)<.5)return false
    let alpha=1
    for(let p=el;p;p=p.parentElement){
      const css=getComputedStyle(p)
      alpha*=Number(css.opacity)
      for(const m of css.filter.matchAll(/opacity\(([.\d]+)(%?)\)/g))alpha*=Number(m[1])/(m[2]?100:1)
      if(css.display==='none'||alpha<.005||clippedOut(p,css.clipPath))return false
    }
    const colored=(v,opacity=1)=>alpha*opacity*paintAlpha(v)>.005
    const area=w>0&&h>0
    if(el instanceof SVGElement){
      if(['image','use'].includes(el.localName))return area
      const text=['text','tspan','textPath'].includes(el.localName)&&el.textContent.trim()
      if(!text&&!(el instanceof SVGGeometryElement))return false
      if(colored(s.stroke,s.strokeOpacity)&&parseFloat(s.strokeWidth)>0)return true
      return area&&el.localName!=='line'&&colored(s.fill,s.fillOpacity)
    }
    const text=Array.from(el.childNodes).some(c=>c.nodeType===3&&c.textContent.trim())
    if(text&&area&&colored(s.webkitTextFillColor||s.color))return true
    return !textOnly&&area&&(el.matches('img,canvas,video')||colored(s.backgroundColor)||
      s.backgroundImage!=='none'||(parseFloat(s.borderTopWidth)>0&&colored(s.borderTopColor)))
  }
  const at=(e,t)=>Math.round(e.start+t*(e.b.top-e.start))
  function frame(e,t,phase){
    const y=at(e,t)
    e.where=`${phase} t=${t} y=${y}`
    seek(y)
    const cut=rail.dataset.cut
    const bareFlow=!e.fits&&!cut&&!rail.children.length
    check(cut===e.kind||bareFlow,`expected data-cut=${e.kind}, got ${cut||'<missing>'}`)
    if(e.fits)check(!rail.hidden,'relay hidden')
    const width=document.documentElement.scrollWidth
    check(width<=innerWidth+1,`horizontal overflow ${width-innerWidth}px`)
    for(const {el,id} of [e.a,e.b])check(!el.hasAttribute('data-camera-covered'),id+' hidden during a join')
    const articles=[e.a.el.firstElementChild,e.b.el.firstElementChild]
    if(e.kind!=='margin')for(const article of articles){
      const top=article.getBoundingClientRect().top
      check(Math.abs(top)<=1.1,`${article.parentElement.id} not pinned: top=${top}`)
    }
    // The sum and intertitles can substitute article ink for a relay mark. Include
    // its actual title and spans in the reverse/jump comparison, clip and all.
    const titles=['sum','intertitle'].includes(e.kind)?articles.flatMap(a=>[...a.querySelectorAll('h2, h2 *, .name-take span, .exposed .subject')]):[]
    let ink=false
    const nodes=tree(rail)
    const shot=nodes.concat(articles,titles).map((el,i)=>{
      for(const name of el.getAttributeNames()){
        if(/^(?:aria-|data-|id$|class$|title$|src$|(?:xlink:)?href$)/.test(name))continue
        const value=el.getAttribute(name)
        const bad=value.search(/NaN|Infinity|undefined|\bnull\b/)
        if(bad!==-1)throw new Error(`${el.localName}[${i}] invalid ${name}: ${value.slice(Math.max(0,bad-20),bad+30)}`)
      }
      const r=el.getBoundingClientRect(),s=getComputedStyle(el)
      const box=[r.x,r.y,r.width,r.height]
      check(box.every(Number.isFinite),`${el.localName}[${i}] invalid bounds ${box}`)
      if(t===.5&&!ink){
        if(i<nodes.length)ink=visible(el,s,r)
        else if(titles.includes(el))ink=visible(el,s,r,true)
      }
      const style=cameraStyle(el,s)
      // Dynamic article height is not shot geometry. Still check its pin and
      // camera styles, and never exempt any part of the relay itself.
      if(articles.includes(el)&&interactive(el.parentElement.id))return style
      return {...style,text:el.childElementCount?'':el.textContent,color:s.color,
        box:box.join(' '),fill:paint(s.fill),stroke:paint(s.stroke),
        paintOpacity:`${s.fillOpacity} ${s.strokeOpacity}`,line:`${s.strokeWidth} ${s.strokeDasharray} ${s.strokeDashoffset}`,
        path:el.getAttribute('d')||el.getAttribute('points')||'',
        ends:el.localName==='line'?['x1','y1','x2','y2'].map(k=>el.getAttribute(k)).join(' '):''}
    })
    // The closing question is painted on the outgoing page itself. Check the
    // actual question and blue reply, then compare their ink on a return seek.
    if(e.a.id==='last-line'&&e.b.id==='year-2027'&&e.fits){
      const canvas=articles[0].querySelector('canvas')
      check(canvas&&visible(canvas,getComputedStyle(canvas),canvas.getBoundingClientRect()),'hidden closing canvas')
      const {width,height}=canvas
      const {data}=canvas.getContext('2d').getImageData(0,0,width,height)
      let question=0,answer=0
      const band=Math.min(width,height*16/9)*.05
      for(let i=0;i<data.length;i+=4){
        const y=Math.floor(i/(4*width))-height/2
        if(Math.abs(y)<band&&data[i]<100&&data[i+2]<130)question++
        // Other samples can contain the animated waiting dots, before any reply.
        if(t===.5&&y>band&&data[i]<105&&data[i+2]>155)answer++
      }
      if(t===.5){
        check(question>0&&answer>0,'missing closing question or blue reply at midpoint')
        ink=true
      }
      shot.push({tag:'closing canvas',text:question+' / '+answer})
    }
    if(t===.5&&!e.fits){
      // Only a measured oversize (track's viewport + 2 rule) permits an empty
      // margin. The articles still have to scroll normally, not pin or vanish.
      const rects=articles.map(a=>a.getBoundingClientRect())
      check(rects.some(r=>Math.abs(r.top)>1.1),'oversized pair pinned')
      check(rects.some((r,i)=>{
        const s=getComputedStyle(articles[i])
        return r.bottom>0&&r.top<innerHeight&&r.width>0&&s.visibility==='visible'&&Number(s.opacity)>0
      }),'no visible article in oversized flow')
      if(!ink){restored(e.a);restored(e.b)}
    }else if(t===.5){
      const detail=e.kind==='sum'?` or article heading text (${titles.length} title nodes)`:''
      check(ink,`no visible midpoint mark${detail}; ${nodes.length-1} relay descendants`)
    }
    return shot
  }
  function test(e,fn){
    try{fn()}catch(err){problems.push(`${e.label} ${e.where}: ${err.message}`)}
  }
  for(const e of edges){
    test(e,()=>{
      // Compare the incoming page to a direct seek at the same instant.
      // A year close-up hides the headline and the live canvas starts in ink.
      e.where=`direct y=${e.b.top}`
      seek(e.b.top)
      const direct=readSheet(e.b,()=>e.b.clean.map(({el,control})=>({el,control,style:restStyle(el,control)})))
      const early=frame(e,.31,'forward')
      e.mid=frame(e,.5,'forward')
      frame(e,.76,'forward')
      same(early,frame(e,.31,'reverse'),'in-place reverse')
      e.where=`release y=${e.b.top}`
      seek(e.b.top)
      check(!rail.children.length,`${rail.children.length} relay children left`)
      restored(e.a)
      restored(e.b,direct)
    })
  }
  // Interleave distant halves without releasing between jumps. Check the old
  // pages as well as the new frame, so leaked page effects can't go unnoticed.
  let previous,probe
  for(const e of edges.slice(n/2).flatMap((edge,i)=>[edge,edges[i]])){
    if(!e.mid)continue
    test(e,()=>{
      same(e.mid,frame(e,.5,'jump'),'remounted midpoint')
      // Failed probes can leave consecutive jumps sharing a still-active page.
      if(previous)for(const row of [previous.a,previous.b]){
        if(row!==e.a&&row!==e.b)restored(row)
      }
      if(!probe&&e.kind===e.a.id)probe={kind:e.kind,label:e.label,y:at(e,.5)}
    })
    previous=e
    delete e.mid
  }
  seek(0)
  if(rail.children.length)problems.push('relay not empty on return to top')
  for(const r of rows){try{restored(r)}catch(err){problems.push(err.message)}}
  if(!probe&&!problems.length)problems.push('no ordinary reel exercised')
  const entry=edges.find(e=>e.a.id===from&&e.b.id==='unit-distance')
  const plane=entry?.fits?{from,near:at(entry,.95),back:at(entry,.775)}:null
  return {n,problems,margins,probe,plane}
}

// A release would rebuild the projection and hide stale targets. Keep the same
// shot mounted through both real clicks and their immediate reversals.
async function checkCorners(page,plane,errors){
  const shot=await page.evaluateHandle(({from,near,back})=>{
    // These four 5.5-radius marks distinguish the projected corners from other relay dots.
    const projected='.relay circle[r="5.5"]'
    const rail=document.querySelector('.relay')
    function seek(y){
      scrollTo({top:y,behavior:'instant'})
      dispatchEvent(new Event('scroll'))
      if(scrollY!==y||rail.dataset.cut!==from)throw new Error(`expected ${from} at ${y}, got ${rail.dataset.cut} at ${scrollY}`)
    }
    function center(el){
      const r=el.getBoundingClientRect()
      return [r.x+r.width/2,r.y+r.height/2]
    }
    function centers(selector,count){
      const nodes=document.querySelectorAll(selector)
      if(nodes.length!==count)throw new Error(`${selector}: expected ${count}, got ${nodes.length}`)
      return Array.from(nodes,center)
    }
    const live=()=>[...centers('#plane circle',2),...centers('#plane [data-handle]',2)]
    const worst=(a,b)=>Math.max(...a.map(([x,y])=>Math.min(...b.map(([u,v])=>Math.hypot(x-u,y-v)))))
    let before
    return {
      aim(id){
        seek(near)
        const button=document.getElementById(id)
        if(!button||button.matches(':disabled'))throw new Error('control missing or disabled')
        const [x,y]=center(button)
        if(!button.contains(document.elementFromPoint(x,y)))throw new Error(`control not hittable at ${x},${y}`)
        before=live()
        return [x,y]
      },
      reverse(){
        if(scrollY!==near||rail.dataset.cut!==from)throw new Error('click moved the camera')
        const moved=worst(live(),before)
        seek(back)
        const dots=centers(projected,4),targets=live()
        return {moved,error:Math.max(worst(dots,targets),worst(targets,dots))}
      }
    }
  },plane)
  for(const id of ['solve','square']){
    const label=`${plane.from} -> unit-distance t=.95 #${id} -> .775`
    try{
      const [x,y]=await shot.evaluate((s,id)=>s.aim(id),id)
      await page.mouse.click(x,y) // never auto-scroll a control into view
      const {moved,error}=await shot.evaluate(s=>s.reverse())
      if(!(moved>1))errors.add(`${label}: live points did not move`)
      if(!(error<=1))errors.add(`${label}: worst corner error ${error.toFixed(3)}px (limit 1px)`)
    }catch(e){errors.add(`${label}: ${e.message}`)}
  }
  await shot.dispose()
  await page.evaluate(()=>{scrollTo({top:0,behavior:'instant'});dispatchEvent(new Event('scroll'))})
}

async function inspect(browser,width,height,short){
  const label=`${short?'short':'long'} ${width}x${height}`
  const page=await browser.newPage({viewport:{width,height},reducedMotion:'no-preference'})
  const errors=new Set()
  page.setDefaultTimeout(6000)
  page.on('pageerror',e=>errors.add(e.message))
  page.on('console',m=>{
    if(m.type()==='error'&&/attribute .*Expected|NaN|Infinity/.test(m.text()))errors.add(m.text().slice(0,240))
  })
  let stage='loading'
  try{
    await page.goto(root+(short?'short/':''))
    await page.waitForSelector('.tracking')
    await page.evaluate(async()=>{await document.fonts.ready;await new Promise(requestAnimationFrame)})
    stage='sweep'
    const {n,problems,margins,probe,plane}=await page.evaluate(sweep,{short,reels})
    console.log(`${label}: ${n} edges; margins: ${margins.join(', ')||'none'}`)
    for(const problem of problems)errors.add(problem)
    if(plane){
      stage=`${plane.from} -> unit-distance live corners`
      await checkCorners(page,plane,errors)
    }
    if(!short&&width===1366){
      stage='answer-line -> arithmetic: wheel coast'
      await page.mouse.move(100,100)
      await page.mouse.wheel(0,100)
      await page.waitForFunction(()=>Math.abs(scrollY-document.querySelector('#arithmetic').offsetTop)<1)
    }else if(probe){
      // Don't race the coast's last animation frame. On the other three pages
      // use real scroll delivery and change the media query while a cut is live.
      stage=`${probe.label}: entering mid-cut y=${probe.y}`
      await page.evaluate(y=>scrollTo({top:y,behavior:'instant'}),probe.y)
      await page.waitForFunction(({kind,y})=>{
        const rail=document.querySelector('.relay')
        return Math.abs(scrollY-y)<1&&rail.dataset.cut===kind&&!rail.hidden&&rail.children.length>0
      },probe)
      stage=`${probe.label}: reducing motion mid-cut`
      await page.emulateMedia({reducedMotion:'reduce'})
      await page.waitForFunction(()=>{
        const rail=document.querySelector('.relay')
        return matchMedia('(prefers-reduced-motion: reduce)').matches&&rail.hidden&&!rail.children.length
      })
      await page.evaluate(()=>{
        scrollTo(0,100)
        dispatchEvent(new Event('scroll'))
        const rail=document.querySelector('.relay')
        if(!rail.hidden||rail.children.length)throw new Error('answer-line: motion resumed while reduced')
      })
    }
  }catch(e){errors.add(`${stage}: ${e.message}`)}
  finally{await page.close()}
  if(errors.size){
    console.error(`${label}: ${errors.size} failure(s)\n  ${[...errors].join('\n  ')}`)
    process.exitCode=1
  }
}
async function main(){
  const browser=await chromium.launch({headless:true,executablePath:chrome,channel:chrome?undefined:'chrome'})
  try{
    for(const short of [false,true]){
      await inspect(browser,1366,768,short)
      await inspect(browser,390,844,short)
    }
  }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1})
