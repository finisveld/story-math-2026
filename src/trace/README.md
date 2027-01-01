# Reader integration

```js
import { traceRule } from './rule.mjs';

const { x1, y1, cx, cy, x2, y2 } = traceRule(from, to, progress, lane);
const d = `M ${x1} ${y1} Q ${cx} ${cy} ${x2} ${y2}`;
```

Use `d` for **one** stroked, unfilled path. Supply finite, positive-length horizontal (left-to-right) or vertical (top-to-bottom) rules in `{x1,y1,x2,y2}` form. Both rules and `lane` (the gutter x left of both columns) must be in the same CSS-pixel space as the path. Apply the current scroll translation to both rules, not again to the result. Recompute the insets and lane after reflow.

Keep the pair in reading order. Sample current progress directly, decreasing it to reverse; no prior frame, intermediate samples or extra easing are needed. Progress clamps to `[0,1]`. The quadratic midpoint follows the turns and is exactly on the lane for the middle half. For nearly level rules the center can briefly double back along the lane to keep the turns smooth, without flipping the stroke.

For 12–32 px prints the chord is at most 56 px. The bend limit keeps even the control polygon under `56 * sqrt(1.25) < 64` px, so the arc also fits (excluding stroke caps).

## Optional article spacing

```js
import { closeGap } from './spacing.mjs';

const { outgoing, incoming } = closeGap(gap, travel, progress);
```

Measure `gap` from the outgoing content bottom to the incoming content top **without transforms**. Use the positive scroll distance between stops for `travel`, not the viewport height unless they coincide. Keep these measurements fixed until layout changes. Apply `outgoing` and `incoming` as signed CSS `translateY` pixels on top of natural scrolling, then measure both rules for `traceRule`. Replace the offsets each frame; don't accumulate them or feed the compressed gap back in.

Use linear scroll progress `t = (scrollY - start) / travel`. Each screen position is `initialY - travel*t + offset(t)`. The mirrored easing has peak slope `8/3`; capping each peak offset at `0.30 * travel` limits the speed change to 80% of natural scroll. Both articles therefore move upward at 20–180% of scroll speed during forward scroll, even for huge gaps. Extra easing of `t` would invalidate this bound.

At midpoint the pair removes up to `0.60 * travel` of space above the `0.18 * travel` minimum, leaving dense pages alone. Larger gaps retain extra room rather than risk reversing an article. For `gap=560`, `travel=844`, the offsets are **+204.04px** and **−204.04px**, leaving **151.92px**.

Run `node --test src/trace/rule.test.mjs src/trace/spacing.test.mjs` from the project root. No packages or browser required.
