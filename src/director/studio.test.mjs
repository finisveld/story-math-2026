import assert from 'node:assert/strict';
import test from 'node:test';
import { playback } from './playback.mjs';
import { studio } from './studio.mjs';

const rows = [
  { id: 'opening', top: 10.25, hold: 100, travel: 200 },
  { id: 'detail-1', top: 410.25, hold: 30, travel: 20 },
  { id: 'detail-2', top: 410.25, hold: 50, travel: 100 },
  { id: 'closing', top: 810.25, hold: 25 },
];

test('cues include both details at the same top, with flat travel counted', () => {
  const { duration, cues, frame } = studio(rows);
  assert.equal(duration, 525);
  assert.deepEqual(cues, [
    { id: 'opening', ms: 0 }, { id: 'detail-1', ms: 300 },
    { id: 'detail-2', ms: 350 }, { id: 'closing', ms: 500 },
  ]);
  for (const { id, ms } of cues) {
    const { cursor } = frame(ms);
    assert.equal(cursor.id, id);
    assert.equal(cursor.phase, 'hold');
    assert.equal(cursor.fraction, 0);
  }
});

for (const reduced of [false, true]) {
  test(`random access matches forward playback across boundaries (reduced=${reduced})`, () => {
    const live = playback(rows, reduced);
    const { frame } = studio(rows, reduced);
    live.start(0, rows[0].top);
    const samples = [0, 99.999, 100, 100.125, 200, 299.999, 300, 330, 349.5,
      350, 400, 450, 499.999, 500, 524.75, 525, 900];
    const expected = new Map();
    for (const ms of samples) {
      const { cursor, y } = live.tick(ms);
      expected.set(ms, { cursor, y });
    }
    for (const ms of [...samples.reverse(), 200, 525, 350, 0, 200]) {
      assert.deepEqual(frame(ms), expected.get(ms), `frame at ${ms} ms`);
    }
    assert.equal(frame(200).cursor.y, 210.25);
    assert.equal(frame(200).y, reduced ? 10.25 : 210.25);
    assert.equal(frame(300).y, 410.25);
  });
}

test('caller changes to rows, cue lists and results cannot change a later sample', () => {
  const input = rows.map(row => ({ ...row }));
  const rehearsal = studio(input, true);
  const cues = rehearsal.cues;
  cues[2].ms = 0;
  cues.pop();
  const prior = rehearsal.frame(450);
  prior.cursor.id = 'changed';
  prior.y = 0;
  input[2].top = 0;
  input[2].hold = 0;
  input.length = 0;
  assert.equal(rehearsal.cues.length, 4);
  assert.deepEqual(rehearsal.cues[2], { id: 'detail-2', ms: 350 });
  assert.deepEqual(rehearsal.frame(450), {
    cursor: { id: 'detail-2', ms: 450, y: 610.25, phase: 'travel', fraction: 0.5 },
    y: 410.25,
  });
});

test('instantaneous rows retain cue order while the clock resolves cuts and clamps time', () => {
  const { frame, cues } = studio([
    { id: 'cut', top: 1, hold: 0, travel: 0 },
    { id: 'move', top: 2, hold: 0, travel: 50 },
    { id: 'out', top: 3, hold: 0 },
  ], true);
  assert.deepEqual(cues, [{ id: 'cut', ms: 0 }, { id: 'move', ms: 0 }, { id: 'out', ms: 50 }]);
  assert.deepEqual(frame(-10), frame(0));
  assert.equal(frame(0).cursor.id, 'move');
  assert.equal(frame(49.99).y, 2);
  assert.deepEqual(frame(Number.MAX_VALUE), {
    cursor: { id: 'out', ms: 50, y: 3, phase: 'end', fraction: 1 }, y: 3,
  });
});

test('empty timelines are stationary; invalid times, rows and preferences are rejected', () => {
  const empty = studio([], true);
  assert.equal(empty.duration, 0);
  assert.deepEqual(empty.cues, []);
  assert.deepEqual(empty.frame(1), {
    cursor: { id: null, ms: 0, y: 0, phase: 'end', fraction: 1 }, y: 0,
  });
  for (const ms of [Infinity, -Infinity, NaN, '1', undefined]) {
    assert.throws(() => empty.frame(ms), TypeError);
  }
  assert.throws(() => studio([rows[0], rows[0]]));
  assert.throws(() => studio(rows, 'false'), TypeError);
});
