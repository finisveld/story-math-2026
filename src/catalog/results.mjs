/** Add optional keyboard navigation without changing the links' native Tab order. */
export function connectResults(dialog) {
  const search = dialog.querySelector('input[type="search"]');
  const rows = Array.from(dialog.querySelectorAll('ul li'), item => ({
    item, link: item.querySelector('a'),
  }));
  const positions = new Map(rows.map(({ link }, index) => [link, index]));
  let composing = false;

  // Positions are stable, but filtering can change visibility between keydowns.
  function seek(start, step) {
    for (let i = start; i >= 0 && i < rows.length; i += step) {
      if (!rows[i].item.hidden) return rows[i].link;
    }
  }

  function destination(target, key) {
    if (target === search) {
      if (key === 'ArrowDown') return seek(0, 1);
      return;
    }
    const index = positions.get(target);
    if (index === undefined || rows[index].item.hidden) return;
    switch (key) {
      case 'ArrowDown': return seek(index + 1, 1);
      case 'ArrowUp': return seek(index - 1, -1) ?? search;
      case 'Home': return seek(0, 1);
      case 'End': return seek(rows.length - 1, -1);
    }
  }

  function onComposition(event) {
    if (event.target === search) composing = event.type === 'compositionstart';
  }

  function onKeyDown(event) {
    if (event.defaultPrevented || composing || event.isComposing || event.keyCode === 229 ||
        event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;

    const next = destination(event.target, event.key);
    if (!next || next === event.target) return;
    event.preventDefault();
    next.focus({ preventScroll: true });
    next.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' });
  }

  dialog.addEventListener('compositionstart', onComposition);
  dialog.addEventListener('compositionend', onComposition);
  dialog.addEventListener('keydown', onKeyDown);
  return function teardown() {
    dialog.removeEventListener('compositionstart', onComposition);
    dialog.removeEventListener('compositionend', onComposition);
    dialog.removeEventListener('keydown', onKeyDown);
  };
}
