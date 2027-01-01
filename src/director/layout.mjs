import { timeline } from './clock.mjs';

// Live playback and random-access rehearsal share the same display policy.
export function buildLayout(rows, reduced) {
  if (typeof reduced !== 'boolean') throw new TypeError('Expected a boolean motion preference');
  const clock = timeline(rows);
  // The logical travel cursor has an eased y, not the departure top. Snapshot
  // the latter once so a reduced-motion frame never has to search the rows.
  const tops = new Map();
  if (reduced) {
    for (const { id, top } of rows) tops.set(id, top);
  }

  function displayY(cursor) {
    if (cursor === null) return null;
    return reduced && cursor.phase === 'travel' ? tops.get(cursor.id) : cursor.y;
  }

  return { clock, reduced, displayY };
}
