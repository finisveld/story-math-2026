// Stored fields and scene IDs must be own data, not inherited values or getters.
function ownValue(object, key) {
  return Object.getOwnPropertyDescriptor(object, key)?.value;
}

function validId(id) {
  return typeof id === 'string' && id.trim().length > 0;
}

function contains(ids, id) {
  // Array.includes can read inherited values through holes in a sparse array.
  for (let i = 0; i < ids.length; i++) {
    if (ownValue(ids, i) === id) return true;
  }
  return false;
}

/** Resolve a display/navigation target only. Keep the stored mark's id for removal. */
export function resolveMark(mark, longIds, shortIds) {
  if (!mark || typeof mark !== 'object' || Array.isArray(mark) ||
      !Array.isArray(longIds) || !Array.isArray(shortIds)) return null;

  const id = ownValue(mark, 'id');
  const fraction = ownValue(mark, 'fraction');
  const long = ownValue(mark, 'long');
  if (!validId(id) || !Number.isFinite(fraction) || fraction < 0 || fraction > 1 ||
      typeof long !== 'boolean') return null;

  const stored = ownValue(mark, 'fallback');
  const fallback = validId(stored) && contains(longIds, stored) && contains(shortIds, stored)
    ? stored : null;

  if (contains(long ? longIds : shortIds, id)) {
    return { id, fraction, fallback, long };
  }
  if (fallback === null) return null;
  return { id: fallback, fraction: 0, fallback, long };
}
