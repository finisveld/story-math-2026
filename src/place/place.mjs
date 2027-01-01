const ROUNDING_TOLERANCE = 0.55; // CSS pixels

function clamp(value, upper) {
  return Math.max(0, Math.min(value, upper));
}

function sharedFallback(rows, index) {
  for (let i = index - 1; i >= 0; i--) {
    if (rows[i].extra !== true) return rows[i].id;
  }
  return rows.find(row => row.extra !== true)?.id ?? null;
}

/** Pass this layout's maxScroll to anchor a completed document at its end. */
export function capture(rows, y, maxScroll = 0) {
  if (!Array.isArray(rows) || !rows.length || !Number.isFinite(y)) return null;

  const threshold = y + ROUNDING_TOLERANCE;
  const atEnd = Number.isFinite(maxScroll) && maxScroll > 0 && threshold >= maxScroll;

  // At the bottom even a short final scene is complete, though its top may
  // never reach the top of the viewport.
  let index = rows.length - 1;
  let fraction = 1;
  if (!atEnd) {
    // The last entrant wins ties. Before the first entry, stay in scene one.
    while (index > 0 && rows[index].top > threshold) index--;
    const { top, height } = rows[index];
    fraction = height > 0 ? clamp((y - top) / height, 1) : 0;
  }
  return { id: rows[index].id, fraction, fallback: sharedFallback(rows, index) };
}

/** Resolve a saved mark against fresh document coordinates and scroll limits. */
export function restore(rows, mark, maxScroll) {
  if (!Array.isArray(rows) || !Number.isFinite(maxScroll)) return null;
  if (!mark || typeof mark.id !== 'string' || !mark.id.trim()) return null;

  const scene = rows.find(row => row.id === mark.id);
  if (scene) {
    if (!Number.isFinite(mark.fraction)) return null;
    const y = scene.top + scene.height * clamp(mark.fraction, 1);
    return clamp(y, maxScroll);
  }

  // A different scene can only be entered at its start, never partway through.
  const shared = rows.find(row => row.id === mark.fallback && row.extra !== true);
  return shared ? clamp(shared.top, maxScroll) : null;
}
