// [initial x, offset from the diameter], indexed by destination column.
// The upper two peel outwards; the lower two take the middle lanes.
const rise = 49 * Math.sqrt(3);
const origins = [
  [92, 0], [141, -rise], [141, rise],
  [239, rise], [239, -rise], [288, 0],
];

// Quintic smoothstep, at rest with zero acceleration at both ends.
// Evaluate from the nearer end to keep even near-endpoint seeks in range.
function ease(time, start, end) {
  if (time <= start) return 0;
  if (time >= end) return 1;
  const u = (time - start) / (end - start);
  const s = Math.min(u, 1 - u);
  const value = s * s * s * (10 + s * (6 * s - 15));
  return u <= 0.5 ? value : 1 - value;
}

function barsAt(time, column) {
  const bars = Array(7).fill(0);
  if (column === 5) return bars;

  // At 65% even the outer strokes (y = ±60) fit between the corners.
  // Overlap strokes in a bottom-up wave; the last ends at 65+4+18+13.
  for (let j = 0; j < bars.length; j++) {
    const start = 65 + column + 3 * j;
    bars[j] = ease(time, start, start + 13);
  }
  return bars;
}

/** A fresh SVG frame in 0 0 380 292. Column indices are stable across seeks. */
export function formation(t) {
  const time = 100 * Math.max(0, Math.min(1, t));
  const spread = ease(time, 0, 50);
  const align = ease(time, 10, 60);
  const coreScale = 1 - ease(time, 0, 30);
  const innerOpacity = 1 - ease(time, 5, 35);
  const dotOpacity = 1 - ease(time, 25, 55);

  // Narrow and split the pairs before bringing them to the diameter.
  // Initially circles, then vertical capsules. By 40% all horizontal
  // gaps exceed 6 units, so squaring the corners is safe at any height.
  const width = 98 - 50 * spread;
  const height = width + (156 - 48) * ease(time, 20, 75);
  const rx = (width / 2) * (1 - ease(time, 40, 75));

  const pieces = origins.map(([x, dy], i) => ({
    x: x + (39 + 61 * i - x) * spread,
    y: 146 + dy * (1 - align),
    width, height, rx, innerOpacity, dotOpacity,
    bars: barsAt(time, i),
  }));

  return {
    pieces,
    // The final row's reflection axis is x = 191.5, not 190.
    core: { x: 190 + 1.5 * spread, y: 146, r: 49 * coreScale, opacity: coreScale },
    ruleOpacity: 1 - ease(time, 0, 20),
  };
}
