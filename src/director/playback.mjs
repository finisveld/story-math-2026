import { buildLayout } from './layout.mjs';

const RESUME_TOLERANCE = 0.55;

function checkTime(now) {
  if (!Number.isFinite(now)) throw new TypeError('Expected a finite timestamp in milliseconds');
}

export function playback(rows, reduced = false) {
  let layout = buildLayout(rows, reduced);
  let cursor = null;
  let run = null;

  function frame() {
    // Keep the saved cursor private even if a caller edits its copy.
    return { cursor: cursor && { ...cursor }, y: layout.displayY(cursor), playing: run !== null };
  }

  function rebase(now) {
    run = cursor.phase === 'end' ? null : { baseNow: now, baseMs: cursor.ms, lastNow: now };
  }

  function start(now, scrollY, scrubMs) {
    checkTime(now);
    if (!Number.isFinite(scrollY)) throw new TypeError('Expected a finite scroll position');
    const y = layout.displayY(cursor);
    if (y === null || scrollY < y - RESUME_TOLERANCE || scrollY > y + RESUME_TOLERANCE) {
      // An intentional move can land near the old *logical* y. Do not pass
      // that old time as a hint after the display-position check has failed.
      cursor = Number.isFinite(scrubMs) ? layout.clock.at(scrubMs) : layout.clock.seek(scrollY);
    }
    if (cursor.phase === 'end') cursor = layout.clock.at(0);
    rebase(now);
    return frame();
  }

  function tick(now) {
    checkTime(now);
    if (run && now > run.lastNow) {
      const ms = run.baseMs + (now - run.baseNow);
      cursor = layout.clock.at(Math.min(ms, layout.clock.duration));
      run.lastNow = now;
      if (cursor.phase === 'end') run = null;
    }
    return frame();
  }

  function pause() {
    run = null;
    return frame();
  }

  function replace(nextRows, nextReduced = layout.reduced) {
    const next = buildLayout(nextRows, nextReduced);
    const mapped = cursor && next.clock.remap(cursor);
    layout = next;
    cursor = mapped;
    // Replacement has no timestamp: it repaints the last sampled instant.
    if (run) rebase(run.lastNow);
    return frame();
  }

  function forget() {
    run = null;
    cursor = null;
  }

  return { start, tick, pause, replace, forget, read: y => layout.clock.seek(y, cursor?.ms) };
}
