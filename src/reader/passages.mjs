// Paragraphs follow the clock of their illustration. All other pages stay
// on their first paragraph, ready to come into view during the next turn.
const starts={
  'last-a':[0,4600], 'last-b':[0,3700], 'last-c':[0,5550],
  'last-d':[0,5000], 'last-e':[0,5500], 'last-f':[0,6300,11500],
  'last-g':[0,5000], 'last-h':[0,5100],
  censorship:[0,8000,19000,31000,46000,52000,56300,63000,79000,93000]
}

export function passageStarts(id,short){
  return short&&id==='censorship'?[0,5000,10000,20200,32000]:starts[id]
}

export function passages(page){
  const scenes=new Map()
  for(const section of page){
    const lines=[...section.querySelectorAll('[data-entrance]')]
    if(lines.length)scenes.set(section.id,{lines,active:0,hold:Number(section.dataset.hold)})
  }
  function show(scene,index){
    if(index===scene.active)return
    scene.lines[scene.active].classList.remove('present')
    scene.lines[index].classList.add('present')
    scene.active=index
  }
  let current
  return ({id,phase,fraction})=>{
    const scene=scenes.get(id)
    if(current&&current!==scene)show(current,0)
    current=scene
    if(!scene)return
    const ms=phase==='travel'?scene.hold:Math.round(scene.hold*fraction)
    show(scene,scene.lines.findLastIndex(p=>Number(p.dataset.entrance)<=ms))
  }
}
