const VERSION = 1;
const LIMIT = 12;

function validId(id) {
  return typeof id === 'string' && id.trim().length > 0;
}

// Project onto primitives only, both on input and when handing out snapshots.
function position(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const { id, fraction, fallback = null, long = false } = value;
  if (!validId(id) || !Number.isFinite(fraction) || fraction < 0 || fraction > 1 ||
      (fallback !== null && typeof fallback !== 'string') || typeof long !== 'boolean') {
    return null;
  }
  return { id, fraction, fallback, long };
}

// Input is newest first. A broken row doesn't hide a valid older duplicate.
function newest(rows) {
  const marks = [];
  for (const row of rows) {
    const mark = position(row);
    if (!mark || marks.some(other => other.id === mark.id)) continue;
    marks.push(mark);
    if (marks.length === LIMIT) break;
  }
  return marks;
}

function decode(text) {
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    // Unparseable content is empty; don't repair it until a user edit.
  }
  const version = data?.version ?? data?.v;
  if (version !== undefined && version !== VERSION) return null;
  return {
    marks: Array.isArray(data?.marks) ? newest(data.marks) : [],
    last: position(data?.last),
  };
}

/**
 * Acquire browser storage in a try/catch and pass null if access throws.
 * Keep one instance per book, using a stable, dedicated key shared across tabs.
 * Positions require a nonblank id and finite fraction in [0, 1]; missing
 * fallback and long default to null and false. list() returns newest first;
 * last() returns a position or null. Both return detached snapshots.
 * Mutations return true if setItem succeeded, false for a memory-only edit,
 * or null for invalid input (no change). A valid remove is idempotent.
 */
export function bookmarks(storage, key) {
  // Keep the last readable base separate from this reader's uncommitted edits.
  let base = { marks: [], last: null };
  let saved = [];
  const removed = new Set();
  let remembered = null;

  function refresh() {
    if (storage == null) return false;
    let text;
    try {
      text = storage.getItem(key);
    } catch {
      return false; // An inaccessible key is NOT an empty key.
    }
    const next = decode(text);
    if (!next) return false; // Never overwrite an unsupported format.
    base = next;
    return true;
  }

  function currentMarks() {
    return newest([...saved, ...base.marks.filter(mark => !removed.has(mark.id))]);
  }

  function commit() {
    // Rebase on every attempt, including retries after privacy/quota errors.
    // Storage has no compare-and-swap: simultaneous writes can still race.
    if (!refresh()) return false;
    const next = { version: VERSION, marks: currentMarks(), last: remembered ?? base.last };
    try {
      storage.setItem(key, JSON.stringify(next));
    } catch {
      return false;
    }
    base = next;
    saved = [];
    removed.clear();
    remembered = null;
    return true;
  }

  return {
    save(value) {
      const mark = position(value);
      if (!mark) return null;
      saved = newest([mark, ...saved]);
      removed.delete(mark.id);
      return commit();
    },
    remove(id) {
      if (!validId(id)) return null;
      saved = saved.filter(mark => mark.id !== id);
      if (storage != null) removed.add(id);
      return commit();
    },
    list() {
      refresh();
      return currentMarks();
    },
    remember(value) {
      const mark = position(value);
      if (!mark) return null;
      remembered = mark;
      return commit();
    },
    last() {
      refresh();
      return position(remembered ?? base.last);
    },
  };
}
