import test from 'node:test';
import assert from 'node:assert/strict';
import { connect } from './controls.mjs';

class Target {
  listeners = new Map();

  addEventListener(type, fn) {
    if (!this.listeners.has(type)) this.listeners.set(type, new Set());
    this.listeners.get(type).add(fn);
  }

  removeEventListener(type, fn) {
    this.listeners.get(type)?.delete(fn);
  }

  fire(type, fields = {}) {
    const event = {
      type, target: this, currentTarget: this, defaultPrevented: false,
      preventDefault() { this.defaultPrevented = true; },
      ...fields,
    };
    for (const fn of this.listeners.get(type) ?? []) fn(event);
    return event;
  }
}

function setup(options = {}, initial = { x: 0, y: 1 }) {
  const board = new Target();
  const viewport = new Target();
  const c = new Target();
  const d = new Target();
  const rect = { left: 37.5, top: 91.25, width: 320, height: 480 };
  board.ownerDocument = { defaultView: viewport };
  board.getBoundingClientRect = () => ({ ...rect });
  board.querySelectorAll = selector => selector === '[data-handle]' ? [c, d] : [];
  const captured = new Set();
  board.setPointerCapture = id => captured.add(id);
  board.hasPointerCapture = id => captured.has(id);
  board.releasePointerCapture = pointerId => {
    assert.ok(captured.delete(pointerId));
    board.fire('lostpointercapture', { pointerId });
  };

  function pointer(target, type, x = 0, y = 0, fields = {}) {
    return target.fire(type, {
      pointerId: 7, isPrimary: true, button: type === 'pointermove' ? -1 : 0,
      clientX: rect.left + x, clientY: rect.top + y, ...fields,
    });
  }

  // Deliberately reuse the same state object across draws.
  const state = { ...initial };
  const log = { starts: 0, draws: 0 };
  const stop = connect(board, {
    read: () => state,
    takeOver() { log.starts++; },
    draw(p) { log.draws++; Object.assign(state, p); },
    ...options,
  });
  return { board, c, d, rect, viewport, captured, pointer, state, log, stop };
}

const h = Math.sqrt(3) / 2;
const scale = (320 - 2 * 24) / 2.5;

function close(p, x, y) {
  assert.ok(Math.abs(p.x - x) < 1e-10, `x: ${p.x} vs ${x}`);
  assert.ok(Math.abs(p.y - y) < 1e-10, `y: ${p.y} vs ${y}`);
}

test('take over on press but ignore tap jitter inside the snap radius', () => {
  const origin = { x: 0.47, y: 0.87 };
  const { pointer, d, board, captured, log, state } = setup({ padding: 16, radius: 10 }, origin);
  pointer(d, 'pointerdown', 22, 52);
  assert.equal(log.starts, 1);
  assert.ok(captured.has(7));
  pointer(board, 'pointermove', 24, 53);
  pointer(board, 'pointermove', 20, 51);
  pointer(board, 'pointerup', 23, 52);
  assert.equal(captured.size, 0);
  assert.equal(log.draws, 0);
  assert.deepEqual(state, origin);
});

test('crossing the threshold then returning to the press restores the unsnapped origin', () => {
  const origin = { x: 0.47, y: 0.87 };
  const { pointer, c, board, state } = setup({ padding: 16, radius: 10 }, origin);
  pointer(c, 'pointerdown', 22, 52);
  pointer(board, 'pointermove', 26, 52);
  assert.deepEqual(state, { x: 0.5, y: h });
  pointer(board, 'pointermove', 38, 52); // outside 10px, inside the default 16px
  close(state, origin.x + 16 / 115.2, origin.y);
  pointer(board, 'pointerup', 22, 52);
  assert.deepEqual(state, origin);
});

test('only the primary button on a handle starts; unrelated pointers cannot steal or end it', () => {
  const { pointer, c, d, board, captured, log, state } = setup();
  pointer(board, 'pointerdown');
  pointer(c, 'pointerdown', 10, 20, { button: 2 });
  pointer(d, 'pointerdown', 10, 20, { isPrimary: false });
  assert.equal(log.starts, 0);
  assert.equal(captured.size, 0);
  pointer(d, 'pointerdown', 106, 204);
  pointer(c, 'pointerdown', 215, 204, { pointerId: 8 });
  for (const type of ['pointermove', 'pointercancel', 'lostpointercapture', 'pointerup']) {
    pointer(board, type, 25, 10, { pointerId: 8 });
  }
  assert.ok(captured.has(7));
  assert.deepEqual(log, { starts: 1, draws: 0 });
  pointer(board, 'pointerup', 51, 219); // release can be the first movement
  assert.deepEqual(state, { x: -0.5, y: h });
  assert.equal(captured.size, 0);
});

test('a hidden board or a pointer already gone at capture cannot take over', () => {
  const { pointer, c, rect, board, captured, log } = setup();
  rect.width = 0;
  pointer(c, 'pointerdown');
  rect.width = 320;
  board.setPointerCapture = () => { throw Object.assign(new Error(), { name: 'NotFoundError' }); };
  pointer(c, 'pointerdown');
  assert.equal(captured.size, 0);
  assert.deepEqual(log, { starts: 0, draws: 0 });
});

test('a secondary mouse button cannot continue a primary drag', () => {
  const { pointer, d, board, captured, log } = setup();
  pointer(d, 'pointerdown', 106, 204, { buttons: 1 });
  pointer(board, 'pointermove', 106, 204, { button: 2, buttons: 3 });
  assert.ok(captured.has(7));
  pointer(board, 'pointermove', 120, 204, { button: 0, buttons: 2 });
  pointer(board, 'pointerup', 128, 204, { button: 2, buttons: 0 });
  assert.equal(captured.size, 0);
  assert.equal(log.draws, 0);
});

test('offset grab on C uses local CSS deltas and the actual up, not the snapped preview', () => {
  const { pointer, c, board, rect, state, log } = setup();
  pointer(c, 'pointerdown', 216, 203);
  rect.left -= 40;
  rect.top += 12;
  pointer(board, 'pointermove', 280, 218);
  assert.deepEqual(state, { x: 0.5, y: h });
  pointer(board, 'pointerup', 287, 218); // just outside the default 16px radius
  close(state, 71 / scale, 1 - 15 / scale);
  pointer(board, 'pointermove', 0, 0);
  assert.deepEqual(log, { starts: 1, draws: 2 });
});

for (const reason of ['pointercancel', 'lost capture', 'board resize', 'window resize', 'size drift']) {
  test(`${reason} stops a drag without committing stale coordinates`, () => {
    const { pointer, c, d, board, viewport, rect, captured, log, state } = setup();
    pointer(c, 'pointerdown', 214, 205);
    pointer(board, 'pointermove', 224, 200);
    switch (reason) {
      case 'pointercancel': pointer(board, 'pointercancel'); break;
      case 'lost capture': board.releasePointerCapture(7); break;
      case 'board resize': board.fire('resize'); break;
      case 'window resize': viewport.fire('resize'); break;
      case 'size drift': rect.width = 1440; pointer(board, 'pointermove', 300, 20); break;
    }
    assert.equal(captured.size, 0);
    pointer(board, 'pointerup', 300, 20);
    close(state, 10 / scale, 1 + 5 / scale);
    assert.equal(log.draws, 1);
    rect.width = 1440;
    rect.height = 280;
    pointer(d, 'pointerdown', 660, 85);
    pointer(board, 'pointerup', 680, 85);
    close(state, 10 / scale + 20 * 1.35 / (280 - 48), 1 + 5 / scale);
  });
}

test('keyboard takes over from a drag; both handles step freely through snap zones', () => {
  const { pointer, c, d, board, captured, state, log } = setup();
  pointer(d, 'pointerdown', 106, 204);
  assert.equal(c.fire('keydown', { key: 'Tab' }).defaultPrevented, false);
  assert.equal(log.starts, 1);
  assert.ok(captured.has(7));
  const key = (button, key, shiftKey = false) => {
    assert.ok(button.fire('keydown', { key, shiftKey }).defaultPrevented);
  };
  key(c, 'End');
  assert.equal(captured.size, 0);
  pointer(board, 'pointerup', 20, 20);
  assert.deepEqual(state, { x: 0.5, y: h });
  key(c, 'ArrowLeft');
  close(state, 0.5 - 8 / scale, h);
  key(d, 'ArrowLeft');
  close(state, 0.5 - 16 / scale, h);
  key(d, 'ArrowUp');
  close(state, 0.5 - 16 / scale, h + 8 / scale);
  key(d, 'End', true);
  assert.deepEqual(state, { x: -0.5, y: h });
  key(c, 'ArrowDown');
  key(d, 'ArrowRight');
  close(state, -0.5 + 8 / scale, h - 8 / scale);
  key(c, 'Home');
  assert.deepEqual(state, { x: 0, y: 1 });
  assert.deepEqual(log, { starts: 9, draws: 8 });
});

test('teardown releases capture and removes all listeners, even mid-gesture', () => {
  const { pointer, c, d, board, viewport, captured, stop, log } = setup();
  pointer(c, 'pointerdown', 212, 204);
  stop();
  stop();
  assert.equal(captured.size, 0);
  for (const target of [board, viewport, c, d]) {
    for (const listeners of target.listeners.values()) assert.equal(listeners.size, 0);
  }
  pointer(board, 'pointerup', 150, 150);
  pointer(d, 'pointerdown');
  c.fire('keydown', { key: 'End' });
  assert.deepEqual(log, { starts: 1, draws: 0 });
});
