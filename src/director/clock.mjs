const PAUSE_TOLERANCE = 0.55;

// First matching index for a false ... false, true ... true predicate.
function lowerBound(items, matches) {
  let lo = 0;
  let hi = items.length;
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (matches(items[mid])) hi = mid;
    else lo = mid + 1;
  }
  return lo;
}

function validId(id) {
  return typeof id === 'string' && id.trim().length > 0;
}

function indexRows(rows) {
  if (!Array.isArray(rows)) throw new TypeError('Expected an array of rows');
  const scenes = [];
  const byId = new Map();
  let duration = 0;
  let minTop = 0;
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    if (!row || typeof row !== 'object' || Array.isArray(row)) {
      throw new TypeError(`Expected a record at row ${i}`);
    }
    const last = i === rows.length - 1;
    const { id, top, hold, travel = last ? 0 : undefined } = row;
    if (!validId(id) || byId.has(id)) {
      throw new TypeError(`Expected a unique, nonblank string id at row ${i}`);
    }
    if (!Number.isFinite(top) || top < minTop) {
      throw new RangeError(`Expected a finite, nonnegative, nondecreasing top at row ${i}`);
    }
    if (!Number.isSafeInteger(hold) || hold < 0 || !Number.isSafeInteger(travel) || travel < 0) {
      throw new RangeError(`Expected nonnegative safe integer times at row ${i}`);
    }
    if (last && travel !== 0) throw new RangeError('Last row cannot travel');
    const depart = duration + hold;
    const end = depart + travel;
    if (!Number.isSafeInteger(end)) throw new RangeError('Unsafe total duration');
    const rest = row.rest ?? top;
    if (!Number.isFinite(rest) || rest < top || (!last && rest > rows[i + 1]?.top)) {
      throw new RangeError('The end of the hold must lie inside its scene');
    }
    const scene = { id, top, rest, hold, travel, start: duration, depart, end };
    scenes.push(scene);
    byId.set(id, scene);
    duration = end;
    minTop = top;
  }

  // Index occupied tops once, keeping the first hold and the outgoing motion.
  // A cut may skip a top, but travel must still target the immediate DOM row.
  const stops = [];
  for (let i = 0; i < scenes.length; i++) {
    const scene = scenes[i];
    scene.to = scene.travel ? scenes[i + 1].top : scene.top;
    if (scene.start === scene.end && i < scenes.length - 1) continue;
    const stop = stops[stops.length - 1];
    if (!stop || stop.top !== scene.top) {
      stops.push({ top: scene.top, entry: scene, exit: scene });
    } else {
      if (!stop.entry.hold && scene.hold) stop.entry = scene;
      stop.exit = scene;
    }
  }
  return { duration, scenes, byId, stops };
}

function smoothstep(t) {
  return t * t * (3 - 2 * t);
}

// Invert from the nearer endpoint to avoid subtracting nearly equal numbers.
// For p = sin²(3a), the inverse is 1/2 - cos(pi/3 + 2a), in product form below.
function inverseStep(p) {
  if (p === 0.5) return 0.5;
  const a = Math.asin(Math.sqrt(p)) / 3;
  return 2 * Math.sin(a) * Math.sin(Math.PI / 3 + a);
}

// The preceding representable time for a strictly positive integer boundary.
// Half a relative epsilon rounds down one float, including at powers of two.
function before(end) {
  return end - end * (Number.EPSILON / 2);
}

function validateCursor(cursor) {
  if (!cursor || typeof cursor !== 'object') throw new TypeError('Expected a cursor');
  const { id, ms, y, phase, fraction } = cursor;
  const empty = id === null && phase === 'end' && ms === 0 && y === 0;
  const validProgress = phase === 'hold' || phase === 'travel'
    ? Number.isFinite(fraction) && fraction >= 0 && fraction < 1
    : phase === 'end' && fraction === 1;
  if ((!empty && !validId(id)) || !Number.isFinite(ms) || ms < 0 ||
      !Number.isFinite(y) || y < 0 || !validProgress) {
    throw new TypeError('Invalid previous cursor');
  }
}

export function timeline(rows) {
  const { duration, scenes, byId, stops } = indexRows(rows);
  const last = scenes[scenes.length - 1];

  function at(ms) {
    if (!Number.isFinite(ms)) throw new TypeError('Expected finite milliseconds');
    ms = Math.max(0, Math.min(ms, duration));
    if (ms === duration) {
      return { id: last?.id ?? null, ms, y: last?.rest ?? 0, phase: 'end', fraction: 1 };
    }
    // Strict > makes every phase half-open and skips all zero-time rows.
    const scene = scenes[lowerBound(scenes, s => s.end > ms)];
    const { id, start, top: entry, rest: top, hold, depart, travel, to } = scene;
    if (ms < depart) {
      const fraction = (ms - start) / hold;
      return { id, ms, y: entry + fraction * (top - entry), phase: 'hold', fraction };
    }
    const fraction = (ms - depart) / travel;
    const y = fraction <= 0.5
      ? top + (to - top) * smoothstep(fraction)
      : to - (to - top) * smoothstep(1 - fraction);
    return { id, ms, y, phase: 'travel', fraction };
  }

  function seek(scrollY, hintMs) {
    if (!Number.isFinite(scrollY)) throw new TypeError('Expected a finite scroll position');
    if (hintMs != null) {
      const hint = at(hintMs);
      if (scrollY >= hint.y - PAUSE_TOLERANCE && scrollY <= hint.y + PAUSE_TOLERANCE) {
        return hint;
      }
    }
    if (!last || scrollY < stops[0].top) return at(0);
    const i = lowerBound(stops, stop => stop.top >= scrollY);
    const right = stops[i];
    if (right && scrollY === right.top) return at(right.entry.start);

    // Each pinned illustration has a reversible stretch of page before
    // the eased move to the next one. Both stretches belong to the reader.
    const left = stops[i - 1];
    const { top: entry, rest: top, start, hold, to, depart, travel, end } = left.exit;
    if (scrollY < top && hold) return at(start + hold * (scrollY - entry) / (top - entry));
    if (!right) return at(duration);
    if (scrollY < to) {
      const up = scrollY - top;
      const down = to - scrollY;
      const t = inverseStep(Math.min(up, down) / (to - top));
      const ms = up <= down ? depart + t * travel : end - t * travel;
      return at(Math.min(ms, before(end)));
    }

    // No time exists inside an instantaneous jump. If travel led into the
    // jump, its open end is the closest sample on the lower side of the gap.
    const lower = at(to > top ? before(end) : left.entry.start);
    return scrollY - lower.y < right.top - scrollY ? lower : at(right.entry.start);
  }

  function remap(previous) {
    validateCursor(previous);
    const { id, phase, fraction, y } = previous;
    const scene = byId.get(id);
    if (!scene) return seek(y);
    const { start, depart, end, hold, travel } = scene;
    if (phase === 'hold') {
      return at(hold ? Math.min(start + fraction * hold, before(depart)) : start);
    }
    // A former end is the point of departure if this scene now continues.
    if (travel) {
      return at(phase === 'end' ? depart : Math.min(depart + fraction * travel, before(end)));
    }
    // If travel became a cut, stay on the same scene if it still has a hold.
    return at(scene !== last && hold ? before(end) : end);
  }

  return { duration, at, seek, remap };
}
