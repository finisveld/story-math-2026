import { buildLayout } from './layout.mjs';

export function studio(rows, reduced = false) {
  const { clock, displayY } = buildLayout(rows, reduced);
  // A top is not a unique time. Accumulate each row's own start in DOM order.
  const starts = [];
  let start = 0;
  for (const { id, hold, travel = 0 } of rows) {
    starts.push({ id, ms: start, hold, travel });
    start += hold + travel;
  }

  function frame(ms) {
    const cursor = clock.at(ms);
    return { cursor, y: displayY(cursor) };
  }

  return {
    duration: clock.duration,
    get cues() { return starts.map(({ id, ms }) => ({ id, ms })); },
    get scenes() { return starts.map(scene => ({ ...scene })); },
    fromScroll(y) { return clock.seek(y).ms; },
    frame,
  };
}
