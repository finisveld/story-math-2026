# Scroll integration

Import `{ formation }` from `./formation.mjs`. On each paint use the latest normalized scroll progress, including after jumps or resize. Write the returned frame directly, **including zeros**; don't tween from the previous frame. Keep six SVG groups keyed by array index, not sorted by position.

- The diagram uses `0 0 380 292` coordinates. For a standalone SVG use that viewBox with `preserveAspectRatio="xMidYMid meet"`. For the moving group use the viewport transform below instead. Keep fractional coordinates and scaling strokes on narrow screens.
- Translate each group to `(x,y)`. Center a persistent `<rect>` at the local origin with `x=-width/2`, `y=-height/2` and both corner radii set to `rx`. Keep its outline visible. Apply `innerOpacity` and `dotOpacity` only to the details; update the core circle and rule separately.
- Draw bar `j` at local `y=60-20*j` using `bars[j]` of the inset span. Hide zero-length strokes if using round caps. The sixth outline stays empty.

Starting angles in column order are `[3,4,2,1,5,0] × π/3` (SVG y increases down). The upper pair moves outward and the lower pair inward before alignment. The reflection axis shifts 1.5 units to match the specified row. The initial tangencies are intentional: clearance and the 12-unit viewport margin refer to paths, not stroke thickness. Thick strokes can touch briefly near the start.

## Moving group

Import `{ framing }` from `./framing.mjs`. Use a viewport-sized SVG with one user unit per CSS pixel. Measure the **untransformed** endpoint layouts in that space (origin of the diagram viewBox, not its center). Recompute them on resize. Set `group` to the common parent `<g>` of all six pieces, the core and rule. On the same paint as `formation(t)`:

```js
const { x, y, scale } = framing(from, to, { width, height }, t);
group.setAttribute('transform', `translate(${x} ${y}) scale(${scale})`);
```

Put the background `<circle cx="190" cy="146" ...>` first inside `group` so it moves and scales with the diagram. For an independently sized background outside the group, set its viewport center to `(x + 190 * scale, y + 146 * scale)` each paint instead. Don't also apply the endpoint SVG's scaling or clip to its column.

The centered viewBox occupies 80% of viewport width, capped by viewport height, from `.40` through `.66`. The return is underway when incoming text starts at `.76`. Supply positive dimensions and scales, with visible art fitting at each endpoint; unused viewBox margins can extend offscreen.

From the project root: `node --test src/medal/*.test.mjs`.
