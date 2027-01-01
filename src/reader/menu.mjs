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
  const branches = [
    ['[data-languages]', '[data-languages-options]', '[data-language]'],
    ['[data-editions]', '[data-options]', '[data-edition]'],
  ].map(([button, panel, option]) => ({
    button: root.querySelector(button),
    panel: root.querySelector(panel),
    option: root.querySelector(option),
  }));
  const listeners = new AbortController();
  const options = { signal: listeners.signal };
  let state, leaveTimer, branchTimer, active, branchMode;

  function select(branch = null, mode = null) {
    win.clearTimeout(branchTimer);
    active = branch;
    branchMode = mode;
    for (const item of branches) {
      item.button.setAttribute('aria-expanded', String(item === active));
      item.panel.hidden = item !== active;
    }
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
    select();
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
  for (const branch of branches) {
    const {button, panel} = branch;
    for (const part of [button, panel]) {
      part.addEventListener('pointerenter', ({ pointerType }) => {
        if (pointerType !== 'mouse' || actions.hidden || state === 'chapters') return;
        cancelLeave();
        if (branchMode !== 'pinned') select(branch, 'preview');
      }, options);
      part.addEventListener('pointerleave', ({ pointerType, relatedTarget }) => {
        if (pointerType !== 'mouse' || active !== branch || branchMode !== 'preview' ||
            button.contains(relatedTarget) || panel.contains(relatedTarget)) return;
        win.clearTimeout(branchTimer);
        branchTimer = win.setTimeout(() => {
          if (!panel.contains(doc.activeElement)) select();
        }, 200);
      }, options);
    }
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
    const branch = branches.find(item => item.button.contains(target));
    if (toggle.contains(target)) {
      if (isPlaying()) return pause();
      if (state === 'pinned' || state === 'chapters') return close();
      show('pinned');
      if (detail === 0) root.querySelector('[data-play]').focus();
    } else if (branch) {
      const open = active !== branch || branchMode !== 'pinned';
      show('pinned');
      if (open) {
        select(branch, 'pinned');
        if (detail === 0) branch.option.focus({ preventScroll: true });
      }
    } else if (book.contains(target)) {
      if (state === 'chapters') return show('pinned');
      show('chapters');
      if (detail === 0) focusFirstChapterControl();
    } else if (chapters.contains(target)) {
      if (target.closest('button[data-jump]')) show('closed', toggle);
      else if (target.closest('a[href]')) close(); // Leave navigation to the link.
    } else if (state === 'preview' && actions.contains(target) && !active?.panel.contains(target)) {
      show('pinned');
    }
  }, options);

  root.addEventListener('keydown', event => {
    if (event.defaultPrevented || state === 'closed') return;
    const branch = branches.find(item => item.button.contains(event.target));
    if (event.key === 'ArrowLeft' && branch) {
      event.preventDefault();
      show('pinned');
      select(branch, 'pinned');
      branch.option.focus({ preventScroll: true });
      return;
    }
    if (event.key !== 'Escape' && !(event.key === 'ArrowRight' && active)) return;
    event.preventDefault();
    event.stopPropagation();
    if (active) show('pinned', active.button);
    else if (state === 'chapters') show('pinned', book);
    else show('closed', toggle);
  }, options);

  root.addEventListener('focusout', event => {
    if (!root.contains(event.relatedTarget)) close();
    else if (active && !active.panel.contains(event.relatedTarget) && !active.button.contains(event.relatedTarget)) select();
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
