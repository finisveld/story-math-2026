const clamp = value => Math.max(0, Math.min(1, value));

/**
 * Opt-in for a host that owns the canvas. Recreate with the camera on resize;
 * invalidate after external drawing, clearing, or a change of transform.
 * Only the last successful draw's effective inputs and count are retained.
 */
export function createPainter(camera, context) {
  let last;

  function invalidate() {
    last = undefined;
  }

  function paint(progress = 0, reduced = false, mark = 0) {
    // Match desk's validation before clamping or taking a reduced-motion hit.
    if (!Number.isFinite(mark)) throw new RangeError('Expected finite mark');
    if (!Number.isFinite(progress)) throw new RangeError('Expected finite progress');

    const position = reduced ? 1 : clamp(progress);
    const reveal = clamp(mark);
    if (last && last.position === position && last.reveal === reveal) {
      return last.count;
    }

    // A failed draw may already have cleared or partially replaced the canvas.
    invalidate();
    const count = camera.paint(context, progress, reduced, mark);
    last = { position, reveal, count };
    return count;
  }

  return { paint, invalidate };
}
