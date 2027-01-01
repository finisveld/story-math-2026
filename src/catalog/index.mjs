// Fold width before interpreting query syntax. Strip accents on Latin and
// Greek bases only: in particular, kana voicing marks must survive this step.
function fold(text) {
  return text.normalize('NFKD').toLowerCase()
    .replace(/([\p{Script=Latin}\p{Script=Greek}])\p{M}+/gu, '$1')
    .normalize('NFC')
    .replace(/ß/g, 'ss')
    .replace(/ς/g, 'σ')
    .replace(/\s+/gu, ' ');
}

// Only compact spaces *after* splitting the query: 猫 123 has an ID filter,
// while 猫123 is a single title substring.
function titleKey(text) {
  return text.trim()
    .replace(/ ?\p{Dash} ?/gu, '-')
    .replace(/ ?([\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]) ?/gu, '$1');
}

function greekKey(text) {
  // A Latin run can abut CJK text (pi値), but don't rewrite the pi in spine.
  return text.replace(/\p{Script=Latin}+/gu, word => {
    if (word === 'pi') return 'π';
    if (word === 'zeta') return 'ζ';
    return word;
  });
}

function parseFilters(query) {
  const filters = [];
  const input = fold(query).replace(/[“”]/g, '"');
  // An unfinished double-quoted phrase runs to the end of the input.
  for (const [, phrase, bare] of input.matchAll(/"([^"]*)"?|([^\s"]+)/gu)) {
    if (bare && /^(?:\d{3}|#\d{1,3})$/.test(bare)) {
      const id = bare.replace(/^#/, '').padStart(3, '0');
      filters.push(row => row.id === id);
    } else {
      const term = greekKey(titleKey(phrase ?? bare));
      // Keep the original spelling searchable while typing e.g. "zet".
      if (term) filters.push(row => row.greek.includes(term) || row.text.includes(term));
    }
  }
  return filters;
}

/** Snapshot the catalog once. Each search returns a fresh, source-ordered result. */
export function createIndex(records) {
  if (!Array.isArray(records)) throw new TypeError('Expected an array of records');
  const rows = new Map();
  let sum = 0;
  for (const record of records) {
    if (!record || typeof record !== 'object' || Array.isArray(record)) {
      throw new TypeError('Expected a record object');
    }
    const { id, title, count } = record;
    if (typeof id !== 'string' || !/^\d{3}$/.test(id)) {
      throw new TypeError('Expected a three-digit string id');
    }
    if (rows.has(id)) throw new TypeError(`Duplicate id: ${id}`);
    if (typeof title !== 'string' || !title.trim()) {
      throw new TypeError(`Expected a non-empty title for ${id}`);
    }
    if (!Number.isSafeInteger(count) || count <= 0) {
      throw new TypeError(`Expected a positive safe integer count for ${id}`);
    }
    sum += count;
    if (!Number.isSafeInteger(sum)) throw new RangeError('Total exceeds safe integer range');

    const text = titleKey(fold(title));
    rows.set(id, { id, count, text, greek: greekKey(text) });
  }

  return function search(query = '') {
    if (typeof query !== 'string') throw new TypeError('Expected a string query');
    const filters = parseFilters(query);
    const ids = [];
    let total = 0;
    for (const row of rows.values()) {
      if (filters.every(matches => matches(row))) {
        ids.push(row.id);
        total += row.count;
      }
    }
    return { ids, total };
  };
}
