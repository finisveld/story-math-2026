import assert from 'node:assert/strict';
import test from 'node:test';
import { createIndex } from './index.mjs';

function check(search, query, ids, total) {
  assert.deepEqual(search(query), { ids, total }, JSON.stringify(query));
}

test('AND across terms, ordered phrases, partial input and duplicate titles', () => {
  const search = createIndex([
    { id: '407', title: 'North blue   sky', count: 3 },
    { id: '002', title: 'Sky north blue', count: 2 },
    { id: '116', title: 'North blue   sky', count: 7 },
  ]);
  for (const query of ['', ' \t　', '""', '  SKY  \nnor ', 'blue sky']) {
    check(search, query, ['407', '002', '116'], 12);
  }
  check(search, 'nor "blue  sky"', ['407', '116'], 10);
  check(search, 'nor "blue sk', ['407', '116'], 10);
  check(search, '＂SKY　north＂', ['002'], 2);
  check(search, 'blue south', [], 0);
});

test('width, accents, dashes and Greek names at mixed-script boundaries', () => {
  const search = createIndex([
    { id: '401', title: '東京 ＣａｆÉ — Π 値', count: 1 },
    { id: '081', title: '東京CAFE\u0301-pi値', count: 2 },
    { id: '203', title: '解析ZÉTA関数 ガラス', count: 4 },
    { id: '033', title: 'Spine カラス', count: 8 },
    { id: '004', title: '解析 ζ 関数', count: 16 },
  ]);
  check(search, '東京café−pi値', ['401', '081'], 3);
  check(search, 'ＰＩ値　東京cafe', ['401', '081'], 3);
  check(search, 'π', ['401', '081'], 3); // not the pi in Spine
  check(search, '解析ＺｅＴａ関数', ['203', '004'], 20);
  check(search, 'ζ関数', ['203', '004'], 20);
  check(search, 'zet', ['203'], 4);
  check(search, 'カラス', ['033'], 8); // unlike ガラス
});

test('only whole unquoted ID tokens select IDs; counts are never searchable', () => {
  const search = createIndex([
    { id: '007', title: 'Atlas 123', count: 89 },
    { id: '123', title: 'Atlas 07', count: 456 },
    { id: '026', title: '猫123匹 #12x #1234', count: 2 },
  ]);
  for (const query of ['００７', '＃７', '#07', '#007', 'atl #7']) {
    check(search, query, ['007'], 89);
  }
  for (const query of ['123', '7', '07']) {
    check(search, query, ['123'], 456);
  }
  check(search, '"123"', ['007', '026'], 91);
  for (const query of ['猫１２３', '123匹', '猫 026', '#12x', '#1234', '1234', '"#12"']) {
    check(search, query, ['026'], 2);
  }
  for (const query of ['89', '456', '#999', '007 #123', '#7 猫', '猫 １２３']) {
    check(search, query, [], 0);
  }
});

test('regex punctuation is literal, even when incomplete', () => {
  const search = createIndex([
    { id: '301', title: 'C++ [x] (a+)+$ | .* \\', count: 4 },
    { id: '039', title: 'C and x', count: 5 },
  ]);
  for (const query of ['[', 'c++', '(a+)+$', '|', '.*', '\\']) {
    check(search, query, ['301'], 4);
  }
});

test('construction snapshots fields once and results do not leak state', () => {
  let reads = 0;
  const row = { id: '015', get title() { reads++; return 'Moss'; }, count: 3 };
  const records = [row];
  const search = createIndex(records);
  row.id = '099';
  row.count = 5;
  records.length = 0;
  search('moss').ids.push('099');
  check(search, 'mos', ['015'], 3);
  check(search, '', ['015'], 3);
  assert.equal(reads, 1);
  check(createIndex([]), '', [], 0);
});

test('invalid rows, duplicate IDs and unsafe totals fail at construction', () => {
  const valid = { id: '012', title: 'Bud', count: 1 };
  assert.throws(() => createIndex(valid), TypeError);
  assert.throws(() => createIndex([null]), TypeError);
  assert.throws(() => createIndex([valid, { ...valid, title: 'Leaf' }]), /Duplicate id/);
  for (const change of [
    { id: '12' }, { id: 123 }, { id: '12x' }, { title: '　' }, { title: null },
    { count: 0 }, { count: -1 }, { count: 1.5 }, { count: '1' }, { count: NaN },
  ]) {
    assert.throws(() => createIndex([{ ...valid, ...change }]), TypeError);
  }
  const large = { id: '305', title: 'Tree', count: Number.MAX_SAFE_INTEGER };
  assert.throws(() => createIndex([valid, large]), RangeError);
});
