function rowUntil({ id, top, extra }, end) {
  return { id, top, height: end - top, extra: extra === true };
}

/** Replace the footer with these rows in each layout before capture or restore. */
export function splitSources(footer, items) {
  if (!footer || typeof footer !== 'object') return [];
  if (!Array.isArray(items) || !items.length || !Number.isFinite(footer.top) ||
      !Number.isFinite(footer.height) || footer.height < 0) {
    return [{ ...footer }];
  }

  const bottom = footer.top + footer.height;
  if (!Number.isFinite(bottom)) return [{ ...footer }];

  const rows = [];
  const ids = new Set([footer.id]);
  let previous = footer;
  for (const item of items) {
    // Reject the whole split rather than sorting or losing a citation's anchor.
    if (typeof item?.id !== 'string' || !item.id.trim() || ids.has(item.id) ||
        !Number.isFinite(item.top) || item.top < previous.top || item.top > bottom) {
      return [{ ...footer }];
    }
    ids.add(item.id);
    // Equal tops keep a zero-height row so capture can resolve ties in order.
    rows.push(rowUntil(previous, item.top));
    previous = item;
  }
  rows.push(rowUntil(previous, bottom));
  return rows;
}
