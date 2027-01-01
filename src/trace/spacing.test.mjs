import assert from 'node:assert/strict';
import test from 'node:test';
import { closeGap } from './spacing.mjs';
import { traceRule } from './rule.mjs';

const zero = { outgoing: 0, incoming: 0 };
function near(actual, expected, tolerance = 1e-9) {
  assert.ok(Math.abs(actual - expected) <= tolerance, `${actual} vs ${expected}`);
}

test('no transforms for dense content, stops or overscroll', () => {
  for (const t of [-20, 0, 0.1, 0.5, 0.9, 1, 100]) {
    for (const gap of [0, 38, 0.18 * 844]) {
      assert.deepEqual(closeGap(gap, 844, t), zero);
    }
  }
  for (const t of [-1, 0, 1, 2]) {
    assert.deepEqual(closeGap(560, 844, t), zero);
    assert.deepEqual(closeGap(Number.MAX_VALUE, 1, t), zero);
  }
});

// At half a viewport of scroll the untransformed gap straddles screen center.
// Measure the two printed strokes *after* each article's own translation.
for (const { width, travel, gap, remaining, lane } of [
  { width: 390, travel: 844, gap: 560, remaining: 151.92, lane: 12 },
  { width: 1920, travel: 1200, gap: 1100, remaining: 380, lane: 260 },
]) {
  test(`${width} x ${travel}: compressed content and live rule geometry`, () => {
    const naturalBottom = travel - gap / 2;
    let previousBottom = Infinity;
    let previousTop = Infinity;
    for (let i = 0; i <= 1024; i++) {
      const t = i / 1024;
      const { outgoing, incoming } = closeGap(gap, travel, t);
      const bottom = naturalBottom - travel * t + outgoing;
      const top = naturalBottom + gap - travel * t + incoming;
      assert.ok(bottom < previousBottom && top < previousTop);
      assert.ok(top - bottom >= remaining - 1e-9);
      previousBottom = bottom;
      previousTop = top;

      const quoteX = lane + width * 0.02;
      const dateX = lane + width * 0.08;
      const quote = { x1: quoteX, y1: bottom - 28, x2: quoteX, y2: bottom };
      const date = { x1: dateX, y1: top, x2: dateX + 20, y2: top };
      const q = traceRule(quote, date, t, lane);
      assert.ok(Object.values(q).every(Number.isFinite));
      const lengthBound = Math.hypot(q.cx - q.x1, q.cy - q.y1) + Math.hypot(q.x2 - q.cx, q.y2 - q.cy);
      assert.ok(lengthBound <= 64);
      if (t === 0) assert.deepEqual(q, { ...quote, cx: quoteX, cy: bottom - 14 });
      if (t === 1) assert.deepEqual(q, { ...date, cx: dateX + 10, cy: top });
      if (t === 0.5) {
        near(top - bottom, remaining);
        near(bottom, (travel - remaining) / 2);
        near(top, (travel + remaining) / 2);
        assert.equal(q.cx, lane);
        assert.ok(bottom < q.y1 && q.y2 < top);
      }
    }
  });
}

test('white space and screen speed bounds across scales and extreme gap ratios', () => {
  const steps = 4096;
  for (const [gap, travel] of [
    [560, 844], [1100, 1200], [180.000001, 1000], [780, 1000],
    [1e12, 0.001], [1e-8, 1e8], [1e-280, 2e-280],
    [Number.MAX_VALUE, 1e-280], [Number.MAX_VALUE, Number.MAX_VALUE],
  ]) {
    let lastOut = 0;
    let lastIn = 0;
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      const { outgoing, incoming } = closeGap(gap, travel, t);
      assert.ok(Number.isFinite(outgoing) && Number.isFinite(incoming));
      assert.ok(outgoing >= 0 && incoming === -outgoing);
      const floor = Math.min(gap, 0.18 * travel);
      assert.ok(gap + incoming - outgoing >= floor);

      // Compare screen positions in travel units; adding a huge article
      // origin first could hide even a full frame of backwards movement.
      const out = outgoing / travel - t;
      const inside = incoming / travel - t;
      for (const speed of [(lastOut - out) * steps, (lastIn - inside) * steps]) {
        assert.ok(speed >= 0.2 - 1e-10 && speed <= 1.8 + 1e-10, `speed ${speed}`);
      }
      lastOut = out;
      lastIn = inside;
    }
  }
});

test('direct jumps and reverse sampling agree; velocity is continuous at joins', () => {
  const at = t => closeGap(560, 844, t);
  const frames = Array.from({ length: 129 }, (_, i) => at(i / 128));
  for (const i of [128, 0, 127, 32, 72, 6, 104, 64, 1, 6]) {
    assert.deepEqual(at(i / 128), frames[i]);
    assert.deepEqual(at(1 - i / 128), frames[i]);
  }
  const h = 1e-5;
  for (const t of [0, 1 / 8, 3 / 8, 0.5, 5 / 8, 7 / 8, 1]) {
    const left = (at(t).outgoing - at(t - h).outgoing) / h;
    const right = (at(t + h).outgoing - at(t).outgoing) / h;
    near(left, right, 1e-4);
    if (t === 0 || t === 0.5 || t === 1) near(right, 0, 1e-4);
  }
});
