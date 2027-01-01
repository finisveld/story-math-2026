// Use named native buttons and panel IDs/aria-controls in toggle, actions,
// chapters order. The host owns playback, edition and bookmark operations.
// Before deleting a focused row, move focus within the panel (e.g. to Save).
export function connectMenu(root, { pause, isPlaying }) {
  const doc = root.ownerDocument;
  const win = doc.defaultView;
  const toggle = root.querySelector('[data-toggle]');
  const actions = root.querySelector('[data-actions]');
  const book = root.querySelector('[data-book]');
  const chapters = root.querySelector('[data-chapters]');
  const editions = root.querySelector('[data-editions]');
  const choices = root.querySelector('[data-options]');
  const cut = root.querySelector('[data-edition]');
  const listeners = new AbortController();
  const options = { signal: listeners.signal };
  let state, leaveTimer, editionTimer, editionMode;

  function setEdition(mode) {
    win.clearTimeout(editionTimer);
    editionMode = mode;
    editions.setAttribute('aria-expanded', String(Boolean(mode)));
    choices.hidden = !mode;
  }

  function cancelLeave() {
    win.clearTimeout(leaveTimer);
    leaveTimer = undefined;
  }

  function show(next, restoreFocus) {
    cancelLeave();
    state = next;
    toggle.setAttribute('aria-expanded', String(next !== 'closed'));
    book.setAttribute('aria-expanded', String(next === 'chapters'));
    // Hiding the focused control first can fire focusout with no relatedTarget.
    restoreFocus?.focus({ preventScroll: true });
    setEdition(null);
    chapters.hidden = next !== 'chapters';
    actions.hidden = next === 'closed';
  }

  function focusFirstChapterControl() {
    // Bookmarks can change between openings. Try controls in DOM order and
    // let native focus skip anything hidden by CSS, including an ancestor.
    for (const control of chapters.querySelectorAll('button:enabled, a[href]')) {
      if (control.closest('[hidden], [inert], [aria-hidden="true"], [aria-disabled="true"]')) continue;
      control.focus();
      if (doc.activeElement === control) return;
    }
  }

  const close = () => show('closed');
  close();

  // Crossing from the icon to the panel on the left counts as one visit.
  for (const part of [editions, choices]) {
    part.addEventListener('pointerenter', ({ pointerType }) => {
      if (pointerType !== 'mouse' || actions.hidden || state === 'chapters') return;
      cancelLeave();
      if (editionMode !== 'pinned') setEdition('preview');
    }, options);
    part.addEventListener('pointerleave', ({ pointerType, relatedTarget }) => {
      if (pointerType !== 'mouse' || editionMode !== 'preview' ||
          editions.contains(relatedTarget) || choices.contains(relatedTarget)) return;
      win.clearTimeout(editionTimer);
      editionTimer = win.setTimeout(() => {
        if (!choices.contains(doc.activeElement)) setEdition(null);
      }, 200);
    }, options);
  }

  root.addEventListener('pointerenter', ({ pointerType }) => {
    if (pointerType !== 'mouse') return;
    cancelLeave();
    if (state === 'closed' && !isPlaying()) show('preview');
  }, options);

  root.addEventListener('pointerleave', ({ pointerType, relatedTarget }) => {
    if (pointerType !== 'mouse' || root.contains(relatedTarget) || state !== 'preview') return;
    cancelLeave();
    leaveTimer = win.setTimeout(() => {
      leaveTimer = undefined;
      // A mouse click that collapsed the menu can leave focus on the toggle.
      const active = doc.activeElement;
      if (actions.contains(active) || (active === toggle && toggle.matches(':focus-visible'))) return;
      close();
    }, 160);
  }, options);

  // Native click covers mouse, tap, Enter, Space and assistive activation.
  // In particular, the focusin preceding a click must not pin a preview.
  root.addEventListener('click', ({ target, detail }) => {
    if (toggle.contains(target)) {
      if (isPlaying()) return pause();
      if (state === 'pinned' || state === 'chapters') return close();
      show('pinned');
      if (detail === 0) root.querySelector('[data-play]').focus();
    } else if (editions.contains(target)) {
      const open = editionMode !== 'pinned';
      show('pinned');
      if (open) {
        setEdition('pinned');
        if (detail === 0) cut.focus({ preventScroll: true });
      }
    } else if (book.contains(target)) {
      if (state === 'chapters') return show('pinned');
      show('chapters');
      if (detail === 0) focusFirstChapterControl();
    } else if (chapters.contains(target)) {
      if (target.closest('button[data-jump]')) show('closed', toggle);
      else if (target.closest('a[href]')) close(); // Leave navigation to the link.
    } else if (state === 'preview' && actions.contains(target) && !choices.contains(target)) {
      show('pinned');
    }
  }, options);

  root.addEventListener('keydown', event => {
    if (event.defaultPrevented || state === 'closed') return;
    if (event.key === 'ArrowLeft' && editions.contains(event.target)) {
      event.preventDefault();
      show('pinned');
      setEdition('pinned');
      cut.focus({ preventScroll: true });
      return;
    }
    if (event.key !== 'Escape' && !(event.key === 'ArrowRight' && editionMode)) return;
    event.preventDefault();
    event.stopPropagation();
    if (editionMode) show('pinned', editions);
    else if (state === 'chapters') show('pinned', book);
    else show('closed', toggle);
  }, options);

  root.addEventListener('focusout', event => {
    if (!root.contains(event.relatedTarget)) close();
    else if (editionMode && !choices.contains(event.relatedTarget) && !editions.contains(event.relatedTarget)) setEdition(null);
  }, options);

  doc.addEventListener('pointerdown', event => {
    if (!root.contains(event.target)) close();
  }, { ...options, capture: true });

  return {
    close,
    dispose() {
      listeners.abort();
      close();
    },
  };
}
