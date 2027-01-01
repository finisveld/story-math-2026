import { drag, project, sample } from './unit.mjs';

const THRESHOLD = 4; // CSS pixels from pointerdown, not from the previous move

function arrowStep(key) {
  switch (key) {
    case 'ArrowLeft': return { x: -8, y: 0 };
    case 'ArrowRight': return { x: 8, y: 0 };
    case 'ArrowUp': return { x: 0, y: -8 };
    case 'ArrowDown': return { x: 0, y: 8 };
  }
}

function local(event, rect) {
  return { x: event.clientX - rect.left, y: event.clientY - rect.top };
}

/**
 * Use the board's bounding box in CSS pixels for drawing too. Keep both
 * [data-handle] buttons mounted and give them touch-action: none in CSS.
 * read() returns D; draw(offset) commits it. takeOver() stops playback.
 * Arrows move 8 CSS pixels without snapping. Home restores the square;
 * End selects the right slant, Shift+End the left.
 * Dispatch 'resize' on the board for container resizes (e.g. from a
 * ResizeObserver). Cancellation keeps the last draw, never a stale release.
 */
export function connect(board, { read, draw, takeOver, padding = 24, radius = 16 }) {
  if (![padding, radius].every(Number.isFinite)) throw new TypeError('Expected finite controls options');
  if (padding < 0 || radius < 0) throw new RangeError('Negative padding or radius');
  let gesture = null;

  function projection({ width, height }) {
    if (width <= 2 * padding || height <= 2 * padding) return null;
    return project(width, height, padding);
  }

  function cancel() {
    if (!gesture) return;
    const { id } = gesture;
    gesture = null;
    if (board.hasPointerCapture(id)) board.releasePointerCapture(id);
  }

  function down(event) {
    if (gesture || event.isPrimary === false || event.button !== 0) return;
    const rect = board.getBoundingClientRect();
    const view = projection(rect);
    if (!view) return;
    try {
      board.setPointerCapture(event.pointerId);
    } catch (error) {
      if (error.name === 'NotFoundError' || error.name === 'InvalidStateError') return;
      throw error;
    }
    event.preventDefault();
    takeOver();
    const { x, y } = read();
    gesture = {
      id: event.pointerId, origin: { x, y }, start: local(event, rect), view,
      width: rect.width, height: rect.height, moved: false,
    };
    event.currentTarget.focus?.({ preventScroll: true });
  }

  function update(event) {
    const g = gesture;
    if (!g || event.pointerId !== g.id || event.button > 0) return;
    // With multiple mouse buttons down, releasing the primary can be a move, not an up.
    if (event.buttons && !(event.buttons & 1)) return cancel();
    const rect = board.getBoundingClientRect();
    if (rect.width !== g.width || rect.height !== g.height) return cancel();
    if (event.type === 'pointerup') cancel();

    const p = local(event, rect);
    if (!g.moved && Math.hypot(p.x - g.start.x, p.y - g.start.y) < THRESHOLD) return;
    g.moved = true;
    draw(drag(g.origin, g.start, p, g.view, radius));
  }

  function interrupted(event) {
    if (event.pointerId !== gesture?.id) return;
    if (event.type === 'lostpointercapture' && event.target !== board) return;
    cancel();
  }

  function keydown(event) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const step = arrowStep(event.key);
    if (!step && event.key !== 'Home' && event.key !== 'End') return;
    event.preventDefault();
    cancel();
    takeOver();
    if (step) {
      const view = projection(board.getBoundingClientRect());
      if (view) draw(drag(read(), { x: 0, y: 0 }, step, view, 0));
    } else {
      const next = sample(event.key === 'Home' ? 0 : 1);
      if (event.key === 'End' && event.shiftKey) next.x = -next.x;
      draw(next);
    }
  }

  const removals = [];
  function listen(target, type, handler) {
    target.addEventListener(type, handler);
    removals.push(() => target.removeEventListener(type, handler));
  }
  for (const button of board.querySelectorAll('[data-handle]')) {
    listen(button, 'pointerdown', down);
    listen(button, 'keydown', keydown);
  }
  listen(board, 'pointermove', update);
  listen(board, 'pointerup', update);
  listen(board, 'pointercancel', interrupted);
  listen(board, 'lostpointercapture', interrupted);
  listen(board, 'resize', cancel);
  const viewport = board.ownerDocument?.defaultView;
  if (viewport) listen(viewport, 'resize', cancel);

  return () => {
    for (const remove of removals) remove();
    cancel();
  };
}
