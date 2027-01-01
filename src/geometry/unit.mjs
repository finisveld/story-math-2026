/**
 * All coordinates and parameters must be finite numbers (TypeError otherwise,
 * including overflow in a projection). Invalid sizes, padding or snap radii
 * throw RangeError. Points and edges are fresh on each call.
 */
const MAX_X = 0.75;
const MIN_Y = 0.55;
const MAX_Y = 1.35;
const SLANT_Y = Math.sqrt(3) / 2;

function finite(...values) {
  if (!values.every(Number.isFinite)) throw new TypeError('Expected finite numbers');
}

function point(x, y) {
  finite(x, y);
  return { x, y };
}

function clamp(value, low, high) {
  return Math.max(low, Math.min(high, value));
}

function offset(x, y) {
  finite(x, y);
  return { x: clamp(x, -MAX_X, MAX_X), y: clamp(y, MIN_Y, MAX_Y) };
}

/** Clamp D, then measure all six pairs in world units. No snapping here. */
export function layout(x = 0, y = 1) {
  const d = offset(x, y);
  const points = [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: d.x + 1, y: d.y }, d];
  const edges = [];
  for (let i = 0; i < points.length; i++) {
    for (let j = i + 1; j < points.length; j++) {
      const a = points[i];
      const b = points[j];
      const length = Math.hypot(b.x - a.x, b.y - a.y);
      if (Math.abs(length - 1) <= 1e-9) edges.push([i, j]);
    }
  }
  return { points, edges };
}

/** Fit the whole board in local CSS pixels (y down). Rebuild on resize.
 * Padding must be nonnegative and less than half of each dimension. */
export function project(width, height, padding = 0) {
  finite(width, height, padding);
  const scale = Math.min(
    (width - 2 * padding) / (1 + 2 * MAX_X),
    (height - 2 * padding) / MAX_Y,
  );
  if (padding < 0 || scale <= 0) throw new RangeError('Padding must leave positive drawing space');

  return {
    toScreen({ x, y }) {
      finite(x, y);
      return point(width / 2 + (x - 0.5) * scale, height / 2 + (MAX_Y / 2 - y) * scale);
    },
    toWorld({ x, y }) {
      finite(x, y);
      return point(0.5 + (x - width / 2) / scale, MAX_Y / 2 - (y - height / 2) / scale);
    },
  };
}

/**
 * Keep D's world origin and the local CSS start pointer from pointerdown,
 * even when grabbing C. No motion returns the clamped origin without snapping.
 * For movement, test the actual release against the nearest slant in CSS pixels
 * before clamping (inclusive radius, ties go right, zero disables snapping).
 */
export function drag(origin, start, current, projection, radiusPx = 0) {
  finite(origin.x, origin.y, radiusPx);
  if (radiusPx < 0) throw new RangeError('Negative snap radius');
  const from = projection.toWorld(start);
  const to = projection.toWorld(current);
  if (start.x === current.x && start.y === current.y) return offset(origin.x, origin.y);
  const x = origin.x + (to.x - from.x);
  const y = origin.y + (to.y - from.y);

  if (radiusPx > 0) {
    const target = { x: x < 0 ? -0.5 : 0.5, y: SLANT_Y };
    const p = projection.toScreen({ x, y });
    const q = projection.toScreen(target);
    if (Math.hypot(p.x - q.x, p.y - q.y) <= radiusPx) return target;
  }
  return offset(x, y);
}

/** Seek freely in normalized time [0, 1] (clamped). Ease into a trial,
 * hold it from 45% to 55%, then ease into the right slant. */
export function sample(t) {
  finite(t);
  t = clamp(t, 0, 1);
  const trial = { x: 0.3, y: 0.8 };
  if (t < 0.45) return ease({ x: 0, y: 1 }, trial, t / 0.45);
  if (t <= 0.55) return trial;
  return ease(trial, { x: 0.5, y: SLANT_Y }, (t - 0.55) / (1 - 0.55));
}

function ease(a, b, t) {
  const k = t * t * (3 - 2 * t);
  return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k };
}
