import assert from 'node:assert/strict';
import test from 'node:test';
import { capture, restore } from './place.mjs';
import { splitSources } from './sources.mjs';

function footer(top, height) {
  return Object.freeze({ id: 'sources', top, height, extra: false });
}

function item(id, top, extra = false) {
  return Object.freeze({ id, top, extra });
}

const shortFooter = footer(800.25, 700.5);
const shortItems = Object.freeze([
  item('cite:a', 840.75),
  item('cite:b', 1000.75),
  item('cite:c', 1200.75),
]);
const short = splitSources(shortFooter, shortItems);
const expanded = splitSources(footer(1600.5, 1700.25), [
  item('cite:intro', 1620.5, true),
  item('cite:a', 1700.5),
  item('cite:note', 1800.5, true),
  item('cite:detail', 1900.5, true),
  item('cite:b', 2100.5),
  item('cite:c', 2500.5),
]);
const shortMax = 1500.75 - 400;
const expandedMax = 3300.75 - 568;

test('fresh rows partition the measured footer without changing host IDs or pixels', () => {
  assert.deepEqual(short, [
    { ...shortFooter, height: 40.5 },
    { ...shortItems[0], height: 160 },
    { ...shortItems[1], height: 200 },
    { ...shortItems[2], height: 300 },
  ]);
  assert.equal(capture(short, 820.5).id, 'sources');
  assert.equal(capture(short, 840.75).id, 'cite:a');
});

test('one eighth through a citation survives a move and a doubling of its height', () => {
  const mark = capture(short, 1025.75, shortMax);
  assert.deepEqual(mark, { id: 'cite:b', fraction: 0.125, fallback: 'cite:a' });
  const y = restore(expanded, mark, expandedMax);
  assert.equal(y, 2150.5);
  assert.equal(restore(short, capture(expanded, y, expandedMax), shortMax), 1025.75);
});

test('missing citations skip consecutive extras or fall back to the sources heading', () => {
  const detail = capture(expanded, 2000.5, expandedMax);
  assert.deepEqual(detail, { id: 'cite:detail', fraction: 0.5, fallback: 'cite:a' });
  assert.equal(restore(short, detail, shortMax), 840.75);
  const intro = capture(expanded, 1660.5, expandedMax);
  assert.equal(intro.fallback, 'sources');
  assert.equal(restore(short, intro, shortMax), shortFooter.top);
});

test('the final citation anchors the bottom even when the viewport starts above it', () => {
  assert.equal(capture(short, shortMax).id, 'cite:b');
  const end = capture(short, shortMax, shortMax);
  assert.deepEqual(end, { id: 'cite:c', fraction: 1, fallback: 'cite:b' });
  assert.equal(restore(expanded, end, expandedMax), expandedMax);
  assert.equal(restore(short, capture(expanded, expandedMax, expandedMax), shortMax), shortMax);
});

test('coincident tops preserve order, zero heights and shared fallback targets', () => {
  const rows = splitSources(footer(100, 50), [
    item('cite:a', 100), item('cite:note', 100, true), item('cite:b', 150),
  ]);
  assert.deepEqual(rows.map(row => row.height), [0, 0, 50, 0]);
  assert.deepEqual(capture(rows, 100), { id: 'cite:note', fraction: 0, fallback: 'cite:a' });
  assert.equal(capture(rows, 150).id, 'cite:b');
});

test('empty, malformed or out-of-order input leaves no partial split', () => {
  const first = shortItems[0];
  for (const items of [
    [], null, [null], [item('cite:b', 800)], [first, item('cite:b', 1501)],
    [first, item('cite:b', 840.5)], [first, item('cite:b', NaN)],
    [first, item('cite:b', '900')], [first, item('cite:a', 900)],
    [item('sources', 900)], [item(' ', 900)],
  ]) {
    const rows = splitSources(shortFooter, items);
    assert.deepEqual(rows, [shortFooter]);
    assert.notEqual(rows[0], shortFooter);
  }
  for (const invalid of [footer(NaN, 500), footer(800, -1), footer(800, Infinity)]) {
    assert.deepEqual(splitSources(invalid, shortItems), [invalid]);
  }
});
