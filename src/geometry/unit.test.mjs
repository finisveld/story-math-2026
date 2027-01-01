import test from 'node:test';
import assert from 'node:assert/strict';
import { layout, project, drag, sample } from './unit.mjs';

const h = Math.sqrt(3) / 2;

function close(actual, expected) {
  for (const axis of ['x', 'y']) {
    assert.ok(Math.abs(actual[axis] - expected[axis]) < 1e-10,
      `${axis}: got ${actual[axis]}, expected ${expected[axis]}`);
  }
}

function edges(x, y) {
  return layout(x, y).edges.map(([i, j]) => 'ABCD'[i] + 'ABCD'[j]).join(' ');
}

test('A and B stay fixed; clamping D moves C with it', () => {
  assert.deepEqual(layout().points, [
    { x: 0, y: 0 }, { x: 1, y: 0 }, { x: 1, y: 1 }, { x: 0, y: 1 },
  ]);
  assert.deepEqual(layout(-4, 9).points, [
    { x: 0, y: 0 }, { x: 1, y: 0 }, { x: 0.25, y: 1.35 }, { x: -0.75, y: 1.35 },
  ]);
  assert.deepEqual(layout(2, -1).points.slice(2), [{ x: 1.75, y: 0.55 }, { x: 0.75, y: 0.55 }]);
});

test('identify each unit pair, including a diagonal without unit sides', () => {
  assert.equal(edges(0, 1), 'AB AD BC CD');
  assert.equal(edges(0.5, h), 'AB AD BC BD CD');
  assert.equal(edges(-0.5, h), 'AB AC AD BC CD');
  assert.equal(edges(0.6, 0.8), 'AB AD BC CD');
  assert.equal(edges(0.4, 0.8), 'AB BD CD');
  assert.equal(edges(-0.4, 0.8), 'AB AC CD');
  for (const sign of [-1, 1]) {
    assert.equal(edges(0, 1 + sign * 0.9e-9), 'AB AD BC CD');
    assert.equal(edges(0, 1 + sign * 1.1e-9), 'AB CD');
  }
});

for (const [width, height] of [[320, 480], [1440, 280]]) {
  const size = `${width}x${height}`;
  const pad = 16;
  const scale = Math.min((width - 2 * pad) / 2.5, (height - 2 * pad) / 1.35);
  const view = project(width, height, pad);

  test(`${size}: fixed centered scale, y up, padded bounds and inverse`, () => {
    for (const x of [-0.75, 0, 0.75]) {
      for (const y of [0.55, 1.35]) {
        for (const p of layout(x, y).points) {
          const s = view.toScreen(p);
          assert.ok(s.x >= pad - 1e-10 && s.x <= width - pad + 1e-10);
          assert.ok(s.y >= pad - 1e-10 && s.y <= height - pad + 1e-10);
          close(s, { x: width / 2 + (p.x - 0.5) * scale, y: height / 2 + (0.675 - p.y) * scale });
          close(view.toWorld(s), p);
        }
      }
    }
  });

  for (const handle of [2, 3]) {
    // Grab a few CSS pixels off the center of C or D.
    function pointer({ x, y }) {
      const s = view.toScreen(layout(x, y).points[handle]);
      return { x: s.x + 2.25, y: s.y - 1.5 };
    }

    test(`${size}: small drag from ${'ABCD'[handle]} preserves grab offset`, () => {
      const origin = { x: -0.2, y: 1.1 };
      const start = pointer(origin);
      assert.deepEqual(drag(origin, start, start, view, 8), origin);
      const current = { x: start.x + 3, y: start.y - 2 };
      close(drag(origin, start, current, view, 8), { x: origin.x + 3 / scale, y: origin.y + 2 / scale });
    });

    test(`${size}: snap either way from ${'ABCD'[handle]}, preserve a near miss`, () => {
      const origin = { x: 0, y: 1 };
      const start = pointer(origin);
      for (const x of [-0.5, 0.5]) {
        const target = { x, y: h };
        const end = pointer(target);
        const release = (dx, radius) => drag(origin, start, { x: end.x + dx, y: end.y + 8 }, view, radius);
        assert.deepEqual(release(5.99, 10), target);
        close(release(6.01, 10), { x: x + 6.01 / scale, y: h - 8 / scale });
        close(release(5.99, 0), { x: x + 5.99 / scale, y: h - 8 / scale });
      }
    });
  }
}

test('zero motion keeps the clamped origin even inside the snap radius', () => {
  const view = project(320, 480, 16);
  const start = { x: 22, y: 52 };
  const origin = { x: 0.47, y: 0.87 };
  assert.deepEqual(drag(origin, start, { ...start }, view, 10), origin);
  assert.deepEqual(drag({ x: -2, y: 0 }, start, start, view, 500), { x: -0.75, y: 0.55 });
});

test('a release on the radius snaps, just beyond it remains free', () => {
  const view = project(320, 480); // 128 CSS pixels per world unit
  const origin = { x: 0, y: 1 };
  const start = view.toScreen(origin);
  const target = { x: 0.5, y: h };
  const end = view.toScreen(target);
  const current = { x: end.x + 8, y: end.y };
  assert.deepEqual(drag(origin, start, current, view, 8), target);
  close(drag(origin, start, current, view, 7.999), { x: 0.5625, y: h });
});

test('a distant release clamps but does not snap from the clamped position', () => {
  const view = project(250, 200);
  const origin = { x: 0, y: 1 };
  const start = view.toScreen(origin);
  const end = view.toScreen({ x: 3, y: -1 });
  assert.deepEqual(drag(origin, start, end, view, 50), { x: 0.75, y: 0.55 });
});

test('seek forward, back and across the held trial without history', () => {
  const square = { x: 0, y: 1 };
  const trial = { x: 0.3, y: 0.8 };
  const right = { x: 0.5, y: h };
  assert.deepEqual(sample(1), right);
  close(sample(0.225), { x: 0.15, y: 0.9 });
  assert.deepEqual(sample(0.55), trial);
  assert.deepEqual(sample(0), square);
  close(sample(0.775), { x: 0.4, y: (0.8 + h) / 2 });
  const mid = sample(0.5);
  assert.equal(edges(mid.x, mid.y), 'AB CD');
  mid.x = 99;
  assert.deepEqual(sample(0.45), trial);
  assert.deepEqual(sample(2), right);
  assert.deepEqual(sample(-1), square);
});

test('bad numbers and unusable projections fail explicitly', () => {
  const view = project(320, 480);
  const p = { x: 0, y: 1 };
  for (const n of [NaN, Infinity, -Infinity, '1']) {
    assert.throws(() => layout(n, 1), TypeError);
    assert.throws(() => sample(n), TypeError);
    assert.throws(() => project(320, n), TypeError);
    assert.throws(() => view.toScreen({ x: n, y: 1 }), TypeError);
    assert.throws(() => drag(p, p, { x: 0, y: n }, view), TypeError);
    assert.throws(() => drag(p, p, p, view, n), TypeError);
  }
  assert.throws(() => view.toScreen({ x: Number.MAX_VALUE, y: 1 }), TypeError);
  assert.throws(() => project(0, 480), RangeError);
  assert.throws(() => project(320, 480, 160), RangeError);
  assert.throws(() => project(320, 480, -1), RangeError);
  assert.throws(() => drag(p, p, p, view, -1), RangeError);
});
