import assert from 'node:assert/strict';
import test from 'node:test';
import { bookmarks } from './bookmarks.mjs';
import { FakeStorage, KEY, mark } from './fixtures.mjs';
import { resolveMark } from './resolve.mjs';

const longIds = Object.freeze(['opening', 'extended', 'shared', 'footer']);
const shortIds = Object.freeze(['opening', 'abridged', 'shared', 'footer']);
const resolve = value => resolveMark(value, longIds, shortIds);

test('a direct hit keeps the recorded edition and fraction in a fresh position', () => {
  for (const expected of [mark('extended', 1, 'shared', true), mark('abridged', 0),
    mark('shared', 0.25, 'opening', false), mark('shared', 0.25, 'opening', true)]) {
    const raw = Object.freeze({ ...expected, label: 'untrusted' });
    const target = resolve(raw);
    assert.deepEqual(target, expected);
    assert.notEqual(target, raw);
    target.fraction = 0.7;
    assert.deepEqual(resolve(raw), expected);
  }
});

test('a removed or opposite-edition scene needs an explicit shared fallback', () => {
  for (const long of [true, false]) {
    const opposite = long ? 'abridged' : 'extended';
    for (const id of ['removed', opposite]) {
      assert.equal(resolve(mark(id, 0.8, null, long)), null);
      const raw = Object.freeze(mark(id, 0.8, 'shared', long));
      assert.deepEqual(resolve(raw), mark('shared', 0, 'shared', long));
      assert.equal(raw.id, id);
    }
  }
});

test('unsafe fallbacks are stripped from direct hits and cannot rescue a stale id', () => {
  for (const fallback of ['extended', 'abridged', 'unknown', ' shared ', '', ' ', 4, {}, ['shared']]) {
    assert.deepEqual(resolve(mark('extended', 0.3, fallback, true)), mark('extended', 0.3, null, true));
    assert.equal(resolve(mark('removed', 0.3, fallback, true)), null);
  }
});

test('invalid progress, identity or edition cannot be repaired by guessing a target', () => {
  for (const fraction of [NaN, Infinity, -Infinity, -0.01, 1.01, '0.5', null, undefined, false]) {
    for (const id of ['shared', 'gone']) {
      assert.equal(resolve({ id, fraction, fallback: 'opening', long: true }), null);
    }
  }
  for (const invalid of [null, [], 'shared', {}, mark('', 0, 'shared'), mark(' ', 0, 'shared'),
    mark(1, 0, 'shared'), { id: 'shared', fraction: 0 }, mark('shared', 0, null, 0),
    mark('extended', 0, 'shared', 'false')]) {
    assert.equal(resolve(invalid), null);
  }
  for (const notIds of [null, 'shared', new Set(['shared']), { 0: 'shared', length: 1, includes: () => true }]) {
    assert.equal(resolveMark(mark('shared', 0, null, true), notIds, shortIds), null);
    assert.equal(resolveMark(mark('shared'), longIds, notIds), null);
  }
});

test('only array values count, not property names, inherited slots or inherited marks', () => {
  for (const key of ['__proto__', 'constructor', 'toString', 'includes', 'length', '0']) {
    assert.equal(resolve(mark(key)), null);
    assert.equal(resolve(mark('removed', 0, key)), null);
    assert.deepEqual(resolveMark(mark(key), [], [key]), mark(key));
  }

  const sparse = new Array(2);
  sparse[0] = 'shared';
  sparse.extra = 'named';
  Object.setPrototypeOf(sparse, { 1: 'inherited' });
  assert.equal(resolveMark(mark('named'), longIds, sparse), null);
  assert.equal(resolveMark(mark('inherited'), longIds, sparse), null);
  assert.equal(resolveMark(mark('gone', 0, 'inherited'), ['inherited'], sparse), null);
  assert.equal(resolve(Object.create(mark('shared'))), null);
  const raw = Object.assign(Object.create({ fallback: 'shared' }), { id: 'gone', fraction: 0.5, long: true });
  assert.equal(resolve(raw), null);
});

test('serialized marks retain their removal IDs even when two labels target the same scene', () => {
  const storage = new FakeStorage();
  const writer = bookmarks(storage, KEY);
  const direct = mark('shared', 0.6, null, true);
  const removed = mark('deleted-scene', 0.9, 'shared', true);
  const unavailable = mark('missing', 0.2, 'abridged', false);
  writer.save(direct);
  writer.save(removed);
  writer.save(unavailable);
  writer.remember(unavailable);
  const before = storage.getItem(KEY);
  const attempts = storage.attempts;

  const reader = bookmarks(storage, KEY);
  const rows = reader.list().map(raw => ({ raw, target: resolve(raw) }));
  assert.deepEqual(rows.map(row => row.target), [null, mark('shared', 0, 'shared', true), direct]);
  assert.equal(resolve(reader.last()), null);
  assert.equal(storage.attempts, attempts);
  assert.equal(storage.getItem(KEY), before);

  reader.remove(rows[0].raw.id);
  reader.remove(rows[1].raw.id);
  const reopened = bookmarks(storage, KEY);
  assert.deepEqual(reopened.list(), [direct]);
  assert.deepEqual(reopened.last(), unavailable);
});
