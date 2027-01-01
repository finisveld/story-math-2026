import assert from 'node:assert/strict';
import test from 'node:test';
import { timeline } from './clock.mjs';

const row = (id, top, hold = 0, travel = 0) => ({ id, top, hold, travel });

function close(actual, expected, tolerance = 1e-8) {
  assert.ok(Math.abs(actual - expected) <= tolerance, `${actual} ≉ ${expected}`);
}

test('empty, all cuts, and a single final hold have well-defined endpoints', () => {
  const empty = timeline([]);
  const none = { id: null, ms: 0, y: 0, phase: 'end', fraction: 1 };
  assert.equal(empty.duration, 0);
  assert.deepEqual(empty.at(20), none);
  assert.deepEqual(empty.seek(-1, 3), none);
  assert.deepEqual(empty.remap(none), none);

  const cuts = timeline([row('a', 0), row('b', 2), row('c', 3)]);
  assert.equal(cuts.duration, 0);
  assert.deepEqual(cuts.at(-1), { id: 'c', ms: 0, y: 3, phase: 'end', fraction: 1 });
  assert.deepEqual(cuts.seek(0), cuts.at(0));
  const only = timeline([{ id: 'only', top: 12.25, hold: 8 }]);
  assert.deepEqual(only.at(-5), { id: 'only', ms: 0, y: 12.25, phase: 'hold', fraction: 0 });
  assert.deepEqual(only.at(9), { id: 'only', ms: 8, y: 12.25, phase: 'end', fraction: 1 });
  assert.deepEqual(only.seek(12.25), only.at(0));
  assert.deepEqual(only.seek(12.25, 8), only.at(8));
  assert.deepEqual(only.seek(13), only.at(8));
  assert.deepEqual(only.remap(none), only.at(0));
  assert.deepEqual(empty.remap(only.at(3)), none);
});

test('rejects malformed records, out-of-order offsets, and unsafe time arithmetic', () => {
  const a = row('a', 2);
  for (const bad of [null, {}, 'rows', Array(1), [null], [1], [a, a], [a, row('b', 1)],
    [{ ...a, travel: 1 }], [{ id: 'a', top: 2 }], [{ id: 'a', top: 2, hold: 1 }, row('b', 2)],
    [row('a', 0, Number.MAX_SAFE_INTEGER, 1), row('b', 2)]]) {
    assert.throws(() => timeline(bad));
  }
  for (const id of ['', '  ', null, 0]) assert.throws(() => timeline([{ ...a, id }]));
  for (const top of [-1, null, '2', NaN, Infinity]) assert.throws(() => timeline([{ ...a, top }]));
  for (const time of [-1, 0.5, '1', null, Infinity, NaN, 2 ** 53]) {
    assert.throws(() => timeline([{ ...a, hold: time }]));
    assert.throws(() => timeline([{ ...a, travel: time }, row('b', 2)]));
  }
});

test('invalid queries and malformed cursors fail rather than producing NaN', () => {
  const clock = timeline([row('a', 0, 100)]);
  for (const bad of [NaN, Infinity, -Infinity, '10']) {
    assert.throws(() => clock.at(bad));
    assert.throws(() => clock.seek(bad));
    assert.throws(() => clock.seek(0, bad));
  }
  assert.throws(() => clock.remap(null));
  for (const fields of [{ id: 42 }, { ms: NaN }, { y: -2 }, { phase: 'moving' },
    { fraction: Infinity }, { fraction: -1 }, { fraction: 1 }]) {
    assert.throws(() => clock.remap({ ...clock.at(0), ...fields }));
  }
});

test('takes a snapshot and treats ids as opaque strings', () => {
  const first = row('__proto__', 1.25, 4, 8);
  const rows = [first, Object.freeze(row('constructor', 9.25))];
  const clock = timeline(rows);
  assert.deepEqual(first, row('__proto__', 1.25, 4, 8));
  first.top = 777;
  first.id = 'changed';
  rows.length = 0;
  const sample = { id: '__proto__', ms: 8, y: 5.25, phase: 'travel', fraction: 0.5 };
  assert.deepEqual(clock.at(8), sample);
  assert.deepEqual(clock.remap(Object.freeze(sample)), sample);
  assert.equal(clock.at(12).id, 'constructor');
});

test('half-open playback boundaries, smoothstep and fractional drag round trips', () => {
  const clock = timeline([row('a', 12.125, 8, 40), row('b', 92.125, 12)]);
  assert.equal(clock.duration, 60);
  assert.deepEqual(clock.at(6), { id: 'a', ms: 6, y: 12.125, phase: 'hold', fraction: 0.75 });
  assert.deepEqual(clock.at(8), { id: 'a', ms: 8, y: 12.125, phase: 'travel', fraction: 0 });
  assert.deepEqual(clock.at(18), { id: 'a', ms: 18, y: 24.625, phase: 'travel', fraction: 0.25 });
  assert.equal(clock.at(38).y, 79.625);
  assert.deepEqual(clock.at(48), { id: 'b', ms: 48, y: 92.125, phase: 'hold', fraction: 0 });
  assert.deepEqual(clock.seek(12.125), clock.at(0));
  assert.deepEqual(clock.seek(92.125), clock.at(48));
  for (const ms of [-1, 0, 7.999, 8, 8.001, 18, 28, 47.999, 48, 59.999, 60, 61]) {
    const c = clock.at(ms);
    assert.deepEqual(clock.seek(c.y, ms), c);
    if (ms > 8 && ms < 48) close(clock.seek(c.y).ms, ms);
  }
  for (const y of [12.125001, 12.25, 52.125, 92.12, 92.124999]) {
    const c = clock.seek(y);
    assert.equal(c.phase, 'travel');
    close(c.y, y);
    assert.deepEqual(clock.at(c.ms), c);
  }
});

test('sticky stops: first hold on entry, last motion on exit, exact pause or manual takeover', () => {
  const top = 25.125;
  const clock = timeline([
    row('intro', 5, 0, 10), row('flat', top, 0, 2), row('first', top, 8, 4),
    row('cut', top), row('last', top, 6, 8), row('tail', top + 0.25, 1),
  ]);
  assert.deepEqual(clock.seek(top), clock.at(12));
  assert.deepEqual(clock.seek(top + 0.125), clock.at(34));
  assert.deepEqual(clock.seek(top + 0.25), clock.at(38));
  for (const ms of [10, 11.5, 12, 19, 20, 23.999, 24, 26, 30]) {
    assert.deepEqual(clock.seek(top, ms), clock.at(ms));
  }
  assert.deepEqual(clock.seek(5.25, 0), clock.at(0));
  const paused = clock.at(26.375);
  for (const delta of [-0.55, 0.25, 0.55]) {
    assert.deepEqual(clock.seek(top + delta, paused.ms), paused);
  }
  // Compare to the raw viewport before clamping; the upper stop is only 0.25 px away.
  assert.deepEqual(clock.seek(top + 0.55001, paused.ms), clock.at(clock.duration));
  const dragged = clock.seek(top - 0.55001, paused.ms);
  assert.equal(dragged.id, 'intro');
  close(dragged.y, top - 0.55001);
  assert.deepEqual(clock.seek(top + 0.25, null), clock.at(38));
});

test('a clamped bottom can be a hold, flat motion, another hold, or the end', () => {
  const bottom = 60.75;
  const clock = timeline([
    row('in', 0, 2, 8), row('first', bottom, 2, 3), row('last', bottom, 5), row('out', bottom),
  ]);
  assert.deepEqual(clock.seek(bottom), clock.at(10));
  for (const ms of [10, 11.5, 12, 14, 15, 19.999, 20]) {
    const cursor = clock.at(ms);
    assert.equal(cursor.y, bottom);
    assert.deepEqual(clock.seek(Math.round(bottom), ms), cursor);
  }
  assert.equal(clock.at(20).phase, 'end');
  assert.equal(clock.at(20).id, 'out');
});

test('rounding near a large time boundary never advances an interior query past a cut', () => {
  const end = 2 ** 48;
  const clock = timeline([
    row('motion', 0, end - 1, 1), row('skipped', 100), row('later', 200),
  ]);
  // At this magnitude the closest representable time below end is 1/32 ms earlier.
  const edge = clock.at(end - 1 / 32);
  assert.equal(edge.id, 'motion');
  assert.deepEqual(clock.seek(99.9999), edge);
  const old = timeline([row('motion', 0, 0, 1000), row('later', 100)]);
  assert.deepEqual(clock.remap(old.at(999)), edge);
});

test('instantaneous jumps skip unreachable tops, choose nearest side and break ties forward', () => {
  const clock = timeline([
    row('lead', 0), row('a', 10, 4), row('skip', 19), row('b', 50, 0, 8),
    row('waypoint', 90), row('tail', 300, 3),
  ]);
  assert.equal(clock.at(0).id, 'a');
  assert.equal(clock.at(4).id, 'b');
  assert.equal(clock.at(8).y, 70); // travel still aims at the skipped waypoint, not the tail
  assert.equal(clock.at(12).id, 'tail');
  assert.deepEqual(clock.seek(19), clock.at(0));
  assert.deepEqual(clock.seek(30), clock.at(4));
  assert.deepEqual(clock.seek(70), clock.at(8));
  const edge = clock.seek(100);
  assert.equal(edge.id, 'b');
  assert.ok(edge.ms < 12);
  close(edge.y, 90);
  assert.deepEqual(clock.at(edge.ms), edge);
  assert.deepEqual(clock.seek(200), clock.at(12));
});

test('resize and edits preserve phase progress, including a paused hold and flat travel', () => {
  const old = timeline([row('intro', 0, 8, 8), row('article', 100.5, 12, 16), row('end', 200, 4)]);
  const resized = timeline([row('article', 400.25, 40, 8), row('end', 560.25, 6)]);
  const hold = resized.remap(old.at(19));
  assert.deepEqual(hold, resized.at(10));
  assert.deepEqual(resized.seek(hold.y + 0.5, hold.ms), hold);
  const moving = old.at(32);
  assert.deepEqual(resized.remap(moving), resized.at(42));
  assert.deepEqual(resized.remap(old.at(48)), resized.at(54));
  const flat = timeline([row('article', 20, 0, 20), row('new', 20)]);
  assert.deepEqual(flat.remap(old.at(19)), flat.at(0));
  assert.deepEqual(flat.remap(moving), flat.at(5));
  const short = timeline([row('article', 10, 8)]);
  assert.deepEqual(short.remap(moving), short.at(8));
  assert.deepEqual(resized.remap(short.at(8)), resized.at(40));
  const cut = timeline([row('article', 10, 8), row('new', 200)]);
  assert.equal(cut.remap(moving).id, 'article');
});

test('removed scenes fall back by position, never by old time or assumed end', () => {
  const old = timeline([row('removed', 60, 40, 10), row('removed-end', 80)]);
  const shorter = timeline([row('different', 60, 25, 8), row('new-end', 100)]);
  assert.deepEqual(shorter.remap(old.at(20)), shorter.at(0));
  assert.deepEqual(shorter.remap(old.at(50)), shorter.at(29));
  const gap = timeline([row('left', 50, 1), row('right', 90)]);
  assert.deepEqual(gap.remap(old.at(20)), gap.at(0));
  assert.deepEqual(gap.remap(old.at(50)), gap.at(1));
});

test('nonsequential frame and drag queries agree with independently accumulated boundaries', () => {
  const rows = [];
  const samples = [];
  let ms = 0;
  for (let i = 0; i < 4096; i++) {
    const id = String(i);
    const top = Math.floor(i / 8) * 1.625;
    const hold = i % 5;
    const travel = i === 4095 ? 0 : i % 7;
    rows.push(row(id, top, hold, travel));
    if (hold) samples.push({ id, ms, y: top, phase: 'hold', fraction: 0 });
    ms += hold;
    if (travel) {
      const fraction = ((i % 13) + 1) / 16;
      const distance = i % 8 === 7 ? 1.625 : 0;
      const y = top + distance * (3 * fraction ** 2 - 2 * fraction ** 3);
      samples.push({ id, ms: ms + travel * fraction, y, phase: 'travel', fraction });
    }
    ms += travel;
  }
  const clock = timeline(rows);
  assert.equal(clock.duration, ms);
  // Alternate between the ends, with backward seeks and manual drags between frames.
  for (let i = 0; i < samples.length; i++) {
    const offset = Math.floor(i / 2);
    const c = samples[i % 2 ? samples.length - 1 - offset : offset];
    assert.deepEqual(clock.at(c.ms), c);
    assert.deepEqual(clock.seek(c.y, c.ms), c);
    const drag = clock.seek(c.y);
    close(drag.y, c.y);
    assert.deepEqual(clock.at(drag.ms), drag);
    if (c.phase === 'travel' && Number(c.id) % 8 === 7) close(drag.ms, c.ms);
  }
});

test('pinned holds and joins round-trip from either direction, including the last page',()=>{
  const clock=timeline([
    {id:'page',top:0,rest:640,hold:12000,travel:3100},
    {id:'close',top:1440,rest:1840,hold:4200,travel:0},
    {id:'end',top:1840,rest:2200,hold:3600}
  ])
  for(const y of [0,12,360,639.5,640,811,1439,1440,1800,1840,2199.5,2200,1750,1400,347,0]){
    const cursor=clock.seek(y)
    assert.ok(Math.abs(clock.at(cursor.ms).y-y)<1e-6)
  }
  assert.equal(clock.seek(320).fraction,.5)
  assert.equal(clock.seek(640).phase,'travel')
  assert.equal(clock.seek(2200).phase,'end')
  assert.throws(()=>timeline([{id:'a',top:1,rest:0,hold:10}]),RangeError)
})
