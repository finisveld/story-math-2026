import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import test from 'node:test';
import { connectResults } from './results.mjs';

function setup(hidden = [false, false, false]) {
  const events = new EventEmitter();
  let actions = [];
  function control(name, attributes = {}) {
    return Object.freeze({
      name, ...attributes,
      focus(options) { actions.push(['focus', name, options]); },
      scrollIntoView(options) { actions.push(['scroll', name, options]); },
    });
  }
  const search = control('search');
  const select = control('select');
  const links = hidden.map((_, i) => control(`link${i}`, { href: `#row${i}`, tabIndex: 0 }));
  const rows = links.map((link, i) => ({
    hidden: hidden[i],
    querySelector(selector) { return selector === 'a' ? link : null; },
  }));
  const dialog = {
    querySelector(selector) { return selector === 'input[type="search"]' ? search : null; },
    querySelectorAll(selector) { return selector === 'ul li' ? rows : []; },
    addEventListener: events.on.bind(events),
    removeEventListener: events.off.bind(events),
  };
  const teardown = connectResults(dialog);

  // Simulate events arriving at the dialog with their original target.
  function fire(type, target, props = {}) {
    actions = [];
    events.emit(type, {
      type, target, ...props,
      preventDefault() { actions.push('cancel'); },
    });
    return actions;
  }
  function press(target, key, props) {
    return fire('keydown', target, { key, ...props });
  }
  function move(from, key, to) {
    assert.deepEqual(press(from, key), [
      'cancel',
      ['focus', to.name, { preventScroll: true }],
      ['scroll', to.name, { block: 'nearest', inline: 'nearest', behavior: 'instant' }],
    ], `${from.name} ${key}`);
  }
  return { search, select, rows, links, events, fire, press, move, teardown };
}

test('arrows and Home/End skip hidden rows without wrapping or canceling no-ops', () => {
  const { search, links, move, press } = setup([true, false, true, false, false, true]);
  const [, first, , middle, last] = links;
  move(search, 'ArrowDown', first);
  move(first, 'ArrowDown', middle);
  move(middle, 'ArrowUp', first);
  move(first, 'ArrowUp', search);
  move(first, 'End', last);
  assert.deepEqual(press(last, 'ArrowDown'), []);
  assert.deepEqual(press(last, 'End'), []);
  move(last, 'Home', first);
  assert.deepEqual(press(first, 'Home'), []);
});

test('each keystroke uses the current filter, including newly revealed links', () => {
  const { search, rows, links, move, press } = setup([false, false, true]);
  move(search, 'ArrowDown', links[0]);
  rows[1].hidden = true;
  rows[2].hidden = false;
  move(links[0], 'ArrowDown', links[2]);
  rows[0].hidden = true;
  rows[1].hidden = false;
  move(links[2], 'ArrowUp', links[1]);
  move(links[1], 'ArrowUp', search);
  move(search, 'ArrowDown', links[1]);
  assert.deepEqual(press(links[0], 'ArrowDown'), []);
});

test('empty and fully filtered lists do not consume navigation', () => {
  for (const hidden of [[], [true, true]]) {
    const { search, links, press } = setup(hidden);
    assert.deepEqual(press(search, 'ArrowDown'), []);
    for (const link of links) assert.deepEqual(press(link, 'ArrowUp'), []);
  }
});

test('native keys, modifiers, select, unrelated links and canceled events are untouched', () => {
  const { search, select, links, press } = setup();
  for (const key of ['Tab', 'Enter', ' ', 'Escape', 'ArrowLeft', 'ArrowRight']) {
    assert.deepEqual(press(search, key), []);
    assert.deepEqual(press(links[1], key), []);
  }
  for (const key of ['ArrowUp', 'Home', 'End']) assert.deepEqual(press(search, key), []);
  for (const key of ['ArrowDown', 'ArrowUp', 'Home', 'End']) {
    assert.deepEqual(press(select, key), []);
    assert.deepEqual(press({ href: '#other' }, key), []);
  }
  for (const flag of ['shiftKey', 'altKey', 'ctrlKey', 'metaKey', 'defaultPrevented']) {
    assert.deepEqual(press(search, 'ArrowDown', { [flag]: true }), []);
    assert.deepEqual(press(links[1], 'Home', { [flag]: true }), []);
  }
});

test('IME intervals, flagged keys and legacy composition keydowns stay native', () => {
  const { search, links, fire, press, move } = setup();
  assert.deepEqual(fire('compositionstart', search), []);
  assert.deepEqual(press(search, 'ArrowDown', { isComposing: false }), []);
  assert.deepEqual(fire('compositionend', search), []);
  assert.deepEqual(press(search, 'ArrowDown', { isComposing: true }), []);
  assert.deepEqual(press(search, 'ArrowDown', { keyCode: 229 }), []);
  move(search, 'ArrowDown', links[0]);
});

test('teardown removes all delegated listeners', () => {
  const { events, search, links, press, teardown } = setup();
  assert.equal(events.listenerCount('keydown'), 1);
  teardown();
  teardown();
  assert.deepEqual(events.eventNames(), []);
  assert.deepEqual(press(search, 'ArrowDown'), []);
  assert.deepEqual(press(links[1], 'ArrowUp'), []);
});
