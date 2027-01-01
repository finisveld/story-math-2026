import test from 'node:test';
import assert from 'node:assert/strict';
import { desk } from './desk.mjs';
import { createPainter } from './painter.mjs';

function recorder() {
  const trace = [], stack = [];
  const context = {
    fillStyle: 'black', globalAlpha: 1, globalCompositeOperation: 'source-over',
    shadowColor: 'transparent', filter: 'none',
    save() { stack.push({ ...this }); trace.push(['save']); },
    restore() { Object.assign(this, stack.pop()); trace.push(['restore']); },
    clearRect(...args) { trace.push(['clear', ...args]); },
    fillRect(...args) { trace.push(['fill', this.fillStyle, ...args]); },
  };
  return { context, trace };
}

// Compare the last drawing left on the canvas with a fresh direct paint for
// each input. On hits even save/restore must be absent from the new trace.
function fixture(camera = desk(375, 780, 137)) {
  const { context, trace } = recorder();
  const painter = createPainter(camera, context);
  let onCanvas;
  function check(redraw, ...args) {
    trace.length = 0;
    const direct = recorder();
    const expected = camera.paint(direct.context, ...args);
    assert.equal(painter.paint(...args), expected);
    if (redraw) onCanvas = trace.slice();
    else assert.equal(trace.length, 0);
    assert.deepEqual(onCanvas, direct.trace);
  }
  return { ...painter, context, trace, check };
}

test('120 reduced scroll samples draw the 722-sheet overview just once', () => {
  const camera = desk(340, 220, 722);
  const { context, trace } = recorder();
  const { paint } = createPainter(camera, context);
  for (let i = 0; i < 120; i++) assert.equal(paint(i / 120, true, 0), 722);
  const direct = recorder();
  camera.paint(direct.context, 1);
  assert.deepEqual(trace, direct.trace);
  assert.equal(trace.filter(([op]) => op === 'fill').length, 2888);
});

test('only consecutive equal positions skip, including clamps, mode changes and reversals', () => {
  const { check } = fixture();
  check(true);
  check(false, 0);
  check(false, -2, false, -1);
  check(true, 0.25);
  check(false, 0.25);
  check(true, 0.25 + Number.EPSILON);
  check(true, 1.5);
  check(false, 0.1, true);
  check(false, 1);
  check(true, 0.25);
  check(true, 0);
  check(false, -1);
});

test('every distinct reveal redraws exactly, even at a fixed reduced-motion position', () => {
  const { check } = fixture();
  check(true, 0, true, 0);
  check(true, 0.1, true, 0.3);
  check(true, 0.2, true, 0.3000001);
  check(false, 1, false, 0.3000001);
  check(true, 0.3, true, 1);
  check(false, 2, false, 3);
  check(true, 0.2, true, 0.3);
  check(true, 0, true, -1);
  check(false, 1, false, 0);
});

test('invalidation forces a repaint and is local to one canvas', () => {
  const camera = desk(470, 500, 722);
  const a = fixture(camera), b = fixture(camera);
  a.check(true, 0.4);
  b.check(true, 0.4);
  a.invalidate();
  a.invalidate();
  b.check(false, 0.4);
  a.check(true, 0.4);
  a.check(false, 0.4);
});

test('invalid inputs cannot bypass validation on hits or touch the canvas', () => {
  const { paint, check, trace } = fixture();
  check(true, 1);
  trace.length = 0;
  for (const bad of [NaN, Infinity, -Infinity, '0', null]) {
    assert.throws(() => paint(bad, true), /Expected finite progress/);
    assert.throws(() => paint(1, false, bad), /Expected finite mark/);
  }
  assert.equal(trace.length, 0);
  check(false, 1);
});

test('after a partial draw throws, neither the old nor attempted frame is cached', () => {
  const { paint, check, context, trace } = fixture();
  const fill = context.fillRect;
  const failure = new Error('interrupted draw');
  check(true, 0.2);
  for (const retry of [0.2, 0.8]) {
    trace.length = 0;
    context.fillRect = () => { throw failure; };
    assert.throws(() => paint(0.8), error => error === failure);
    assert.deepEqual(trace.map(([op]) => op), ['save', 'clear', 'restore']);
    context.fillRect = fill;
    check(true, retry);
    check(false, retry);
  }
});
