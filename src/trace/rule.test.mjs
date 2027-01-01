import assert from 'node:assert/strict';
import test from 'node:test';
import { traceRule } from './rule.mjs';

// Printed centers in screen pixels. Deliberately include off-screen dates,
// partially scrolled quotes, fractional gutters and unequal column insets.
const vertical = (x, y, n) => ({ x1: x, y1: y - n / 2, x2: x, y2: y + n / 2 });
const horizontal = (x, y, n) => ({ x1: x - n / 2, y1: y, x2: x + n / 2, y2: y });
const pages = [
  [vertical(205.5, -340, 32), horizontal(116, 1540, 18), 48],
  [vertical(13.25, 65.5, 12), horizontal(33, 910.25, 24), 9.75], // 320px portrait
  [horizontal(114, -905.75, 20), vertical(39, 301.5, 28), 18],
  [horizontal(64, 45, 32), horizontal(200, 1280, 12), 22],
  [vertical(28, -35, 16), vertical(28, 710, 24), 27.75],
];

const chord = q => Math.hypot(q.x2 - q.x1, q.y2 - q.y1);
const polygon = q => Math.hypot(q.cx - q.x1, q.cy - q.y1) + Math.hypot(q.x2 - q.cx, q.y2 - q.cy);
const middle = q => [(q.x1 + 2 * q.cx + q.x2) / 4, (q.y1 + 2 * q.cy + q.y2) / 4];
const keys = ['x1', 'y1', 'x2', 'y2', 'cx', 'cy'];

function close(actual, expected, tolerance) {
  for (const key of keys) {
    assert.ok(Math.abs(actual[key] - expected[key]) <= tolerance,
      `${key}: ${actual[key]} not within ${tolerance} of ${expected[key]}`);
  }
}

function move(p, dx, dy) {
  return Object.fromEntries(Object.entries(p).map(([key, value]) =>
    [key, value + (key.includes('x') ? dx : dy)]));
}

test('exact directed print at either stop, including overscroll', () => {
  for (const [a, b, lane] of pages) {
    for (const t of [-500, 0, 1, 900]) {
      const p = t <= 0 ? a : b;
      assert.deepEqual(traceRule(a, b, t, lane), {
        ...p, cx: (p.x1 + p.x2) / 2, cy: (p.y1 + p.y2) / 2,
      });
    }
  }
});

test('scrubbing, direct jumps and live scroll translations are history independent', () => {
  for (const [a, b, lane] of pages) {
    Object.freeze(a);
    Object.freeze(b);
    const frames = Array.from({ length: 101 }, (_, i) => traceRule(a, b, i / 100, lane));
    const jumps = [100, 0, 87, 2, 50, 99, 12, 76, 1, 12];
    for (const i of [...jumps, ...frames.keys()].reverse()) {
      assert.deepEqual(traceRule(a, b, i / 100, lane), frames[i]);
      const dx = -17.25;
      const dy = 410.125 - 18.375 * i;
      const translated = traceRule(move(a, dx, dy), move(b, dx, dy), i / 100, lane + dx);
      close(translated, move(frames[i], dx, dy), 1e-8);
    }
  }
});

test('compact visible stroke, rounded turns and sustained lane travel', () => {
  for (const [a, b, lane] of pages) {
    const at = t => traceRule(a, b, t, lane);
    let near = 0;
    let bend = 0;
    let lastY = -Infinity;
    for (let i = 0; i <= 1000; i++) {
      const q = at(i / 1000);
      const [x, y] = middle(q);
      assert.ok(keys.every(k => Number.isFinite(q[k])));
      assert.ok(chord(q) >= Math.min(chord(a), chord(b)) - 1e-8);
      assert.ok(polygon(q) <= 64); // bounds the full quadratic arc, not just the chord
      assert.ok(y >= lastY - 1e-8);
      lastY = y;
      if (Math.abs(x - lane) < 6) near++;
      bend = Math.max(bend, Math.hypot(q.cx - x, q.cy - y));
      if (i >= 250 && i <= 750) {
        assert.equal(q.x1, lane);
        assert.equal(q.cx, lane);
        assert.equal(q.x2, lane);
        assert.ok(q.y2 > q.y1);
      }
    }
    assert.ok(near > 550);
    assert.ok(chord(at(0.5)) > Math.max(chord(a), chord(b)) + 10);
    if (Math.abs(a.x1 - lane) > 10) assert.ok(bend > 0.25);
  }
});

test('stroke tangent tracks the motion of the actual quadratic midpoint', () => {
  for (const [a, b, lane] of pages) {
    const at = t => traceRule(a, b, t, lane);
    for (let i = 1; i < 500; i++) {
      const t = i / 500;
      const q = at(t);
      const [x0, y0] = middle(at(t - 1e-6));
      const [x1, y1] = middle(at(t + 1e-6));
      const dot = (q.x2 - q.x1) * (x1 - x0) + (q.y2 - q.y1) * (y1 - y0);
      assert.ok(dot / (chord(q) * Math.hypot(x1 - x0, y1 - y0)) > 0.99999, `t=${t}`);
    }
  }
});

test('no endpoint, control or direction jumps at joins or on nearly flat pages', () => {
  const flat = [
    [vertical(24, 200, 28), horizontal(24, 200, 16), 15.999],
    [horizontal(185, 100, 12), vertical(12, 100, 32), 11.999],
    [vertical(8.00001, -15, 20), vertical(8.00001, -15, 12), 8],
    [horizontal(18, 201, 20), horizontal(18, 201, 20), 7],
  ];
  for (const [a, b, lane] of [...pages, ...flat]) {
    const at = t => traceRule(a, b, t, lane);
    for (const t of [0, 0.25, 0.5, 0.75, 1]) {
      close(at(t - 1e-8), at(t + 1e-8), 0.001);
    }
    let previous = at(0);
    for (let i = 1; i <= 4096; i++) {
      const q = at(i / 4096);
      close(q, previous, 2);
      assert.ok(chord(q) >= 11.999 && polygon(q) <= 64);
      previous = q;
    }
  }
  // Cross both zero center displacement and zero height, not just t joins.
  for (const [a, b, lane] of flat) {
    for (let i = 0; i <= 100; i++) {
      const t = i / 100;
      const before = traceRule(a, move(b, -1e-7, 1e-7), t, lane);
      const after = traceRule(a, move(b, 1e-7, -1e-7), t, lane);
      close(before, after, 0.0001);
    }
  }
});
