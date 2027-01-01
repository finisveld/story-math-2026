// A turn takes one quarter of the trip. In turn-local time the lane is
// therefore two units long. All velocities below use those same units.
const TURN = 0.25;
const RIDE = (1 - 2 * TURN) / TURN;

function leg({ x1, y1, x2, y2 }, sign) {
  const horizontal = y1 === y2;
  // A rightward print leaving for the left must turn through vertical.
  // Start the downward ramp earlier on this turn.
  const peel = horizontal && sign === 1;
  const rampTime = peel ? 2 / 3 : 1;
  const lift = horizontal ? 0 : 1 / 6;
  return {
    x: (x1 + x2) / 2,
    y: (y1 + y2) / 2,
    length: Math.hypot(x2 - x1, y2 - y1),
    sign, horizontal, peel, rampTime, lift,
    // Integrated vertical velocity at unit lane speed.
    rise: 1 - rampTime / 2 + lift,
  };
}

function straight({ x1, y1, x2, y2 }, { x, y }) {
  return { x1, y1, x2, y2, cx: x, cy: y };
}

function smooth(u) {
  return u ** 3 * (10 - 15 * u + 6 * u * u);
}

// Value, velocity and acceleration of two unit moves. The first releases
// along the print; the second crosses to the lane with both ends eased.
function release(u) {
  const v = 1 - u;
  return [1 - v ** 4 * (1 + 4 * u), 20 * u * v ** 3, 20 * v * v * (1 - 4 * u)];
}

function cross(u) {
  const w = u * (1 - u);
  return [
    u ** 4 * (35 - 84 * u + 70 * u * u - 20 * u ** 3),
    140 * w ** 3,
    420 * w * w * (1 - 2 * u),
  ];
}

// Accelerate down the margin to unit speed, then coast. The distance
// covered at u=1 is 1 - duration/2, even for an early end to the ramp.
function ramp(u, duration) {
  const s = Math.min(1, u / duration);
  return [
    duration * s ** 4 * (2.5 - 3 * s + s * s) + Math.max(0, u - duration),
    smooth(s),
    30 * s * s * (1 - s) ** 2 / duration,
  ];
}

// Evaluate both turns from the printed end (u=0) towards the lane (u=1).
// sign converts back to forward time, not the direction of the last scroll.
function turn(p, lane, u, speed) {
  const { sign, peel } = p;
  const dx = sign * (lane - p.x);
  const span = peel ? 0.4 : 1;
  const delay = peel ? 0.23 : 0;
  const run = 1 - delay;
  const leadY = speed * p.lift;
  let leadX = 0;
  if (p.horizontal) {
    // Limit the initial rightward excursion to 3px. At the destination
    // reserve a horizontal tangent even if the inset shrinks to zero.
    leadX = peel ? Math.min(3, speed * 0.035) : Math.hypot(dx, 1);
  }

  const [a, da, dda] = release(Math.min(1, u / span));
  const [b, db, ddb] = cross(Math.max(0, (u - delay) / run));
  const [g, dg, ddg] = ramp(u, p.rampTime);
  const restX = dx - leadX;
  const x = p.x + sign * (leadX * a + restX * b);
  const y = p.y + sign * (leadY * a + speed * g);
  const vx = leadX * da / span + restX * db / run;
  const vy = leadY * da / span + speed * dg;
  const ax = sign * (leadX * dda / span ** 2 + restX * ddb / run ** 2);
  const ay = sign * (leadY * dda / span ** 2 + speed * ddg);
  const v = Math.hypot(vx, vy);
  const tx = v ? vx / v : Number(p.horizontal);
  const ty = v ? vy / v : Number(!p.horizontal);
  return { x, y, tx, ty, v, normalAcceleration: tx * ay - ty * ax };
}

function route(a, b, t, lane) {
  const height = b.y - a.y;
  const duration = a.rise + RIDE + b.rise;
  // Keep the turns regular even on a flat spread. Absorb any signed
  // remainder on the straight, where a stop can't flip the tangent.
  const inset = Math.max(Math.abs(a.x - lane), Math.abs(b.x - lane));
  const floor = 4 + 22 * inset / (80 + inset);
  const speed = Math.max(floor, height / duration);
  if (t < TURN) return turn(a, lane, t / TURN, speed);
  if (t > 1 - TURN) return turn(b, lane, (1 - t) / TURN, speed);

  const u = (t - TURN) / (1 - 2 * TURN);
  const remainder = height - speed * duration;
  const y = a.y + speed * (a.rise + RIDE * u) + remainder * smooth(u);
  const v = speed + remainder * 30 * (u * (1 - u)) ** 2 / RIDE;
  return { x: lane, y, tx: 0, ty: 1, v, normalAcceleration: 0 };
}

/** Sample one SVG quadratic in screen pixels. No scroll history is needed. */
export function traceRule(from, to, t, lane) {
  const a = leg(from, 1);
  const b = leg(to, -1);
  if (t <= 0) return straight(from, a);
  if (t >= 1) return straight(to, b);

  const { x, y, tx, ty, v, normalAcceleration } = route(a, b, t, lane);
  const distance = Math.hypot(b.y - a.y, a.x - lane, b.x - lane);
  const longest = Math.max(a.length, b.length);
  const peak = longest + Math.max(0, 56 - longest) * distance / (distance + 100);
  const base = a.length + (b.length - a.length) * smooth(t);
  const half = (base + (peak - base) * (4 * t * (1 - t)) ** 2) / 2;

  // Local osculating parabola: sag ~ curvature * half^2 / 2. Soften at
  // low speeds and cap sag at half/4, bounding even the control polygon.
  const curvature = normalAcceleration / (v * v + (4 * half) ** 2);
  const sag = half / 4 * Math.tanh(2 * half * curvature);
  const nx = -ty * sag;
  const ny = tx * sag;
  // Symmetric offsets keep Q(1/2) exactly on the route and Q'(1/2)
  // parallel to its tangent, even in the middle of a tight turn.
  return {
    x1: x + nx - half * tx, y1: y + ny - half * ty,
    x2: x + nx + half * tx, y2: y + ny + half * ty,
    cx: x - nx, cy: y - ny,
  };
}
