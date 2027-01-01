# Keeping a reader's place

`place.mjs` only maps coordinates. Let the browser handle ordinary scrolling; do not run `restore` on every scroll or on a playback timer.

1. **Measure the settled current layout.** Read `scrollY` once and, without intervening writes, measure each scene in reading order with `getBoundingClientRect()`. Use `top: rect.top + scrollY` and `height: rect.height` in CSS pixels, without rounding. Use stable scene IDs across editions and set `extra: true` only for expanded-only scenes. Omit absent scenes; keep the order of scenes with coincident tops. Cache the rows together with `maxScroll = Math.max(0, scroller.scrollHeight - scroller.clientHeight)` from the document scrolling element.
2. **Capture before changing layout.** To preserve a finished document, call `capture(oldRows, oldY, oldMaxScroll)` before switching editions or changing styles. All three values must come from the **previous layout**. For rotation or resize the browser may reflow before notifying the host: keep the latest mark from natural scrolling against the last settled rows and maximum. Retain it through reflow; do not recapture with a newly clamped offset or the new maximum. For reopening, persist the mark as JSON, not the old pixels.
3. **Remeasure after the change.** Once the new content, fonts and images have settled, measure `newRows` and `newMaxScroll` together as in step 1.
4. **Restore once.** Call `restore(newRows, savedMark, newMaxScroll)`. If the result is not `null` (including `0`), scroll there instantly. Otherwise leave the browser's position alone. Resume tracking against the new measurements; if the reader has already scrolled intentionally during the change, discard the pending restore.

## What the mark means

`capture(rows, y)` records the scene at the viewport top. The last scene entered within the 0.55 CSS pixel allowance wins. Progress uses the full scene height, not height minus viewport; a zero-height scene has zero ordinary progress.

`capture(rows, y, maxScroll)` changes only the document end. With a finite positive maximum, reaching it, coming within 0.55 CSS pixels of it, or overscrolling past it saves the **final scene** with `fraction: 1`. This includes a short footer even if the viewport top is in an earlier scene. A page with no scroll range does not imply completion.

`restore` applies a surviving ID's finite fraction, bounded to `[0, 1]`, to its new height and clamps the result to the new scroll range. A completed scene that still ends the document therefore lands at the new bottom. If more scenes now follow it, the mark still means the end of that scene. A missing ID can use only the saved shared fallback's top. The fallback is the preceding shared ID, or the first shared ID if there is no preceding one.

Run from the repository root: `node --test src/place/place.test.mjs`.
