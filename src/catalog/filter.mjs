import { createIndex } from './index.mjs';

/** Connect once to stable list items. Call refresh() on each dialog open. */
export function connectFilter(dialog, report) {
  const input = dialog.querySelector('input[type="search"]');
  const select = dialog.querySelector('select');
  const rows = Array.from(dialog.querySelectorAll('ul li'), item => ({
    item,
    id: item.querySelector('i').textContent.trim(),
    title: item.querySelector('a').textContent,
    count: Number(item.dataset.count),
    group: item.dataset.group,
  }));
  const search = createIndex(rows);

  let query = input.value;
  let group;
  let matchingIds;
  let composing = false;
  let pendingInput = false;
  let disposed = false;

  function render(force = false) {
    if (disposed) return;
    // Group changes and reopening must not promote an IME preview to a query.
    const nextQuery = composing || pendingInput ? query : input.value;
    const nextGroup = select.value;
    if (!matchingIds || nextQuery !== query) {
      matchingIds = new Set(search(nextQuery).ids);
      query = nextQuery;
    } else if (!force && nextGroup === group) {
      return;
    }
    group = nextGroup;

    let groups = 0;
    let total = 0;
    for (const { item, id, count, group: section } of rows) {
      const hidden = (group !== '' && group !== section) || !matchingIds.has(id);
      if (item.hidden !== hidden) item.hidden = hidden;
      if (!hidden) {
        groups++;
        total += count;
      }
    }
    dialog.scrollTop = 0;
    report({ groups, total });
  }

  function onEdit(event) {
    // A native search notification lacks isComposing and cannot end a preview.
    if (pendingInput && event.type === 'search') return;
    pendingInput = Boolean(event.isComposing);
    if (!composing && !pendingInput) render();
  }

  function onCompositionEnd() {
    composing = false;
    pendingInput = false;
    render();
  }

  const listeners = [
    [input, 'compositionstart', () => { composing = true; }],
    [input, 'compositionend', onCompositionEnd],
    [input, 'input', onEdit],
    [input, 'search', onEdit],
    [select, 'change', () => render()],
  ];
  for (const [target, type, listener] of listeners) {
    target.addEventListener(type, listener);
  }

  return {
    refresh() { render(true); },
    dispose() {
      if (disposed) return;
      disposed = true;
      for (const [target, type, listener] of listeners) {
        target.removeEventListener(type, listener);
      }
    },
  };
}
