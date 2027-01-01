import test from 'node:test';
import assert from 'node:assert/strict';
import { formation } from './formation.mjs';
import { framing } from './framing.mjs';

// Some endpoint viewBoxes extend beyond the viewport, but their art fits.
const layouts = [
  {
    name: 'desktop right column',
    viewport: { width: 1100, height: 638 },
    from: { x: 1100 - 337 * 0.44, y: 240, scale: 0.44 },
    to: { x: 882, y: 200, scale: 0.52 },
  },
  {
    name: 'narrow portrait bottom diagram',
    viewport: { width: 320, height: 720 },
    from: { x: 46, y: 552, scale: 0.6 },
    to: { x: 46, y: 720 - 224 * 0.6, scale: 0.6 },
  },
  {
    name: 'short landscape',
    viewport: { width: 844, height: 250 },
    from: { x: -21.5, y: 52, scale: 0.5 },
    to: { x: 550, y: -51, scale: 0.75 },
  },
];

const eps = 1e-8;
const near = (a, b) => assert.ok(Math.abs(a - b) < eps, `${a} != ${b}`);

// Track both edges of each axis and the zoom in CSS pixels.
function bounds({ x, y, scale }) {
  return [x, x + 380 * scale, y, y + 292 * scale, 380 * scale];
}

for (const { name, viewport, from, to } of layouts) {
  const { width, height } = viewport;
  const at = t => framing(from, to, viewport, t);

  test(`${name}: centered close-up from alignment through the first strokes`, () => {
    const close = at(0.5);
    near(close.x + 190 * close.scale, width / 2);
    near(close.y + 146 * close.scale, height / 2);
    near(380 * close.scale, Math.min(0.8 * width, height * 380 / 292));
    assert.ok(close.x >= -eps && close.y >= -eps);
    assert.ok(close.scale > Math.max(from.scale, to.scale));
    for (const t of [0.4, 0.43, 0.55, 0.6, 0.65, 0.66]) assert.deepEqual(at(t), close);
    assert.ok(at(0.76).scale < close.scale && at(0.76).scale > to.scale);
  });

  test(`${name}: actual outlines stay visible, no jumping or overshooting`, () => {
    const steps = 2000;
    let prev = bounds(from);
    for (let n = 0; n <= steps; n++) {
      const t = n / steps;
      const frame = at(t);
      const goal = bounds(t <= 0.66 ? at(0.5) : to);
      const next = bounds(frame);
      next.forEach((v, i) => {
        assert.ok(v >= Math.min(prev[i], goal[i]) - eps && v <= Math.max(prev[i], goal[i]) + eps,
          `overshoot on channel ${i} at ${t}`);
        assert.ok(Math.abs(v - prev[i]) <= 6 * Math.max(width, height) / steps);
      });
      prev = next;

      const { pieces, core } = formation(t);
      const disc = { ...core, width: 2 * core.r, height: 2 * core.r };
      for (const p of [...pieces, disc]) {
        const { x, y, scale } = frame;
        assert.ok(x + (p.x - p.width / 2) * scale >= -eps, `left at ${t}`);
        assert.ok(x + (p.x + p.width / 2) * scale <= width + eps, `right at ${t}`);
        assert.ok(y + (p.y - p.height / 2) * scale >= -eps, `top at ${t}`);
        assert.ok(y + (p.y + p.height / 2) * scale <= height + eps, `bottom at ${t}`);
      }
    }
  });
}

test('desktop at 43%: the six outlines themselves span the center, not a column', () => {
  const { from, to, viewport } = layouts[0];
  const { x, scale } = framing(from, to, viewport, 0.43);
  const { pieces } = formation(0.43);
  const left = x + scale * (pieces[0].x - pieces[0].width / 2);
  const right = x + scale * (pieces[5].x + pieces[5].width / 2);
  assert.ok(right - left > 750);
  // The row's own axis moves up to 1.5 viewBox units right of center.
  assert.ok(Math.abs((left + right) / 2 - viewport.width / 2) <= 1.5 * scale + eps);
});

test('rest at both endpoints and both sides of the close-up hold', () => {
  const dt = 0.0001;
  for (const { from, to, viewport } of layouts) {
    const at = t => bounds(framing(from, to, viewport, t));
    for (const t of [0, 0.4, 0.66, 1]) {
      const center = at(t);
      for (const sample of [at(t - dt), at(t + dt)]) {
        sample.forEach((v, i) => assert.ok(Math.abs(v - center[i]) / dt < 0.01));
      }
    }
  }
});

test('exact clamped layouts and repeatable direct jumps in either direction', () => {
  for (const { from, to, viewport } of layouts) {
    const at = t => framing(from, to, viewport, t);
    assert.deepEqual(at(-10), from);
    assert.deepEqual(at(0), from);
    assert.deepEqual(at(1), to);
    assert.deepEqual(at(10), to);
    const times = [0, 0.035, 0.28, 0.43, 0.66, 0.73, 0.94, 1];
    const saved = times.map(t => ({ ...at(t) }));
    for (const i of [2, 6, 1, 7, 0, 7, 6, 5, 4, 3, 2, 1, 0]) {
      assert.deepEqual(at(times[i]), saved[i]);
    }
  }
});
