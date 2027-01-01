# Using the scroll clock

Build `const clock = timeline(rows)` after measuring layout. Supply **document scroll targets**, not sticky element viewport offsets. Apply the sticky inset and clamp to the page's scrollable range before building the clock. Do not deduplicate targets. Construction snapshots the data in O(n) time and space; `at`, `seek` and `remap` take O(log n) time, including for a long run of equal tops. Nothing reads the DOM or advances time implicitly.

## Reader playback (including reduced motion)

Use `import { playback } from './playback.mjs'` and create one `const player = playback(rows, reduced)` per reader. The optional boolean `reduced` defaults to `false`. The player owns its clock and saved progress, not the animation loop, DOM or timers.

`start`, `tick`, `pause` and `replace` return a snapshot `{ cursor, y, playing }`:

- `cursor` is the logical clock result `{ id, ms, y, phase, fraction }` in either motion mode. Use it for progress and scene selection.
- **Paint the outer `y`**, including `0`, not `cursor.y`. In reduced motion the display stays at the departing scene's top throughout travel, then cuts to the next scene. For example, halfway from 0 to 800, `cursor.y` is 400 but `y` is 0. The cut does not shorten the timeline.
- `playing` tells the host whether to schedule another tick. Before the first start or after `forget()`, the snapshot is `{ cursor: null, y: null, playing: false }`. A null `y` means **do not scroll**.

Call `player.start(now, scrollY)` with the actual viewport position. On each frame call `player.tick(now)` using finite millisecond timestamps from the same time source. Paint each returned position without additional easing. Duplicate or older ticks do not rewind playback. `player.pause()` stops without advancing past the last painted frame; ticks while stopped return that frozen frame. The next `start` uses a new time origin, excluding the pause.

`start` resumes the saved cursor when the viewport is within ±0.55 CSS px of the **displayed** position. Farther away it seeks from scratch, even if the viewport happens to match the old logical position. On explicit takeover, call `player.forget()` to stop and clear the frame even for a tiny drag. It returns nothing. Stop the host's frame loop on pause, takeover or completion. Starting from `end` restarts at time zero; a fresh seek to the top of a positive final hold still plays that hold. A zero-duration clock stays stopped.

On resize, edition change or motion preference change, paint `player.replace(newRows, reduced)` immediately. Omit the second argument to retain the current mode. This remaps the **logical** cursor even when paused. During playback the replacement represents the last painted timestamp, so only the time since that frame is added on the next tick. It does not start a stopped player. A replacement before start or after takeover updates the layout without moving the reader.

## Random-access rehearsal

```js
import { studio } from './studio.mjs';

const { duration, cues, frame } = studio(rows, reduced);
const { cursor, y } = frame(duration / 2);
```

`frame(ms)` accepts finite milliseconds in any order, clamps to `[0, duration]` and returns a fresh logical `cursor` and display `y` using the live motion policy. Each lookup takes O(log n) time. The page handles painting and rebuilds the studio after layout or preference changes.

Read `cues` once for a private list of `{ id, ms }` hold starts in row order, including detail rows and repeated tops. Zero-length holds keep their cue even when timestamps coincide; `frame` follows the clock's shared-instant rule below.

## Direct clock use (when displaying logical positions)

- During playback, call `clock.at(elapsedMs)` and render its `y`. Keep fractional milliseconds and CSS pixels. `fraction` is elapsed phase time, not eased distance.
- On pause, save the whole returned cursor. To resume on the same layout, use `clock.seek(scrollY, paused.ms)`. Within **±0.55 CSS px inclusive**, measured before clamping, this recovers the exact cursor, even midway through a hold or flat travel. A hint of `0` is valid.
- On explicit manual takeover, drop the hint (`clock.seek(scrollY)`). Otherwise a short drag could look like viewport rounding. A position alone cannot identify a particular time on a stationary stretch. In moving regions the inverse is accurate to floating-point precision, not necessarily bit-exact.
- For a resize or edition switch, call `nextClock.remap(savedCursor)` **before** seeking against the new layout. Render its `y` and use its `ms` as the new playback base or pause hint. Never reuse the old clock's milliseconds as a hint on the new clock.

## Boundaries and edition changes

Phases cover `[start, end)`. At a shared instant the following nonempty phase wins, even across several zero-time rows. At total duration the result is `end` on the last row with fraction `1`. Times and positions strictly outside the playable range clamp to the corresponding endpoint.

An exact top with no hint enters the first positive hold there, otherwise the first playable instant there. Motion away uses the last row leaving that top. A zero-time jump has no intermediate frames: seek chooses the closer reachable side, later on a tie. If a moving interval ends directly in a cut, its lower-side sample is the last representable time before the cut. Every result can be replayed with `at(result.ms)`.

IDs must identify the same content across editions. Matching holds and travels retain their time fraction, even if a destination changed or motion became flat. A removed hold advances to departure. A removed travel maps to the final end or the last instant of a remaining hold before a cut. A wholly instantaneous scene follows the shared-instant rule. If an old ending now continues, it resumes at departure from that ID, not at the end of the new edition. A missing ID uses `seek(previous.y)` with no hint, including for a removed ending.

## Input policy

Pass an array in DOM order with unique nonblank string IDs, finite nonnegative nondecreasing `top` values and nonnegative safe integer `hold` and `travel` times. Total milliseconds must also be a safe integer. The last travel must be zero or omitted. An empty array has duration zero and returns `{ id: null, ms: 0, y: 0, phase: 'end', fraction: 1 }`.

Queries accept finite numbers, with `null` or `undefined` meaning no hint. `remap` expects a complete cursor as returned by a clock: nonnegative finite `ms` and `y`, a valid ID, and `hold` or `travel` fraction in `[0, 1)` or `end` fraction `1` (or the empty cursor). Invalid inputs throw; the clock does not sort, coerce, or repair records.

Run `node --test src/director/*.test.mjs` from the repository root.
