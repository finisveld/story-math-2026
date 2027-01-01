// Integral of smoothstep on [0, 1]: accelerate from rest to unit speed.
function ramp(u) {
  return u ** 3 * (1 - u / 2);
}

function envelope(t) {
  // Each half is a ramp, two units of cruising, and a mirrored ramp.
  // Total area is 1/2 + 2 + 1/2 = 3. Mirror in time to reopen the gap.
  const u = 8 * Math.min(t, 1 - t);
  if (u < 1) return ramp(u) / 3;
  if (u > 3) return 1 - ramp(4 - u) / 3;
  return (u - 0.5) / 3;
}

/** Extra CSS translateY offsets, in pixels, on top of natural scroll. */
export function closeGap(gap, travel, t) {
  // Leave rounding room for subtracting both offsets from the measured gap.
  const excess = gap - 0.18 * travel - 2 * Number.EPSILON * gap;
  if (excess <= 0 || t <= 0 || t >= 1) return { outgoing: 0, incoming: 0 };

  // |envelope'| <= 8/3. A 0.30 * travel peak therefore changes each
  // article's speed by at most 80% of the underlying upward scroll.
  const peak = Math.min(excess / 2, 0.30 * travel);
  const offset = peak * envelope(t);
  return { outgoing: offset, incoming: -offset };
}
