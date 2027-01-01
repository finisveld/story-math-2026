import test from 'node:test';
import assert from 'node:assert/strict';
import { desk } from './desk.mjs';

const screens = [[375, 780], [1200, 600]];
const eps = 1e-6;
function near(actual, expected) {
  assert.ok(Math.abs(actual - expected) < eps, `${actual} != ${expected}`);
}

test('one legible close-up; same focal sheet through tens and hundreds', () => {
  for (const [width, height] of screens) {
    const { frame } = desk(width, height, 10000);
    const start = frame(0);
    assert.equal(start.length, 1);
    const first = start[0];
    near(first.x + first.width / 2, width / 2);
    near(first.y + first.height / 2, height / 2);
    const coverage = Math.max(first.width / width, first.height / height);
    assert.ok(coverage > 0.75 && coverage < 0.92);
    const tens = frame(0.25).length;
    const hundreds = frame(0.6).length;
    assert.ok(tens >= 10 && tens < 100);
    assert.ok(hundreds >= 100 && hundreds < 1000);

    const end = frame(1)[first.index];
    let previous = start;
    for (let step = 1; step <= 24; step++) {
      const pages = frame(step / 24);
      const focus = pages.find(p => p.index === first.index);
      assert.ok(focus && pages.length >= previous.length);
      assert.ok(focus.width < previous[0].width);
      near(focus.height / focus.width, Math.SQRT2);
      assert.ok(Math.abs(focus.x + focus.width / 2 - width / 2) < 0.6 * end.width);
      assert.ok(Math.abs(focus.y + focus.height / 2 - height / 2) < 0.6 * end.height);
      previous = pages;
    }
  }
});

test('an even grid starts on actual paper, not the intersection of four gutters', () => {
  const { frame } = desk(600, 820, 16);
  const start = frame(0);
  assert.equal(start.length, 1);
  assert.equal(start[0].index, 5);
  near(start[0].x + start[0].width / 2, 300);
  near(start[0].y + start[0].height / 2, 410);
  const all = frame(1);
  near(all[5].x + all[5].width + all[6].x, 600);
  near(all[5].y + all[5].height + all[9].y, 820);
});

test('neighbors enter continuously at the edges; only intersecting pages of one rigid row/column order appear', () => {
  for (const [width, height] of screens) {
    const { frame } = desk(width, height, 997);
    const all = frame(1);
    const columns = all.findIndex(p => p.y > all[0].y);
    const id = frame(0)[0].index;
    for (const [index, axis, edge] of [[id + 1, 'x', width], [id + columns, 'y', height]]) {
      const neighbor = t => frame(t).find(p => p.index === index);
      let lo = 0, hi = 1;
      for (let i = 0; i < 40; i++) {
        const mid = (lo + hi) / 2;
        if (neighbor(mid)) hi = mid;
        else lo = mid;
      }
      assert.ok(neighbor(hi)[axis] < edge);
      near(neighbor(hi)[axis], edge);
    }

    // Reconstruct the entire unclipped lattice from three visible pages.
    let gapX = Infinity, gapY = Infinity;
    for (const t of [0.1, 0.25, 0.5, 0.85, 1]) {
      const pages = frame(t);
      const byId = new Map(pages.map(p => [p.index, p]));
      const f = byId.get(id);
      const dx = byId.get(id + 1).x - f.x;
      const dy = byId.get(id + columns).y - f.y;
      assert.ok(dx > f.width && dy > f.height);
      assert.ok(dx / f.width <= gapX + eps && dy / f.height <= gapY + eps);
      gapX = dx / f.width;
      gapY = dy / f.height;
      let visible = 0;
      for (let i = 0; i < all.length; i++) {
        const x = f.x + (i % columns - id % columns) * dx;
        const y = f.y + (Math.floor(i / columns) - Math.floor(id / columns)) * dy;
        if (x >= width || y >= height || x + f.width <= 0 || y + f.height <= 0) continue;
        const p = pages[visible++];
        assert.equal(p.index, i);
        near(p.x, x);
        near(p.y, y);
        near(p.width, f.width);
        near(p.height, f.height);
      }
      assert.equal(pages.length, visible);
    }
  }
});

test('overview fits, is centered and readable, including short viewports and partial rows', () => {
  for (const [width, height, count] of [
    [375, 780, 1], [1200, 600, 2], [600, 820, 15], [1400, 32, 31],
    [37, 1000, 41], [801.5, 42.25, 503], [375, 780, 10000], [1200, 600, 10000],
  ]) {
    const { frame } = desk(width, height, count);
    assert.equal(frame(0).length, 1);
    const all = frame(1);
    assert.equal(all.length, count);
    assert.deepEqual(frame(0.13, true), all);
    let right = 0, bottom = 0, ideal = 0;
    for (const [i, p] of all.entries()) {
      assert.equal(p.index, i);
      assert.ok(p.x >= 0 && p.y >= 0 && p.width > 0 && p.height > 0);
      right = Math.max(right, p.x + p.width);
      bottom = Math.max(bottom, p.y + p.height);
      // Upper bound: best possible width with no gaps or margins at all.
      const cols = i + 1;
      ideal = Math.max(ideal, Math.min(width / cols, height / Math.ceil(count / cols) / Math.SQRT2));
    }
    assert.ok(right <= width && bottom <= height);
    near(all[0].x + right, width);
    near(all[0].y + bottom, height);
    assert.ok(all[0].width > 0.8 * ideal);
  }
});

test('scrubbing is reversible, bounded, and independent of previous calls and returned objects', () => {
  const { frame } = desk(960, 420, 731);
  const stops = [0, 0.18, 0.41, 0.87, 1];
  const forward = stops.map(t => frame(t));
  frame(0.41)[0].x = -9999;
  frame(0, true);
  for (let i = stops.length - 1; i >= 0; i--) assert.deepEqual(frame(stops[i]), forward[i]);
  assert.deepEqual(frame(-1), forward[0]);
  assert.deepEqual(frame(2), forward.at(-1));
});

function recorder(paint) {
  const stack = [], calls = [];
  const context = {
    fillStyle: 'red', shadowColor: 'blue', filter: 'blur(2px)',
    globalCompositeOperation: 'copy', globalAlpha: 0.2,
    save() { stack.push({ ...this }); },
    restore() { Object.assign(this, stack.pop()); },
    clearRect(...args) { calls.push(['clear', ...args]); },
    fillRect(...args) {
      assert.equal(this.globalAlpha, 1);
      assert.equal(this.globalCompositeOperation, 'source-over');
      assert.equal(this.shadowColor, 'transparent');
      assert.equal(this.filter, 'none');
      calls.push([this.fillStyle, ...args]);
    },
  };
  function render(...args) {
    const before = { ...context };
    try {
      const count = paint(context, ...args);
      return { count, calls: calls.splice(0) };
    } finally {
      assert.deepEqual(context, before);
      assert.equal(stack.length, 0);
    }
  }
  return { context, render };
}

test('paint clips paper and ink, clears only the desk, and preserves the host state even on failure', () => {
  const width = 375, height = 780;
  const { frame, paint } = desk(width, height, 137);
  const { context, render } = recorder(paint);
  const pages = frame(0.25);
  assert.ok(pages.some(p => p.x < 0 || p.y < 0));
  const { count, calls: shot } = render(0.25);
  assert.equal(count, pages.length);
  assert.deepEqual(render(0, true), render(1));
  assert.deepEqual(render(0.25).calls, shot);
  assert.deepEqual(shot.shift(), ['clear', 0, 0, width, height]);
  const paper = shot.filter(([color]) => color === '#dcebff');
  const ink = shot.filter(([color]) => color === '#153261');
  assert.equal(paper.length, pages.length);
  assert.ok(ink.length > 0);
  assert.equal(paper.length + ink.length, shot.length);
  for (const [i, p] of pages.entries()) {
    const [, x, y, w, h] = paper[i];
    near(x, Math.max(0, p.x));
    near(y, Math.max(0, p.y));
    near(x + w, Math.min(width, p.x + p.width));
    near(y + h, Math.min(height, p.y + p.height));
  }
  for (const [, x, y, w, h] of ink) {
    assert.ok(w > 0 && h > 0);
    assert.ok(paper.some(([, a, b, c, d]) =>
      x >= a && y >= b && x + w <= a + c + eps && y + h <= b + d + eps));
  }
  context.fillRect = () => { throw new Error('draw failed'); };
  assert.throws(() => render(0), /draw failed/);
  assert.throws(() => render(0, false, 1), /draw failed/);
});

// One clear, then one clipped fill per visible page in source order, then ink.
// Changing only the expected fills checks every slot, ink stroke and count.
function checkCluster(camera, progress, ids, reduced = false) {
  const { render } = recorder(camera.paint);
  const pages = camera.frame(progress, reduced);
  const expected = render(progress, reduced);
  assert.equal(expected.count, pages.length);
  for (const id of ids) {
    const offset = pages.findIndex(p => p.index === id);
    assert.ok(offset >= 0, `missing sheet ${id}`);
    const paper = expected.calls[1 + offset];
    assert.equal(paper[0], '#dcebff');
    paper[0] = '#ff5a69';
  }
  assert.deepEqual(render(progress, reduced, 1), expected);
  assert.deepEqual(camera.frame(progress, reduced), pages);
}

test('the cluster follows the fitted focal cell on resize, not fixed source IDs', () => {
  const tall = desk(470, 500, 722);
  assert.equal(tall.frame(0)[0].index, 356);
  checkCluster(tall, 1, [355, 356, 357]);
  const wide = desk(330, 241, 722);
  assert.equal(wide.frame(0)[0].index, 351);
  checkCluster(wide, 1, [350, 351, 352]);
  checkCluster(tall, 0, [355, 356, 357], true);
});

test('partial views never substitute an in-view sheet for a hidden mark', () => {
  const camera = desk(375, 780, 137);
  checkCluster(camera, 0, [64]);
  // The rows above and below enter before the two selected side neighbors.
  assert.ok(camera.frame(0.02).length > 1);
  checkCluster(camera, 0.02, [64]);
  assert.ok(camera.frame(0.04).some(p => p.index === 63 && p.x < 0));
  checkCluster(camera, 0.04, [63, 64, 65]);
  checkCluster(camera, 1, [63, 64, 65]);
  checkCluster(camera, 0.02, [64]);
});

test('small and narrow grids select only real nearest cells without row wrapping', () => {
  checkCluster(desk(600, 820, 1), 1, [0]);
  checkCluster(desk(600, 820, 2), 1, [0, 1]);
  checkCluster(desk(600, 820, 3), 1, [0, 1, 2]);
  checkCluster(desk(400, 900, 5), 1, [0, 2, 3]);
  checkCluster(desk(90, 1600, 7), 1, [2, 3, 4]);
});

test('reveal clamps, blends, reverses and stays independent of reduced motion', () => {
  const { render } = recorder(desk(600, 820, 16).paint);
  const plain = render(1);
  assert.deepEqual(render(1, false, -1), plain);
  assert.deepEqual(render(1, false, 0), plain);
  const half = render(1, false, 0.5);
  assert.equal(half.calls.filter(([color]) => color === '#eea3b4').length, 3);
  const full = render(1, false, 1);
  assert.deepEqual(render(1, false, 2), full);
  assert.deepEqual(render(0, true, 0.5), half);
  const close = render(0, false, 1);
  assert.equal(close.count, 1);
  assert.equal(close.calls[1][0], '#ff5a69');
  assert.deepEqual(render(1, false, 0.5), half);
  assert.deepEqual(render(1), plain);
});

test('invalid progress and mark fail before touching the canvas, even in reduced mode', () => {
  const { frame, paint } = desk(375, 780, 9);
  const context = { save() { assert.fail('unexpected canvas access'); } };
  for (const value of [NaN, Infinity, -Infinity, '0.5', null]) {
    assert.throws(() => frame(value), RangeError);
    assert.throws(() => paint(context, value, true), RangeError);
    assert.throws(() => paint(context, 0.4, true, value), RangeError);
  }
});
