import {navy, cobalt, soft, ease, mix, tau} from './lens.mjs'

// Connect every second vertex for the diagonals. Each unordered pair occurs once.
const points = Array.from({length:5}, (_,i) => [-5+17*Math.sin(i*tau/5), -17*Math.cos(i*tau/5)])
export function pentagon(v, seconds) {
  for (const step of [1,2]) {
    for (const [i, [x,y]] of points.entries()) {
      const [a,b] = points[(i+step)%5]
      const start = step===1 ? .3+i*.21 : 2.14+i*.25
      const progress = ease(seconds, start, start+.38)
      if (progress) v.line(x,y,mix(x,a,progress),mix(y,b,progress),step===1?cobalt:'#187b6d',.54)
    }
  }
  for (const p of points) v.dot(...p,1,navy)
  const answer = ease(seconds,5.45,5.9)
  v.fade(ease(seconds,3.68,4.05)*(1-ease(seconds,5,5.41)),()=>v.text('10',26,0,11,navy))
  v.fade(answer,()=>v.text('2',26,0,12,cobalt))
  v.text(v.word('distinct'),0,22,3.4,soft,67)
}
