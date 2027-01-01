import test from 'node:test';
import assert from 'node:assert/strict';
import { getEventListeners } from 'node:events';
import { connectMenu } from './menu.mjs';

// Node's EventTarget handles cancellation and AbortSignal, but not DOM bubbling.
function send(target, type, props = {}) {
  const event = Object.assign(new Event(type, { cancelable: true }), props);
  Object.defineProperty(event, 'target', { value: target });
  for (let node = target; node; node = node.parent) {
    node.dispatchEvent(event);
    if (event.cancelBubble) break;
  }
  return event;
}

function keyboard(button, key = 'Enter') {
  button.focus();
  assert.equal(send(button, 'keydown', { key }).defaultPrevented, false);
  return send(button, 'click', { detail: 0 }); // native button activation
}

function pointer(button, pointerType = 'mouse') {
  send(button, 'pointerdown', { pointerType });
  button.focus();
  button.focusVisible = false;
  send(button, 'pointerup', { pointerType });
  return send(button, 'click', { detail: 1, pointerType });
}

function fixture(bookmarks = true) {
  const doc = new EventTarget();
  const timers = new Set();
  doc.defaultView = {
    setTimeout(fn, ms) {
      assert.ok(ms > 0 && ms < 1000);
      timers.add(fn);
      return fn;
    },
    clearTimeout: fn => timers.delete(fn),
  };
  function flush() {
    for (const fn of [...timers]) {
      timers.delete(fn);
      fn();
    }
  }

  function focus(next) {
    const previous = doc.activeElement;
    if (previous === next) return;
    doc.activeElement = next;
    if (previous) send(previous, 'focusout', { relatedTarget: next });
    if (next) send(next, 'focusin', { relatedTarget: previous });
  }

  // Only the selectors used by the disclosure; create nodes in document order.
  const nodes = [];
  class Element extends EventTarget {
    constructor(parent, tag, marker = '') {
      super();
      Object.assign(this, { parent, tag, marker, ownerDocument: doc });
      nodes.push(this);
    }
    contains(node) {
      for (; node; node = node.parent) if (node === this) return true;
      return false;
    }
    matches(selector) {
      return selector.split(/, */).some(s => {
        if (s === '[hidden]') return this.hidden;
        if (s === ':focus-visible') return this.focusVisible;
        if (s === 'button:enabled') return this.tag === 'button' && !this.disabled;
        return [this.tag, this.marker, this.tag + this.marker].includes(s);
      });
    }
    closest(selector) {
      return this.matches(selector) ? this : this.parent.closest?.(selector);
    }
    querySelectorAll(selector) {
      return nodes.filter(n => n !== this && this.contains(n) && n.matches(selector));
    }
    querySelector(selector) { return this.querySelectorAll(selector)[0]; }
    setAttribute(key, value) { this[key] = value; }
    get hidden() { return this.isHidden; }
    set hidden(value) {
      this.isHidden = value;
      if (value && this.contains(doc.activeElement)) focus(null);
    }
    focus(options) {
      if (this.disabled || this.closest('[hidden], [inert], .css-hidden')) return;
      this.focusOptions = options;
      this.focusVisible = true;
      focus(this);
    }
  }

  const outside = new Element(doc, 'button');
  const root = new Element(doc, 'aside');
  const toggle = new Element(root, 'button', '[data-toggle]');
  const actions = new Element(root, 'div', '[data-actions]');
  const play = new Element(actions, 'button', '[data-play]');
  const book = new Element(actions, 'button', '[data-book]');
  const languages = new Element(actions, 'button', '[data-languages]');
  const languageOptions = new Element(actions, 'div', '[data-languages-options]');
  const language = new Element(languageOptions, 'a', '[data-language]');
  const editions = new Element(actions, 'button', '[data-editions]');
  const options = new Element(actions, 'div', '[data-options]');
  const edition = new Element(options, 'button', '[data-edition]');
  const chapters = new Element(root, 'nav', '[data-chapters]');
  const save = bookmarks && new Element(chapters, 'button', '[data-save]');
  const list = new Element(chapters, 'ul');
  const jump = bookmarks && new Element(list, 'button', '[data-jump]');
  const remove = bookmarks && new Element(list, 'button', '[data-remove]');
  const link = new Element(chapters, 'a[href]');
  const last = new Element(chapters, 'a[href]');
  const host = { playing: false, pauses: 0 };
  const menu = connectMenu(root, {
    isPlaying: () => host.playing,
    pause() { host.pauses++; host.playing = false; },
  });
  function check(open, nested = false) {
    assert.equal(actions.hidden, !open);
    assert.equal(chapters.hidden, !nested);
    assert.equal(toggle['aria-expanded'], String(open));
    assert.equal(book['aria-expanded'], String(nested));
  }
  const enter = (pointerType = 'mouse') => send(root, 'pointerenter', { pointerType });
  const leave = (pointerType = 'mouse') => send(root, 'pointerleave', { pointerType });
  return { doc, Element, root, toggle, play, languages, languageOptions, language, editions, options, edition, book, save, list, jump, remove,
    link, last, outside, host, menu, check, enter, leave, timers, flush };
}

test('the globe and edition picker share one panel slot and restore keyboard focus', () => {
  const {doc,toggle,languages,languageOptions,language,editions,options,flush} = fixture();
  keyboard(toggle);
  send(languages, 'pointerenter', {pointerType:'mouse'});
  assert.equal(languageOptions.hidden, false);
  send(languages, 'pointerleave', {pointerType:'mouse',relatedTarget:editions});
  send(editions, 'pointerenter', {pointerType:'mouse'});
  flush();
  assert.equal(languageOptions.hidden, true);
  assert.equal(options.hidden, false);
  keyboard(languages);
  assert.equal(options.hidden, true);
  assert.equal(doc.activeElement, language);
  send(language,'keydown',{key:'Escape'});
  assert.equal(doc.activeElement, languages);
  assert.equal(languageOptions.hidden, true);
  pointer(languages,'touch');
  assert.equal(languages['aria-expanded'], 'true');
  pointer(editions,'touch');
  assert.equal(languageOptions.hidden, true);
  assert.equal(options.hidden, false);
});

test('keyboard opens each level; Tab stays native and Escape restores one level at a time', () => {
  const { doc, toggle, play, book, save, last, check } = fixture();
  check(false);
  keyboard(toggle, ' ');
  check(true);
  assert.equal(doc.activeElement, play);
  assert.equal(send(play, 'keydown', { key: 'Tab' }).defaultPrevented, false);
  keyboard(book);
  check(true, true);
  assert.equal(doc.activeElement, save);
  last.focus();
  assert.ok(send(last, 'keydown', { key: 'Escape' }).defaultPrevented);
  check(true);
  assert.equal(doc.activeElement, book);
  send(book, 'keydown', { key: 'Escape' });
  check(false);
  assert.equal(doc.activeElement, toggle);
  assert.equal(send(toggle, 'keydown', { key: 'Escape' }).defaultPrevented, false);
});

test('book follows current DOM order, skipping unavailable controls and hidden subtrees', () => {
  const { doc, toggle, book, save, list, jump, remove, link, last } = fixture();
  keyboard(toggle);
  save.disabled = true;
  keyboard(book);
  assert.equal(doc.activeElement, jump);
  keyboard(book); // collapse
  jump.hidden = true;
  keyboard(book);
  assert.equal(doc.activeElement, remove);
  keyboard(book);
  list.marker = '.css-hidden';
  keyboard(book);
  assert.equal(doc.activeElement, link);
  keyboard(book);
  list.hidden = true;
  link.marker = '[aria-disabled="true"]';
  keyboard(book);
  assert.equal(doc.activeElement, last);
  keyboard(book);
  last.hidden = true;
  keyboard(book);
  assert.equal(doc.activeElement, book); // nothing available, Tab can still leave
});

test('anchor-only panel still focuses the first link; link activation keeps its default', () => {
  const { doc, Element, toggle, book, link, check } = fixture(false);
  keyboard(toggle);
  keyboard(book);
  assert.equal(doc.activeElement, link);
  const click = send(new Element(link, 'span'), 'click', { detail: 1 });
  assert.equal(click.defaultPrevented, false);
  check(false);
});

test('save and remove stay open; bookmark jumps restore toggle without scrolling', () => {
  const { doc, Element, toggle, book, save, remove, jump, check } = fixture();
  keyboard(toggle);
  keyboard(book);
  keyboard(save, ' ');
  check(true, true);
  assert.equal(doc.activeElement, save);
  keyboard(remove);
  check(true, true);
  assert.equal(doc.activeElement, remove);
  assert.equal(keyboard(jump).defaultPrevented, false);
  check(false);
  assert.equal(doc.activeElement, toggle);
  assert.equal(toggle.focusOptions.preventScroll, true);
  pointer(toggle);
  pointer(book);
  assert.equal(doc.activeElement, book);
  pointer(remove, 'touch');
  check(true, true);
  send(new Element(jump, 'svg'), 'click', { detail: 1 });
  check(false);
  assert.equal(doc.activeElement, toggle);
  assert.equal(toggle.focusOptions.preventScroll, true);
});

test('mouse preview bridges the gap, pins on click and ignores leftover pointer focus', () => {
  const { doc, outside, toggle, enter, leave, timers, flush, check } = fixture();
  outside.focus();
  enter();
  check(true);
  assert.equal(doc.activeElement, outside);
  leave();
  check(true);
  assert.equal(timers.size, 1);
  enter();
  flush();
  check(true);
  pointer(toggle);
  leave();
  flush();
  check(true);
  pointer(toggle);
  check(false);
  enter();
  check(true);
  leave();
  flush();
  check(false);
});

test('touch and pen do not preview; one tap pins even during a mouse leave delay', () => {
  const { toggle, enter, leave, timers, flush, check } = fixture();
  enter('touch');
  enter('pen');
  check(false);
  enter();
  leave();
  enter('touch');
  pointer(toggle, 'touch');
  leave('touch');
  assert.equal(timers.size, 0);
  flush();
  check(true);
  pointer(toggle, 'touch');
  check(false);
  pointer(toggle, 'touch');
  check(true);
});

test('keyboard can take over a preview; leaving by Tab or outside press closes both', () => {
  const { doc, toggle, play, book, outside, enter, leave, flush, check } = fixture();
  enter();
  leave();
  toggle.focus();
  flush();
  check(true);
  enter();
  play.focus();
  leave();
  flush();
  check(true);
  keyboard(toggle);
  assert.equal(doc.activeElement, play);
  keyboard(book);
  check(true, true);
  outside.focus();
  check(false);
  assert.equal(doc.activeElement, outside);
  pointer(toggle);
  pointer(book);
  send(outside, 'pointerdown', { pointerType: 'touch' });
  check(false);
});

test('the edition branch previews, pins on tap and returns focus before closing the toolbar', () => {
  const { doc, toggle, editions, options, edition, book, enter, flush, check } = fixture();
  enter();
  send(editions, 'pointerenter', { pointerType: 'mouse' });
  assert.equal(options.hidden, false);
  send(editions, 'pointerleave', { pointerType: 'mouse', relatedTarget: options });
  flush();
  assert.equal(options.hidden, false);
  pointer(editions, 'touch');
  pointer(book);
  check(true, true);
  assert.equal(options.hidden, true);
  pointer(editions, 'touch');
  check(true);
  assert.equal(editions['aria-expanded'], 'true');
  send(editions, 'keydown', { key: 'ArrowLeft' });
  assert.equal(doc.activeElement, edition);
  send(edition, 'keydown', { key: 'Escape' });
  assert.equal(options.hidden, true);
  assert.equal(doc.activeElement, editions);
  send(editions, 'keydown', { key: 'Escape' });
  assert.equal(doc.activeElement, toggle);
  check(false);
});

test('playback stays host-owned; the toggle only pauses while playing', () => {
  const { host, menu, toggle, editions: branch, edition, play, enter, check } = fixture();
  let editions = 0;
  edition.addEventListener('click', () => editions++);
  play.addEventListener('click', () => { host.playing = true; menu.close(); });
  enter();
  pointer(branch);
  pointer(edition);
  assert.equal(editions, 1);
  pointer(play);
  check(false);
  enter();
  check(false);
  pointer(toggle);
  assert.equal(host.pauses, 1);
  check(false);
  pointer(toggle);
  check(true);
});

test('close and dispose cancel pending work; disposal removes root and document listeners', () => {
  const { menu, doc, root, toggle, timers, enter, leave, flush, check } = fixture();
  enter();
  leave();
  menu.close();
  assert.equal(timers.size, 0);
  enter();
  leave();
  assert.equal(timers.size, 1);
  menu.dispose();
  menu.dispose();
  assert.equal(timers.size, 0);
  assert.equal(getEventListeners(doc, 'pointerdown').length, 0);
  for (const type of ['pointerenter', 'pointerleave', 'keydown', 'click', 'focusout']) {
    assert.equal(getEventListeners(root, type).length, 0);
  }
  enter();
  pointer(toggle);
  flush();
  check(false);
});
