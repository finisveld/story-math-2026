import assert from 'node:assert/strict';
import test from 'node:test';
import { capture, restore } from './place.mjs';

function row(id, top, height, extra = false) {
  return Object.freeze({ id, top, height, extra });
}

const short = Object.freeze([
  row('opening', 0, 100.25),
  row('market', 100.25, 240.5),
  row('footer', 340.75, 50.5),
]);
const expanded = Object.freeze([
  row('opening', 0, 120.5),
  row('insert', 120.5, 140.75, true),
  row('market', 261.25, 401.5),
  row('bridge', 662.75, 30, true),
  row('aside', 692.75, 80.5, true),
  row('footer', 773.25, 160.25),
]);

test('entry includes the 0.55px boundary without shifting fractional progress', () => {
  const entry = { id: 'market', fraction: 0, fallback: 'opening' };
  assert.equal(capture(short, 99.699).id, 'opening');
  assert.deepEqual(capture(short, 99.7), entry);
  assert.deepEqual(capture(short, 100.25), entry);
  assert.equal(capture(short, 100.5).fraction, 0.25 / 240.5);
});

test('coincident tops enter the last scene in reading order', () => {
  const rows = [
    row('one', 0, 80),
    row('two', 80, 0),
    row('three', 80, 0, true),
    row('four', 80, 50, true),
  ];
  assert.deepEqual(capture(rows, 80), { id: 'four', fraction: 0, fallback: 'two' });
  assert.equal(capture(rows.slice(0, 3), 80).fraction, 0);
});

test('shared progress round trips through both layouts without pixel rounding', () => {
  const mark = Object.freeze(capture(short, 190.4375));
  assert.deepEqual(mark, { id: 'market', fraction: 0.375, fallback: 'opening' });
  const y = restore(expanded, mark, 800);
  assert.equal(y, 411.8125);
  const back = capture(expanded, y);
  assert.deepEqual(back, mark);
  assert.equal(restore(short, back, 300), 190.4375);
});

test('a saved extra skips other extras and reopens at the shared start only if missing', () => {
  const saved = JSON.parse(JSON.stringify(capture(expanded, 733)));
  assert.deepEqual(saved, { id: 'aside', fraction: 0.5, fallback: 'market' });
  assert.equal(restore(short, saved, 300), 100.25);
  assert.equal(restore(short, saved, 80.5), 80.5);
  const revised = [row('market', 0, 60), row('aside', 60, 300, true)];
  assert.equal(restore(revised, saved, 320), 210);
});

test('before any shared scene, use the first shared id or null if there is none', () => {
  const extras = [row('preface', 10, 20, true), row('note', 30, 20, true)];
  const rows = [...extras, row('first', 50, 80)];
  assert.deepEqual(capture(rows, -5), { id: 'preface', fraction: 0, fallback: 'first' });
  assert.equal(capture(rows, 50).fallback, 'first');
  assert.deepEqual(capture(extras, 70), { id: 'note', fraction: 1, fallback: null });
  assert.equal(restore(short, capture(extras, 40), 300), null);
});

test('a scene growing taller than the viewport uses its entire height', () => {
  const before = [row('story', 0, 400), row('credits', 400, 900)];
  const after = [row('story', 0, 1840.5), row('credits', 1840.5, 900)];
  const mark = capture(before, 300);
  const y = restore(after, mark, 2740.5 - 600);
  assert.equal(y, 1380.375);
  assert.deepEqual(capture(after, y), mark);
});

test('resizing at the final footer clamps to the new document bottom', () => {
  const before = [row('body', 0, 1280.5), row('footer', 1280.5, 400.5)];
  const mark = capture(before, 1681 - 200.25);
  assert.deepEqual(mark, { id: 'footer', fraction: 0.5, fallback: 'body' });
  const after = [row('body', 0, 920.75), row('footer', 920.75, 240)];
  assert.equal(restore(after, mark, 1160.75 - 480), 680.75);
  assert.equal(restore(after, mark, 0), 0);
});

test('opting in keeps a finished sources section at the bottom after reflow', () => {
  const desktop = [row('body', 0, 1200), row('sources', 1200, 2158)];
  const mobile = [row('body', 0, 1800), row('sources', 1800, 2826)];
  const desktopMax = 1200 + 2158 - 820;
  const mobileMax = 1800 + 2826 - 568;

  const ordinary = capture(desktop, desktopMax);
  assert.equal(ordinary.fraction, 1338 / 2158);
  assert.equal(Math.round(mobileMax - restore(mobile, ordinary, mobileMax)), 506);

  const finished = capture(desktop, desktopMax, desktopMax);
  assert.deepEqual(finished, { id: 'sources', fraction: 1, fallback: 'body' });
  assert.equal(restore(mobile, finished, mobileMax), mobileMax);
  const back = capture(mobile, mobileMax, mobileMax);
  assert.deepEqual(back, finished);
  assert.equal(restore(desktop, back, desktopMax), desktopMax);
});

test('bottom includes 0.55px of rounding and overscroll, not nearby progress', () => {
  const max = 820;
  const end = { id: 'footer', fraction: 1, fallback: 'market' };
  assert.deepEqual(capture(expanded, max - 0.55, max), end);
  assert.deepEqual(capture(expanded, max + 12, max), end);
  for (const y of [max - 0.551, 411.8125, -12]) {
    assert.deepEqual(capture(expanded, y, max), capture(expanded, y));
  }
});

test('a zero or invalid scroll range does not mark the document complete', () => {
  assert.deepEqual(capture(short, 0, 0), { id: 'opening', fraction: 0, fallback: 'opening' });
  for (const max of [0, -1, NaN, Infinity, '20']) {
    assert.deepEqual(capture(short, 20, max), capture(short, 20));
  }
});

test('a short footer anchors the end even when the viewport starts in the opening', () => {
  const shortMax = 391.25 - 300;
  const expandedMax = 933.5 - 100;
  assert.equal(capture(short, shortMax).id, 'opening');
  const mark = capture(short, shortMax, shortMax);
  assert.deepEqual(mark, { id: 'footer', fraction: 1, fallback: 'market' });
  assert.equal(restore(expanded, mark, expandedMax), expandedMax);
  const back = capture(expanded, expandedMax, expandedMax);
  assert.equal(restore(short, back, shortMax), shortMax);
});

test('a completed final extra still follows its ID or its shared fallback', () => {
  const withoutFooter = expanded.slice(0, -1);
  const max = 773.25 - 200;
  const mark = capture(withoutFooter, max, max);
  assert.deepEqual(mark, { id: 'aside', fraction: 1, fallback: 'market' });
  assert.equal(restore(expanded, mark, 830), 773.25);
  assert.equal(restore(short, mark, 300), 100.25);
});

test('empty layouts and unusable bookmarks do not invent a position', () => {
  assert.equal(capture([], 0), null);
  assert.equal(restore([], capture(short, 10), 10), null);
  for (const mark of [null, {}, { id: ' ', fallback: 'market' },
    { id: 'market', fraction: NaN }, { id: 'market', fraction: '0.5' },
    { id: 'gone', fraction: 0.5, fallback: 'also-gone' },
    { id: 'gone', fraction: 0.5, fallback: 'insert' }]) {
    assert.equal(restore(expanded, mark, 800), null);
  }
});

test('finite out-of-range progress stays within the matched scene', () => {
  assert.equal(restore(short, { id: 'market', fraction: -1 }, 360), 100.25);
  assert.equal(restore(short, { id: 'market', fraction: 2 }, 360), 340.75);
});
