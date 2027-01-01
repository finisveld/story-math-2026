import {cobalt, red, ease} from './lens.mjs'
import {grid} from '../lib/lesson.mjs'

// Show a witness to a bad placement before testing the next attempt.
// The final four corners illustrate the rule, not the research construction.
export function capSet(v, {local}) {
  const t = local * 1000
  const show = (a, span = 400) => ease(t, a, a + span)
  v.clear()
  v.fade(show(900, 650), () => {
    const d = 285
    v.grid(-d, -d, 2*d, 2*d, d, '#afc1dc', 3)
    for (let j=-1; j<=1; j++) for (let i=-1; i<=1; i++) v.dot(i*d, j*d, 7, '#8399b9')
    const point = (i, j, k) => v.dot(i*d, j*d, 31*k, cobalt)
    const strike = (a, b, c, x) => {
      const k = ease(t, a, b)
      if (k) v.fade(1-show(c, 650), () =>
        v.line(-325, -325*x, 650*k-325, (650*k-325)*x, red, 7))
    }
    point(-1, -1, show(grid.first))
    point(1, 1, show(grid.second))
    point(0, 0, show(grid.third)*(1-show(grid.retry, 620)))
    strike(grid.strike, grid.strike + 1140, grid.retry - 450, 1)
    point(1, -1, show(grid.retry + 620))
    const attempt = show(12680)*(1-show(14150))
    point(1, 0, attempt)
    v.fade(attempt, () => v.line(d, -d-35, d, -d-35+640*show(13060, 540), red, 7))
    point(-1, 1, show(14550))
    const tick = show(grid.finish, 480)
    v.fade(tick, () => v.path([[-39,375], [-11,403], [-11+60*tick,403-71*tick]], cobalt, 8))
  })
}
