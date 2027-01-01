import assert from 'node:assert/strict';
import { getEventListeners } from 'node:events';
import test from 'node:test';
import { connectFilter } from './filter.mjs';

class Control extends EventTarget {
  value = '';
  fire(type, props = {}) {
    this.dispatchEvent(Object.assign(new Event(type), props));
  }
}

function setup() {
  const input = new Control();
  const select = new Control();
  const stats = { reads: 0, writes: 0 };
  function row(id, title, group, count) {
    const text = { i: ` ${id} `, a: title };
    let hidden = false;
    return {
      dataset: { group, count: String(count) },
      querySelector(tag) {
        return { get textContent() { stats.reads++; return text[tag]; } };
      },
      get hidden() { return hidden; },
      set hidden(value) { stats.writes++; hidden = value; },
    };
  }
  const rows = [
    row('007', '東京 Café', 'A', 3),
    row('121', '東京 Tea', 'B', 5),
    row('042', 'Paris Café', 'A', 7),
  ];
  const dialog = {
    scrollTop: 80,
    querySelector(selector) { return { 'input[type="search"]': input, select }[selector]; },
    querySelectorAll(selector) { return selector === 'ul li' ? rows : []; },
  };
  const reports = [];
  const filter = connectFilter(dialog, result => reports.push(result));
  const hidden = () => rows.map(row => row.hidden);
  return { ...filter, input, select, dialog, reports, hidden, stats };
}

test('query and section intersect; count records, snapshot text and only write changed flags', () => {
  const { refresh, input, select, reports, hidden, stats } = setup();
  refresh();
  assert.deepEqual(stats, { reads: 6, writes: 0 });
  select.value = 'A';
  select.fire('change');
  assert.deepEqual(hidden(), [false, true, false]);
  input.value = '東京';
  input.fire('input');
  assert.deepEqual(hidden(), [false, true, true]);
  input.value = '＃１２１';
  input.fire('input');
  assert.deepEqual(hidden(), [true, true, true]);
  select.value = '';
  select.fire('change');
  assert.deepEqual(hidden(), [true, false, true]);
  assert.deepEqual(reports, [
    { groups: 3, total: 15 }, { groups: 2, total: 10 }, { groups: 1, total: 3 },
    { groups: 0, total: 0 }, { groups: 1, total: 5 },
  ]);
  assert.deepEqual(stats, { reads: 6, writes: 4 });
});

test('IME commits once; duplicates preserve scroll, reopening always renders', () => {
  const { refresh, input, dialog, reports, stats } = setup();
  refresh();
  dialog.scrollTop = 60;
  input.fire('compositionstart');
  input.value = 'to';
  input.fire('input', { isComposing: true });
  input.value = '東京';
  input.fire('input');
  input.fire('search');
  assert.equal(reports.length, 1);
  assert.equal(dialog.scrollTop, 60);
  assert.equal(stats.writes, 0);

  input.fire('compositionend');
  assert.equal(dialog.scrollTop, 0);
  assert.deepEqual(reports[1], { groups: 2, total: 8 });
  dialog.scrollTop = 30;
  input.fire('input');
  input.fire('search');
  assert.equal(reports.length, 2);
  assert.equal(dialog.scrollTop, 30);
  refresh();
  assert.equal(reports.length, 3);
  assert.deepEqual(reports[2], reports[1]);
  assert.equal(dialog.scrollTop, 0);
  assert.deepEqual(stats, { reads: 6, writes: 1 });
});

test('group change and refresh during composition use the previous committed query', () => {
  const { refresh, input, select, reports } = setup();
  input.value = 'cafe';
  refresh();
  input.fire('compositionstart');
  input.value = '東京';
  input.fire('input');
  select.value = 'B';
  select.fire('change');
  refresh();
  input.fire('compositionend');
  input.fire('input');
  assert.deepEqual(reports, [
    { groups: 2, total: 10 }, { groups: 0, total: 0 },
    { groups: 0, total: 0 }, { groups: 1, total: 5 },
  ]);
});

test('standalone isComposing, normal edits and native search clears', () => {
  const { refresh, input, reports } = setup();
  refresh();
  input.value = 'uncommitted';
  input.fire('input', { isComposing: true });
  input.fire('search');
  assert.equal(reports.length, 1);
  refresh();
  input.value = 'tea';
  input.fire('input');
  input.value = '';
  input.fire('search');
  input.fire('input');
  assert.deepEqual(reports, [
    { groups: 3, total: 15 }, { groups: 3, total: 15 },
    { groups: 1, total: 5 }, { groups: 3, total: 15 },
  ]);
});

test('dispose detaches all listeners and makes refresh inert', () => {
  const { dispose, refresh, input, select, reports } = setup();
  refresh();
  dispose();
  dispose();
  for (const type of ['input', 'search', 'compositionstart', 'compositionend']) {
    assert.equal(getEventListeners(input, type).length, 0);
  }
  assert.equal(getEventListeners(select, 'change').length, 0);
  input.value = 'tea';
  input.fire('input');
  refresh();
  assert.equal(reports.length, 1);
});
