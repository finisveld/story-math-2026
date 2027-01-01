import assert from 'node:assert/strict';
import test from 'node:test';
import { bookmarks } from './bookmarks.mjs';
import { FakeStorage, KEY, fault, mark } from './fixtures.mjs';

test('restart: only position data persists; explicit and automatic slots are independent', () => {
  const storage = new FakeStorage();
  const reader = bookmarks(storage, KEY);
  assert.deepEqual(reader.list(), []);
  assert.equal(reader.last(), null);
  assert.equal(storage.attempts, 0);

  const start = mark('intro', 0, 'heading', true);
  const end = mark('intro', 1);
  assert.equal(reader.save({ ...start, title: 'Ignored', extra: 42n }), true);
  assert.equal(reader.remember({ ...end, title: 'Ignored' }), true);
  assert.deepEqual(JSON.parse(storage.getItem(KEY)), { version: 1, marks: [start], last: end });
  assert.deepEqual(bookmarks(storage, 'another book').list(), []);

  const reopened = bookmarks(storage, KEY);
  assert.deepEqual(reopened.list(), [start]);
  assert.deepEqual(reopened.last(), end);
  assert.equal(reopened.remove('intro'), true);
  assert.deepEqual(bookmarks(storage, KEY).list(), []);
  assert.deepEqual(bookmarks(storage, KEY).last(), end);
});

test('newest 12 distinct scenes, including a re-save from the back of the list', () => {
  const storage = new FakeStorage();
  const reader = bookmarks(storage, KEY);
  const scenes = Array.from({ length: 14 }, (_, i) => mark(`s${i}`));
  for (const scene of scenes) reader.save(scene);
  assert.deepEqual(reader.list(), scenes.slice(2).reverse());

  const replacement = mark('s2', 0.7, 'paragraph', true);
  reader.save(replacement);
  reader.save(replacement);
  const expected = [replacement, ...scenes.slice(3).reverse()];
  assert.deepEqual(JSON.parse(storage.getItem(KEY)).marks, expected);
  assert.deepEqual(bookmarks(storage, KEY).list(), expected);
  assert.equal(reader.last(), null);
});

test('memory-only, inaccessible and read-only storage: no shared mutable positions', () => {
  const readOnly = new FakeStorage();
  readOnly.blockWrites = true;
  const inaccessible = { get getItem() { throw fault('SecurityError'); } };
  for (const storage of [null, inaccessible, readOnly]) {
    const reader = bookmarks(storage, KEY);
    const input = mark('__proto__', 0.2, '', true);
    assert.equal(reader.save(input), false);
    assert.equal(reader.remember(input), false);
    input.id = 'changed';
    input.fraction = 1;
    const list = reader.list();
    list[0].id = 'mutated';
    list.pop();
    reader.last().fraction = 0;
    const original = mark('__proto__', 0.2, '', true);
    assert.deepEqual(reader.list(), [original]);
    assert.deepEqual(reader.last(), original);
    assert.equal(reader.remove(original.id), false);
    assert.deepEqual(reader.list(), []);
    assert.deepEqual(reader.last(), original);
    assert.equal(bookmarks(storage, KEY).last(), null);
  }
});

test('invalid input cannot replace a good position or trigger a write', () => {
  const storage = new FakeStorage();
  const reader = bookmarks(storage, KEY);
  reader.save({ id: 'here', fraction: 0.5 });
  reader.remember(mark('here'));
  const attempts = storage.attempts;
  for (const bad of [null, [], {}, mark(' '), mark(4), mark('here', NaN),
    mark('here', Infinity), mark('here', '0.3'), mark('here', -1), mark('here', 1.1),
    mark('here', 0, {}), mark('here', 0, null, 'false')]) {
    assert.equal(reader.save(bad), null);
    assert.equal(reader.remember(bad), null);
  }
  assert.equal(reader.remove(null), null);
  assert.equal(storage.attempts, attempts);
  assert.deepEqual(reader.list(), [mark('here')]);
  assert.deepEqual(reader.last(), mark('here'));
});

test('bad JSON and non-records are empty, repaired only on an edit', () => {
  const storage = new FakeStorage();
  for (const text of ['{truncated', '', 'null', '[]', 'false', '"wrong"']) {
    storage.setItem(KEY, text);
    const reader = bookmarks(storage, KEY);
    assert.deepEqual(reader.list(), []);
    assert.equal(reader.last(), null);
    assert.equal(storage.getItem(KEY), text);
    assert.equal(reader.save(mark('new')), true);
    assert.deepEqual(bookmarks(storage, KEY).list(), [mark('new')]);
  }
});

test('recover fields independently, keep the first valid duplicate and bound imports', () => {
  const storage = new FakeStorage();
  const tail = Array.from({ length: 15 }, (_, i) => mark(`tail${i}`));
  const first = mark('scene', 0.8);
  const text = JSON.stringify({
    version: 1, ignored: 'metadata', last: { id: 'bad' },
    marks: [null, {}, mark('scene', 9), { ...first, extra: true }, mark('scene', 0.1),
      { id: 'partial', fraction: 0 }, ...tail],
  });
  storage.setItem(KEY, text);
  const reader = bookmarks(storage, KEY);
  const expected = [first, mark('partial', 0), ...tail.slice(0, 10)];
  assert.deepEqual(reader.list(), expected);
  assert.equal(reader.last(), null);
  assert.equal(storage.getItem(KEY), text);
  reader.remember(first);
  assert.deepEqual(JSON.parse(storage.getItem(KEY)), { version: 1, marks: expected, last: first });

  storage.setItem(KEY, JSON.stringify({ last: { id: 'only', fraction: 1 } }));
  assert.deepEqual(reader.list(), []);
  reader.save(first);
  assert.deepEqual(bookmarks(storage, KEY).last(), mark('only', 1));
});

test('live upgrade: never write an unknown version, even from a previously writable reader', () => {
  const storage = new FakeStorage();
  const reader = bookmarks(storage, KEY);
  reader.save(mark('old'));
  const future = '{ "version": 42, "marks": [], "opaque": [7] }';
  storage.setItem(KEY, future);
  const attempts = storage.attempts;
  assert.equal(reader.remember(mark('local')), false);
  assert.equal(reader.remove('old'), false);
  assert.equal(reader.save(mark('pending')), false);
  assert.deepEqual(reader.list(), [mark('pending')]);
  assert.deepEqual(reader.last(), mark('local'));
  assert.equal(storage.attempts, attempts);
  assert.equal(storage.getItem(KEY), future);
});

test('interleaved tabs use the current key, including deletions and a cleared key', () => {
  const storage = new FakeStorage();
  const a = bookmarks(storage, KEY);
  const b = bookmarks(storage, KEY);
  a.save(mark('one'));
  b.save(mark('two'));
  a.remember(mark('auto'));
  assert.deepEqual(a.list(), [mark('two'), mark('one')]);
  assert.deepEqual(b.last(), mark('auto'));
  a.remove('one');
  b.save(mark('three'));
  assert.deepEqual(a.list(), [mark('three'), mark('two')]);
  assert.deepEqual(a.last(), mark('auto'));
  storage.removeItem(KEY);
  a.save(mark('fresh'));
  assert.deepEqual(b.list(), [mark('fresh')]);
  assert.equal(b.last(), null);
});

test('blocked reads forbid blind writes; recovery merges pending saves and removals only', () => {
  const storage = new FakeStorage();
  const a = bookmarks(storage, KEY);
  const b = bookmarks(new FakeStorage(storage.items), KEY);
  b.save(mark('drop'));
  b.save(mark('cached'));
  b.remember(mark('old'));
  assert.equal(a.list().length, 2);

  storage.blockReads = true; // setItem would still succeed!
  assert.equal(a.remove('drop'), false);
  assert.equal(a.save(mark('local')), false);
  assert.deepEqual(a.list(), [mark('local'), mark('cached')]);
  assert.deepEqual(a.last(), mark('old'));
  assert.equal(storage.attempts, 0);
  b.remove('cached');
  b.save(mark('remote'));
  b.remember(mark('new'));

  storage.blockReads = false;
  assert.deepEqual(a.list(), [mark('local'), mark('remote')]);
  assert.deepEqual(a.last(), mark('new'));
  assert.equal(storage.attempts, 0);
  assert.deepEqual(b.list(), [mark('remote'), mark('drop')]);
  assert.equal(a.save(mark('next')), true);
  assert.deepEqual(b.list(), [mark('next'), mark('local'), mark('remote')]);
  assert.deepEqual(b.last(), mark('new'));
});

test('a cold, blocked auto-save cannot erase unseen explicit bookmarks on recovery', () => {
  const storage = new FakeStorage();
  const other = bookmarks(new FakeStorage(storage.items), KEY);
  other.save(mark('keep'));
  storage.blockReads = true;
  const reader = bookmarks(storage, KEY);
  assert.equal(reader.remember(mark('auto', 0.1)), false);
  assert.equal(storage.attempts, 0);
  assert.deepEqual(other.list(), [mark('keep')]);
  other.save(mark('newer'));
  storage.blockReads = false;
  assert.equal(reader.remember(mark('auto', 0.2)), true);
  assert.deepEqual(other.list(), [mark('newer'), mark('keep')]);
  assert.deepEqual(other.last(), mark('auto', 0.2));
});

test('removing a failed 13th save reveals the 12th durable bookmark again', () => {
  const storage = new FakeStorage();
  const reader = bookmarks(storage, KEY);
  const durable = Array.from({ length: 12 }, (_, i) => mark(`scene${i}`));
  for (const scene of [...durable].reverse()) reader.save(scene);
  const before = storage.getItem(KEY);
  const extra = mark('extra');
  storage.quota = 0;
  assert.equal(reader.save(extra), false);
  assert.deepEqual(reader.list(), [extra, ...durable.slice(0, 11)]);
  assert.deepEqual(bookmarks(storage, KEY).list(), durable);
  assert.equal(reader.remove(extra.id), false);
  assert.deepEqual(reader.list(), durable);
  assert.equal(storage.getItem(KEY), before);

  storage.quota = Infinity;
  assert.equal(reader.remember(mark('resume')), true);
  assert.deepEqual(bookmarks(storage, KEY).list(), durable);
});

test('quota leaves the durable copy intact; the next edit retries against newer data', () => {
  const storage = new FakeStorage();
  const a = bookmarks(storage, KEY);
  const b = bookmarks(new FakeStorage(storage.items), KEY);
  b.save(mark('durable'));
  b.remember(mark('before'));
  const before = storage.getItem(KEY);
  storage.quota = 0;
  assert.equal(a.save(mark('pending')), false);
  assert.equal(a.remember(mark('auto', 0.1)), false);
  assert.equal(a.remember(mark('auto', 0.9)), false);
  assert.equal(storage.getItem(KEY), before);
  assert.deepEqual(bookmarks(storage, KEY).list(), [mark('durable')]);

  b.save(mark('remote'));
  b.remember(mark('other'));
  storage.quota = Infinity;
  assert.deepEqual(a.list(), [mark('pending'), mark('remote'), mark('durable')]);
  assert.deepEqual(a.last(), mark('auto', 0.9));
  assert.deepEqual(b.last(), mark('other'));
  assert.equal(a.save(mark('final')), true);
  const restarted = bookmarks(storage, KEY);
  assert.deepEqual(restarted.list(), [mark('final'), mark('pending'), mark('remote'), mark('durable')]);
  assert.deepEqual(restarted.last(), mark('auto', 0.9));
});
