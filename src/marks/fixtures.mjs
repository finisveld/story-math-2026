// Test fixtures shared by the repository and resume suites.
export const KEY = 'offline:book:42';
export const mark = (id, fraction = 0.5, fallback = null, long = false) =>
  ({ id, fraction, fallback, long });

export function fault(name) {
  return Object.assign(new Error(name), { name });
}

// Separate handles can share an origin's strings but experience different failures.
export class FakeStorage {
  constructor(items = new Map()) {
    this.items = items;
    this.blockReads = false;
    this.blockWrites = false;
    this.quota = Infinity;
    this.attempts = 0;
  }

  getItem(key) {
    if (this.blockReads) throw fault('SecurityError');
    return this.items.get(String(key)) ?? null;
  }

  setItem(key, value) {
    this.attempts++;
    if (this.blockWrites) throw fault('SecurityError');
    key = String(key);
    value = String(value);
    let size = key.length + value.length;
    for (const [k, v] of this.items) {
      if (k !== key) size += k.length + v.length;
    }
    if (size > this.quota) throw fault('QuotaExceededError');
    this.items.set(key, value);
  }

  removeItem(key) {
    if (this.blockWrites) throw fault('SecurityError');
    this.items.delete(String(key));
  }
}
