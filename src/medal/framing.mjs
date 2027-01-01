const WIDTH = 380;
const HEIGHT = 292;
const ARRIVE = 0.40;
const DEPART = 0.66;

// Quintic ease with zero velocity and acceleration at both joins. Work from
// the nearer end to avoid rounding past the destination on very close seeks.
function travel(a, b, u) {
  const start = u <= 0.5 ? a : b;
  const end = u <= 0.5 ? b : a;
  const s = Math.min(u, 1 - u);
  const weight = s * s * s * (10 + s * (6 * s - 15));

  // One weight for translation and scale: every fixed viewBox point moves
  // along a straight segment, including the center and all four corners.
  return {
    x: start.x + (end.x - start.x) * weight,
    y: start.y + (end.y - start.y) * weight,
    scale: start.scale + (end.scale - start.scale) * weight,
  };
}

/** ViewBox origin and uniform scale in viewport CSS pixels at scroll progress t. */
export function framing(from, to, viewport, t) {
  // Endpoint whitespace may extend offscreen. Never refit the host's layouts.
  if (t <= 0 || t >= 1) {
    const { x, y, scale } = t <= 0 ? from : to;
    return { x, y, scale };
  }

  const { width, height } = viewport;
  const scale = Math.min(0.8 * width / WIDTH, height / HEIGHT);
  const close = {
    x: (width - WIDTH * scale) / 2,
    y: (height - HEIGHT * scale) / 2,
    scale,
  };

  // Arrive ahead of formation's horizontal spread (ends at .50). On return
  // the moving outlines are already inside the final row's bounds.
  if (t < ARRIVE) return travel(from, close, t / ARRIVE);
  if (t > DEPART) return travel(close, to, (t - DEPART) / (1 - DEPART));
  return close;
}
