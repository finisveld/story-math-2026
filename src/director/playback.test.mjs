import assert from 'node:assert/strict';
import test from 'node:test';
import { timeline } from './clock.mjs';
import { playback } from './playback.mjs';

const rows = [
  { id: 'a', top: 0, hold: 1000, travel: 2000 },
  { id: 'b', top: 800, hold: 1000, travel: 0 },
];
const resized = [
  { id: 'intro', top: 10, hold: 200, travel: 0 },
  { id: 'a', top: 100.25, hold: 1500, travel: 4000 },
  { id: 'b', top: 1300.25, hold: 2000, travel: 0 },
];
const clock = timeline(rows);
const large = timeline(resized);
const idle = { cursor: null, y: null, playing: false };

function frame(cursor, playing, y = cursor.y) {
  return { cursor, y, playing };
}

test('reduced motion resumes on the displayed top without replaying the logical travel', () => {
  const player = playback(rows, true);
  assert.deepEqual(player.start(120, 0), frame(clock.at(0), true));
  const halfway = player.tick(2120);
  assert.deepEqual(halfway, {
    cursor: { id: 'a', ms: 2000, y: 400, phase: 'travel', fraction: 0.5 },
    y: 0, playing: true,
  });
  assert.deepEqual(player.pause(), frame(clock.at(2000), false, 0));
  assert.deepEqual(player.tick(9000), frame(clock.at(2000), false, 0));
  assert.deepEqual(player.start(10000, 0), halfway);
  assert.deepEqual(player.tick(10999), frame(clock.at(2999), true, 0));
  assert.deepEqual(player.tick(11000), frame(clock.at(3000), true, 800));
  assert.deepEqual(player.tick(12000), frame(clock.at(4000), false, 800));
});

test('resume tolerance is inclusive around display y only; outside it seeks without a hint', () => {
  for (const reduced of [false, true]) {
    const player = playback(rows, reduced);
    player.start(0, 0);
    const painted = player.tick(2000);
    player.pause();
    assert.deepEqual(player.start(4000, painted.y - 0.55), painted);
    player.pause();
    assert.deepEqual(player.start(5000, painted.y + 0.55), painted);
    player.pause();
    const scrollY = painted.y + 0.55001;
    const sought = clock.seek(scrollY);
    assert.deepEqual(player.start(6000, scrollY), frame(sought, true, reduced ? 0 : sought.y));
  }
  const player = playback(rows, true);
  player.start(0, 0);
  player.tick(2000);
  player.pause();
  // The manual position happens to be near logical y=400, not displayed y=0.
  assert.deepEqual(player.start(3000, 400.25), frame(clock.seek(400.25), true, 0));
});

test('idle and forgotten readers request no scroll; explicit takeover clears even a coincident hint', () => {
  const player = playback(rows);
  const sticky = [rows[0], { ...rows[1], top: 0 }];
  assert.deepEqual(player.pause(), idle);
  assert.deepEqual(player.tick(100), idle);
  assert.deepEqual(player.replace(sticky, true), idle);
  player.start(200, 0);
  const lastHold = player.tick(3700);
  assert.equal(lastHold.cursor.id, 'b');
  player.pause();
  assert.deepEqual(player.start(5000, 0), lastHold);
  player.pause();
  player.forget();
  assert.deepEqual(player.replace(sticky, true), idle);
  assert.equal(player.start(6000, 0).cursor.ms, 0);
  player.tick(8000);
  player.forget(); // takeover can also interrupt an active run directly
  assert.deepEqual(player.tick(8100), idle);
  assert.deepEqual(player.replace(rows, false), idle);
  assert.deepEqual(player.start(9000, 400), frame(clock.at(2000), true));
});

test('active resize and preference changes rebase at the last tick, without double-counting', () => {
  const player = playback(rows, true);
  player.start(100, 0);
  player.tick(2100);
  // New travel starts at 1700 and still has half of its 4000 ms remaining.
  assert.deepEqual(player.replace(resized), frame(large.at(3700), true, 100.25));
  assert.deepEqual(player.tick(2100), frame(large.at(3700), true, 100.25));
  assert.deepEqual(player.tick(2600), frame(large.at(4200), true, 100.25));
  assert.deepEqual(player.replace(resized, false), frame(large.at(4200), true));
  assert.deepEqual(player.tick(3100), frame(large.at(4700), true));
  assert.deepEqual(player.tick(3000), frame(large.at(4700), true)); // stale callback
  assert.deepEqual(player.replace(resized, true), frame(large.at(4700), true, 100.25));
  assert.deepEqual(player.tick(4100), frame(large.at(5700), true));
});

test('paused motion changes repaint immediately and a paused hold survives resize and idle time', () => {
  const player = playback(rows);
  player.start(0, 0);
  player.tick(2000);
  player.pause();
  assert.deepEqual(player.replace(rows, true), frame(clock.at(2000), false, 0));
  assert.deepEqual(player.start(10000, 0), frame(clock.at(2000), true, 0));
  player.tick(11500);
  assert.deepEqual(player.pause(), frame(clock.at(3500), false));
  const hold = frame(large.at(6700), false);
  assert.deepEqual(player.replace(resized, false), hold);
  assert.deepEqual(player.tick(50000), hold);
  assert.deepEqual(player.start(70000, 1300.75), frame(large.at(6700), true));
  assert.deepEqual(player.tick(70250), frame(large.at(6950), true));
});

test('a removed ID falls back by logical position; replacement at end stops playback', () => {
  const player = playback(rows, true);
  player.start(0, 0);
  player.tick(2000);
  const edition = [
    { id: 'x', top: 0, hold: 0, travel: 1000 },
    { id: 'y', top: 800, hold: 500, travel: 0 },
  ];
  assert.deepEqual(player.replace(edition, true), frame(timeline(edition).at(500), true, 0));
  const short = [{ id: 'x', top: 20, hold: 50, travel: 0 }];
  const end = frame(timeline(short).at(50), false);
  assert.deepEqual(player.replace(short, false), end);
  assert.deepEqual(player.tick(2500), end);
  assert.deepEqual(player.start(3000, 20), frame(timeline(short).at(0), true));
});

test('completion freezes; restart distinguishes a finished cursor from entry into the final hold', () => {
  const player = playback(rows);
  assert.deepEqual(player.start(0, 800), frame(clock.at(3000), true));
  const end = frame(clock.at(4000), false);
  assert.deepEqual(player.tick(1000), end);
  assert.deepEqual(player.tick(5000), end);
  assert.deepEqual(player.pause(), end);
  assert.deepEqual(player.start(6000, 800), frame(clock.at(0), true));
  assert.deepEqual(player.tick(6300), frame(clock.at(300), true));
  assert.deepEqual(player.tick(11000), end);
  assert.deepEqual(player.start(12000, 400), frame(clock.at(2000), true));

  const noHold = [rows[0], { ...rows[1], hold: 0 }];
  assert.deepEqual(playback(noHold).start(0, 800), frame(clock.at(0), true));
  for (const empty of [[], [{ id: 'still', top: 12, hold: 0, travel: 0 }]]) {
    const still = playback(empty, true);
    const stopped = frame(timeline(empty).at(0), false);
    assert.deepEqual(still.start(0, 0), stopped);
    assert.deepEqual(still.tick(100), stopped);
  }
});

test('caller edits, invalid timestamps and a failed replacement cannot corrupt an active run', () => {
  const input = rows.map(row => ({ ...row }));
  const player = playback(input, true);
  input[0].top = 99;
  const first = player.start(0, 0);
  first.cursor.id = 'changed';
  first.cursor.ms = 3000;
  assert.deepEqual(player.tick(0), frame(clock.at(0), true));
  assert.throws(() => player.start(NaN, 800));
  assert.throws(() => player.start(1000, NaN));
  assert.throws(() => player.tick(Infinity));
  assert.throws(() => player.replace(rows, 'false'));
  assert.throws(() => player.replace([rows[0]], false));
  assert.deepEqual(player.tick(2000), frame(clock.at(2000), true, 0));
});
