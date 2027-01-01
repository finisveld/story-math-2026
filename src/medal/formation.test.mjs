import test from 'node:test';
import assert from 'node:assert/strict';
import { formation } from './formation.mjs';

const eps = 1e-9;
const near = (a, b) => assert.ok(Math.abs(a - b) < eps, `${a} != ${b}`);

test('tangent circles are indexed by destination rather than angle', () => {
  const { pieces, core, ruleOpacity } = formation(0);
  assert.deepEqual(core, { x: 190, y: 146, r: 49, opacity: 1 });
  assert.equal(ruleOpacity, 1);
  assert.equal(pieces.length, 6);
  const angles = [3, 4, 2, 1, 5, 0];
  pieces.forEach(({ x, y, ...shape }, i) => {
    const angle = angles[i] * Math.PI / 3;
    near(x, core.x + 98 * Math.cos(angle));
    near(y, core.y + 98 * Math.sin(angle));
    assert.deepEqual(shape, {
      width: 98, height: 98, rx: 49, innerOpacity: 1, dotOpacity: 1,
      bars: Array(7).fill(0),
    });
  });
});

test('exactly five filled boxes and one empty outline', () => {
  const { pieces, core, ruleOpacity } = formation(1);
  assert.equal(ruleOpacity, 0);
  assert.equal(core.opacity, 0);
  assert.equal(core.r, 0);
  assert.equal(pieces.length, 6);
  pieces.forEach((piece, i) => {
    assert.deepEqual(piece, {
      x: 39 + 61 * i, y: 146, width: 48, height: 156, rx: 0,
      innerOpacity: 0, dotOpacity: 0, bars: Array(7).fill(i < 5 ? 1 : 0),
    });
  });
});

test('clamping, jumps and reverse seeks do not depend on or mutate earlier frames', () => {
  assert.deepEqual(formation(-Number.MAX_VALUE), formation(0));
  assert.deepEqual(formation(Number.MAX_VALUE), formation(1));
  const times = [0, 0.03, 0.278, 0.4, 0.551, 0.72, 0.873, 1];
  const snapshots = times.map(t => JSON.stringify(formation(t)));
  for (const i of [1, 6, 2, 7, 0, 7, 6, 5, 4, 3, 2, 1, 0]) {
    assert.equal(JSON.stringify(formation(times[i])), snapshots[i]);
  }
  const held = formation(times[6]);
  formation(0);
  assert.equal(JSON.stringify(held), snapshots[6]);
});

test('pairs split, row aligns while still rounded, then bars sweep upwards', () => {
  const split = formation(0.25);
  const [, top, bottom] = split.pieces;
  assert.ok(top.x < 141 && bottom.x > 141);
  assert.ok(top.y < 90 && bottom.y > 202);
  assert.ok(top.width > 48 && top.width < 98);
  assert.ok(split.core.opacity < 1 && split.core.opacity > 0);
  assert.ok(top.innerOpacity < top.dotOpacity);

  formation(0.6).pieces.forEach((p, i) => {
    assert.equal(p.x, 39 + 61 * i);
    assert.equal(p.y, 146);
    assert.ok(p.height > 120 && p.height < 156 && p.rx > 0);
    assert.equal(p.dotOpacity, 0);
    assert.deepEqual(p.bars, Array(7).fill(0));
  });

  const wave = formation(0.8).pieces;
  assert.equal(wave[0].rx, 0);
  assert.equal(wave[0].bars[0], 1);
  assert.ok(wave[0].bars[3] > wave[4].bars[3] && wave[4].bars[3] > 0);
  assert.equal(wave[0].bars[6], 0);
});

// A rounded rectangle is a smaller rectangle expanded by a disc. Measure
// signed separation of the smaller rectangles, then subtract both radii.
function clearance(a, b) {
  const r = a.rx + b.rx;
  const dx = Math.abs(a.x - b.x) - (a.width + b.width) / 2 + r;
  const dy = Math.abs(a.y - b.y) - (a.height + b.height) / 2 + r;
  return (dx > 0 && dy > 0 ? Math.hypot(dx, dy) : Math.max(dx, dy)) - r;
}

test('outlines stay separate, reflected, ordered and inside a 12-unit inset', () => {
  for (let n = 0; n <= 4000; n++) {
    const t = n / 4000;
    const { pieces, core } = formation(t);
    assert.equal(pieces.length, 6);
    const disc = { ...core, width: 2 * core.r, height: 2 * core.r, rx: core.r };
    const shapes = [...pieces, disc];
    shapes.forEach((a, i) => {
      assert.ok(a.rx >= 0 && a.rx <= Math.min(a.width, a.height) / 2);
      assert.ok(a.x - a.width / 2 >= 12 - eps && a.x + a.width / 2 <= 368 + eps);
      assert.ok(a.y - a.height / 2 >= 12 - eps && a.y + a.height / 2 <= 280 + eps);
      for (let j = 0; j < i; j++) {
        const gap = clearance(a, shapes[j]);
        assert.ok(t === 0 ? gap >= -eps : gap > 0, `gap ${i}/${j} = ${gap} at ${t}`);
      }
    });
    pieces.forEach((p, i) => {
      assert.ok(p.width >= 48 && p.width <= 98 && p.height >= 64 && p.height <= 156);
      if (i > 0) assert.ok(p.x >= pieces[i - 1].x);
      near(p.x + pieces[5 - i].x, 2 * core.x);
      near(p.y, pieces[5 - i].y);
    });
    near(pieces[1].y + pieces[2].y, 292);
  }
});

test('fades and strokes are bounded and monotone; no premature or stray ink', () => {
  let prev = formation(0);
  for (let n = 0; n <= 2000; n++) {
    const frame = formation(n / 2000);
    const fading = (a, b) => assert.ok(0 <= a && a <= b && b <= 1);
    fading(frame.ruleOpacity, prev.ruleOpacity);
    fading(frame.core.opacity, prev.core.opacity);
    frame.pieces.forEach((p, i) => {
      const old = prev.pieces[i];
      fading(p.innerOpacity, old.innerOpacity);
      fading(p.dotOpacity, old.dotOpacity);
      assert.equal(p.bars.length, 7);
      p.bars.forEach((bar, j) => {
        assert.ok(old.bars[j] <= bar && bar <= 1);
        if (j > 0) assert.ok(bar <= p.bars[j - 1]);
        if (i === 5) assert.equal(bar, 0);
        if (bar > 0) {
          assert.ok(p.height / 2 - p.rx >= Math.abs(60 - 20 * j));
          assert.equal(p.innerOpacity + p.dotOpacity + frame.core.opacity + frame.ruleOpacity, 0);
        }
      });
    });
    prev = frame;
  }
});

test('bounded speed and acceleration across phase boundaries and clamped ends', () => {
  function tracks(t) {
    const { pieces, core, ruleOpacity } = formation(t);
    const geometry = [core.x, core.y, core.r];
    const ink = [core.opacity, ruleOpacity];
    for (const p of pieces) {
      geometry.push(p.x, p.y, p.width, p.height, p.rx);
      ink.push(p.innerOpacity, p.dotOpacity, ...p.bars);
    }
    return { geometry, ink };
  }
  const dt = 0.001;
  function check(a, b, c, speed, acceleration) {
    for (let i = 0; i < b.length; i++) {
      assert.ok(Math.abs(c[i] - b[i]) <= speed * dt);
      assert.ok(Math.abs(c[i] - 2 * b[i] + a[i]) <= acceleration * dt * dt);
    }
  }
  let a = tracks(-dt);
  let b = tracks(0);
  for (let i = 1; i <= 1001; i++) {
    const c = tracks(i * dt);
    check(a.geometry, b.geometry, c.geometry, 400, 4000);
    check(a.ink, b.ink, c.ink, 15, 360);
    a = b;
    b = c;
  }
});
