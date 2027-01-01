import assert from 'node:assert/strict';
import test from 'node:test';
import { bookmarks } from './bookmarks.mjs';
import { FakeStorage, KEY, mark } from './fixtures.mjs';
import { track } from './resume.mjs';

// One live timeout. Reuse handle zero so a stale callback cannot be identified
// by checking a truthy handle or comparing handles alone.
class FakeTimers {
  now = 0;
  task = null;

  setTimeout(callback, delay) {
    assert.equal(this.task, null);
    this.task = { callback, due: this.now + delay };
    return 0;
  }

  clearTimeout(handle) {
    assert.equal(handle, 0);
    this.task = null;
  }

  advance(ms) {
    this.now += ms;
    const task = this.task;
    if (task && task.due <= this.now) {
      this.task = null;
      task.callback();
    }
  }
}

test('reopen at the top, hide and close without interacting: preserve the resume point', () => {
  const storage = new FakeStorage();
  const saved = mark('chapter9', 0.75, 'last paragraph', true);
  bookmarks(storage, KEY).remember(saved);
  const timers = new FakeTimers();
  let reads = 0;
  const tracker = track(bookmarks(storage, KEY), () => {
    reads++;
    return mark('intro', 0);
  }, timers);
  assert.deepEqual(tracker.previous, saved);
  timers.advance(1000);
  assert.equal(tracker.flush(), null);
  assert.equal(tracker.dispose(), null);
  assert.equal(tracker.dispose(), null);
  tracker.changed();
  assert.equal(reads, 0);
  assert.equal(storage.attempts, 1);
  assert.deepEqual(bookmarks(storage, KEY).last(), saved);
});

test('debounce from the final change; ignore a cancelled callback and later layout', () => {
  const storage = new FakeStorage();
  const timers = new FakeTimers();
  const visible = mark('first');
  const tracker = track(bookmarks(storage, KEY), () => visible, timers);
  tracker.changed();
  const stale = timers.task.callback;
  timers.advance(400);
  const expected = mark('second', 0.8, 'anchor', true);
  Object.assign(visible, expected);
  tracker.changed();
  Object.assign(visible, mark('unrelated', 0));
  stale();
  timers.advance(499);
  assert.equal(storage.attempts, 0);
  timers.advance(1);
  assert.equal(storage.attempts, 1);
  assert.deepEqual(bookmarks(storage, KEY).last(), expected);
  assert.equal(tracker.previous, null);
  assert.equal(tracker.flush(), null);
});

test('flush stays live, dispose is final, and no content is not a new position', () => {
  const storage = new FakeStorage();
  const reader = bookmarks(storage, KEY);
  const timers = new FakeTimers();
  let visible = null;
  const tracker = track(reader, () => visible, timers);
  tracker.changed();
  assert.equal(tracker.flush(), null);
  visible = mark('first');
  tracker.changed();
  const cancelled = timers.task.callback;
  visible = null;
  tracker.changed();
  assert.equal(tracker.flush(), true);
  assert.equal(timers.task, null);
  assert.deepEqual(reader.last(), mark('first'));

  visible = mark('second');
  tracker.changed();
  const late = timers.task.callback;
  cancelled();
  assert.equal(storage.attempts, 1);
  visible = mark('layout');
  assert.equal(tracker.dispose(), true);
  assert.equal(timers.task, null);
  late();
  tracker.changed();
  timers.advance(1000);
  assert.equal(tracker.flush(), null);
  assert.equal(tracker.dispose(), null);
  assert.equal(storage.attempts, 2);
  assert.deepEqual(reader.last(), mark('second'));
});

test('compare all four fields, cancel a return to baseline, keep the startup snapshot', () => {
  const storage = new FakeStorage();
  const reader = bookmarks(storage, KEY);
  const start = mark('here');
  reader.remember(start);
  const timers = new FakeTimers();
  const visible = { ...start };
  const tracker = track(reader, () => ({ ...visible }), timers, 20);
  tracker.changed();
  assert.equal(tracker.flush(), null);
  visible.fraction = 0.7;
  tracker.changed();
  visible.fraction = start.fraction;
  tracker.changed();
  timers.advance(20);
  assert.equal(storage.attempts, 1);

  visible.fallback = 'p';
  tracker.changed();
  timers.advance(19);
  assert.equal(storage.attempts, 1);
  timers.advance(1);
  assert.deepEqual(reader.last(), visible);
  visible.long = true;
  tracker.changed();
  assert.equal(tracker.flush(), true);
  tracker.changed();
  assert.equal(tracker.dispose(), null);
  assert.equal(storage.attempts, 3);
  assert.deepEqual(reader.last(), visible);
  assert.deepEqual(tracker.previous, start);
});

test('another reader already recorded the pending position: no redundant write', () => {
  const storage = new FakeStorage();
  const tracker = track(bookmarks(storage, KEY), () => mark('shared'), new FakeTimers());
  tracker.changed();
  bookmarks(storage, KEY).remember(mark('shared'));
  assert.equal(tracker.flush(), null);
  assert.equal(storage.attempts, 1);
});

test('quota and blocked reads report memory-only without losing durable bookmarks', () => {
  const storage = new FakeStorage();
  const reader = bookmarks(storage, KEY);
  reader.save(mark('explicit'));
  reader.remember(mark('old'));
  let visible = mark('new', 0.2);
  const tracker = track(reader, () => visible, new FakeTimers());
  storage.quota = 0;
  tracker.changed();
  assert.equal(tracker.flush(), false);
  assert.deepEqual(reader.last(), visible);
  assert.deepEqual(bookmarks(storage, KEY).last(), mark('old'));
  tracker.changed();
  assert.equal(tracker.flush(), null);
  assert.equal(storage.attempts, 3);

  storage.quota = Infinity;
  storage.blockReads = true;
  visible = mark('new', 0.4);
  tracker.changed();
  assert.equal(tracker.flush(), false);
  assert.equal(storage.attempts, 3);
  assert.deepEqual(reader.last(), visible);
  storage.blockReads = false;
  visible = mark('new', 0.6);
  tracker.changed();
  assert.equal(tracker.dispose(), true);
  const reopened = bookmarks(storage, KEY);
  assert.deepEqual(reopened.last(), visible);
  assert.deepEqual(reopened.list(), [mark('explicit')]);
  assert.deepEqual(tracker.previous, mark('old'));
});
