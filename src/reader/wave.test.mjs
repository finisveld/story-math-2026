// Run from the project root: node --test src/reader/wave.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { drawWave, waveLayout } from './wave.mjs';

// Record geometry and effective paint, not pixels. Deliberately no clearRect,
// text, canvas sizing, transform or browser APIs: the host owns those.
function recorder() {
  const host = {
    globalAlpha: 0.37, lineWidth: 7, lineCap: 'square', lineJoin: 'bevel',
    strokeStyle: '#123456', fillStyle: '#654321',
  };
  const state = () => Object.fromEntries(Object.keys(host).map(k => [k, ctx[k]]));
  const stack = [];
  let calls, pathLength = 0;

  function record(op, ...args) {
    for (const n of args) {
      if (typeof n === 'number') assert.ok(Number.isFinite(n), `${op}: ${n}`);
    }
    calls.push([op, ...args]);
  }

  function gradient(op, args) {
    const id = calls.length;
    record(op, ...args);
    return {
      id,
      addColorStop(offset, color) {
        assert.ok(offset >= 0 && offset <= 1);
        record('stop', id, offset, color);
      },
    };
  }

  function paint(op, style, ...args) {
    assert.ok(ctx.globalAlpha >= 0 && ctx.globalAlpha <= 1);
    record(op, ...args, ctx.globalAlpha, style.id ?? style);
  }

  const ctx = {
    ...host,
    save() {
      stack.push(state());
      record('save');
    },
    restore() {
      assert.ok(stack.length, 'restore without save');
      Object.assign(this, stack.pop());
      record('restore');
    },
    // The current path is not part of the browser's save/restore stack.
    beginPath() { pathLength = 0; record('beginPath'); },
    createLinearGradient(...args) { return gradient('linear', args); },
    createRadialGradient(...args) { return gradient('radial', args); },
    stroke() {
      assert.ok(this.lineWidth > 0);
      paint('stroke', this.strokeStyle, this.lineWidth, this.lineCap, this.lineJoin);
    },
    fill() { paint('fill', this.fillStyle); },
    fillRect(...args) { paint('fillRect', this.fillStyle, ...args); },
  };
  for (const op of ['moveTo', 'lineTo', 'quadraticCurveTo', 'arc']) {
    ctx[op] = (...args) => {
      pathLength++;
      assert.ok(args.every(Number.isFinite), `${op}: invalid geometry`);
      if (op === 'arc') assert.ok(args[2] > 0);
      record(op, ...args);
    };
  }

  function frame(kind, ms, width = 1440, height = 900) {
    calls = [];
    try {
      drawWave(ctx, kind, width, height, ms);
    } finally {
      assert.equal(calls[0]?.[0], 'save');
      assert.equal(calls.at(-1)?.[0], 'restore');
      assert.equal(stack.length, 0);
      assert.deepEqual(state(), host);
      assert.equal(pathLength, 0, 'wave left an active path');
    }
    return calls;
  }
  return { ctx, frame };
}

const select = (calls, op) => calls.filter(([name]) => name === op);
const screens = [
  { w: 1440, h: 900, x: 0.76, flowY: 0.48, starY: 0.48 },
  { w: 1366, h: 768, x: 0.76, flowY: 0.48, starY: 0.48 },
  { w: 860, h: 1000, x: 0.851, flowY: 0.208, starY: 0.273 },
  { w: 390, h: 844, x: 0.87, flowY: 0.10, starY: 0.23 },
  { w: 320, h: 568, x: 0.87, flowY: 0.10, starY: 0.23 },
];

for (const kind of ['flow', 'zeros']) {
  test(`${kind}: invalid extents do not touch the context`, () => {
    const unused = Object.freeze({});
    for (const n of [0, -1, NaN, Infinity, -Infinity]) {
      drawWave(unused, kind, n, 720, 0);
      drawWave(unused, kind, 1280, n, Infinity);
    }
  });

  test(`${kind}: cold Infinity, hold, rewind and seek on a reused canvas`, () => {
    const { frame } = recorder();
    const still = frame(kind, Infinity);
    const start = frame(kind, 0);
    const peak = frame(kind, 232.5);
    const spread = frame(kind, 1000);
    assert.notDeepEqual(start, peak);
    assert.notDeepEqual(peak, spread);
    assert.notDeepEqual(spread, still);
    assert.deepEqual(frame(kind, 2400), still);
    assert.deepEqual(frame(kind, 9000), still);
    const portrait = frame(kind, Infinity, 390, 844);
    frame(kind, 350, 390, 844);
    assert.deepEqual(frame(kind, 2400, 390, 844), portrait);
    assert.deepEqual(frame(kind, 1000), spread);
    assert.deepEqual(frame(kind, 232.5), peak);
    assert.deepEqual(frame(kind, 0), start);
    assert.deepEqual(frame(kind, -1), start);
    assert.deepEqual(frame(kind, Infinity), still);
  });

  test(`${kind}: restore host state even if a stroke fails`, () => {
    const { ctx, frame } = recorder();
    const failure = new Error('interrupted paint');
    ctx.stroke = () => { throw failure; };
    assert.throws(() => frame(kind, 350), err => err === failure);
  });

  test(`${kind}: sampled per-frame work stays bounded`, t => {
    // Structural budgets, not wall-clock timings or estimates of GPU cost.
    const { frame } = recorder();
    const max = { commands: 0, paints: 0, gradients: 0 };
    for (const { w, h } of [...screens, { w: 3840, h: 2160 }]) {
      for (const ms of [0, 95, 155, 232, 350, 500, 750, 1000, 1450, 2000, Infinity]) {
        const calls = frame(kind, ms, w, h);
        let paints = 0, gradients = 0;
        for (const [op, , , rw, rh] of calls) {
          if (op === 'fill' || op === 'stroke' || op === 'fillRect') paints++;
          if (op === 'linear' || op === 'radial') gradients++;
          if (op === 'fillRect') {
            assert.ok(Math.abs(rw) < w || Math.abs(rh) < h, 'unexpected full-size background');
          }
        }
        assert.ok(paints > 0, `empty ${w}x${h} frame at ${ms}`);
        max.commands = Math.max(max.commands, calls.length);
        max.paints = Math.max(max.paints, paints);
        max.gradients = Math.max(max.gradients, gradients);
      }
    }
    t.diagnostic(`${kind} sampled maxima: ${JSON.stringify(max)}`);
    const budget = kind === 'flow'
      ? { commands: 8000, paints: 320, gradients: 8 }
      : { commands: 9000, paints: 3800, gradients: 110 };
    for (const key of Object.keys(max)) assert.ok(max[key] <= budget[key], `${key}: ${max[key]} > ${budget[key]}`);
  });
}

const mainStar = stars => stars.reduce((a, b) => a[3] > b[3] ? a : b);

test('flow: the extra portrait lift eases out by square', () => {
  const { frame } = recorder();
  // Use the unchanged star as a reference, including on short landscape screens.
  function lift(w, h) {
    const [, , eyeY] = select(frame('flow', Infinity, w, h), 'radial')[0];
    const [, , starY] = mainStar(select(frame('zeros', Infinity, w, h), 'arc'));
    return starY - eyeY;
  }
  for (const [w, px] of [[720, 130], [721, 130], [790, 110], [860, 65], [930, 20], [999, 0], [1000, 0]]) {
    assert.ok(Math.abs(lift(w, 1000) - px) < 0.5, `unexpected lift at ${w}x1000`);
  }
  assert.equal(lift(568, 320), 0);
});

// The portrait bow must pass through the viewport as one curve, with neither
// end capped inside it. Its y coordinate is linear along the quadratic.
function crossesPortrait(calls, w, h) {
  return calls.some(([op, cx, cy, x1, y1], i) => {
    if (op !== 'quadraticCurveTo' || calls[i - 1][0] !== 'moveTo') return false;
    const [, x0, y0] = calls[i - 1];
    const midX = (x0 + 2 * cx + x1) / 4;
    return y0 < 0 && x1 > w && midX > 0 && midX < w && cy > 0 && cy < h &&
      Math.abs(y0 + y1 - 2 * cy) < 1e-6;
  });
}

for (const { w, h, x, flowY, starY } of screens) {
  test(`flow ${w}x${h}: stable in-frame eye and continuous front`, () => {
    const { frame } = recorder();
    const scale = Math.min(w, h);
    for (const ms of [0, 350, 1000, Infinity]) {
      const calls = frame('flow', ms, w, h);
      const [, eyeX, eyeY] = select(calls, 'radial')[0];
      assert.ok(eyeX > 0 && eyeX < w && eyeY > 0 && eyeY < h);
      assert.ok(Math.abs(eyeX - x * w) < 0.5 && Math.abs(eyeY - flowY * h) < 0.5);
      const curves = select(calls, 'quadraticCurveTo');
      const core = curves.filter(([, , , px, py]) => Math.hypot(px - eyeX, py - eyeY) < 0.1 * scale);
      assert.ok(core.length > 100, 'too few cuts near the eye');
      if (ms >= 1000) {
        assert.ok(curves.some(([, , cy, , py]) => Math.abs(cy - py) > 0.5 * scale), 'missing long front');
      }
      if (w < h && ms >= 350) assert.ok(crossesPortrait(calls, w, h), `truncated front at ${ms}`);
    }
  });

  test(`zeros ${w}x${h}: dispersed sparks land on one graduated line`, () => {
    const { frame } = recorder();
    const at = ms => frame('zeros', ms, w, h);
    // Solid square heads only, not the gradient-filled glow boxes or cross rays.
    const heads = calls => select(calls, 'fillRect').filter(
      ([, , , a, b, , ink]) => a === b && typeof ink === 'string',
    );
    const start = at(0);
    const flying = heads(start);
    assert.ok(flying.length > 200);
    assert.ok(flying.some(([, px]) => px < (x - 0.25) * w));
    assert.ok(flying.some(([, px]) => px > (x + 0.05) * w && px < w));
    assert.equal(select(start, 'arc').length, 0);
    const impact = at(350);
    const remaining = heads(impact).length;
    assert.ok(remaining > 0 && remaining < flying.length);
    assert.ok(select(impact, 'arc').length > 0);

    const landed = at(1000);
    const still = at(Infinity);
    assert.equal(heads(landed).length, 0);
    assert.equal(heads(still).length, 0);
    const sites = calls => select(calls, 'arc').map(([, px, py]) => [px, py]);
    assert.deepEqual(sites(landed), sites(still));
    const stars = select(still, 'arc');
    assert.ok(stars.length > 25);
    const [, axisX, focusY] = mainStar(stars);
    assert.ok(Math.abs(axisX - x * w) < 0.5 && Math.abs(focusY - starY * h) < 0.5);
    assert.ok(stars.every(([, px]) => px === axisX));
    const ys = stars.map(([, , py]) => py);
    assert.ok(Math.max(...ys) - Math.min(...ys) > 0.4 * h);

    const guides = new Set();
    let ticks = 0;
    for (let i = 1; i < still.length; i++) {
      const [from, x0, y0] = still[i - 1];
      const [to, x1, y1] = still[i];
      if (from !== 'moveTo' || to !== 'lineTo') continue;
      if (x0 === x1 && Math.abs(y1 - y0) > 0.3 * h) guides.add(x0);
      if (y0 === y1 && x0 >= axisX && x1 > x0 && x1 - x0 < 30) ticks++;
    }
    assert.deepEqual([...guides], [axisX]);
    assert.ok(ticks > 20);
  });
}

test('Response markers share the canvas axis and guide end through rotation and reverse seeks', () => {
  const { frame } = recorder();
  for (const [w, h] of [[390,844], [844,390], [568,320], [1024,1024], [860,1000], [1366,768]]) {
    const { axis, bottom } = waveLayout(w, h);
    for (const t of [2400, 810, 250, 1400]) {
      const calls = frame('zeros', t, w, h);
      const [, x, y] = select(calls, 'lineTo')[0];
      assert.equal(x, w * axis);
      assert.equal(y, h * bottom);
    }
  }
});
