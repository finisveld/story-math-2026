import assert from 'node:assert/strict';
import { test } from 'node:test';
import { makeLink, makePageLink, readLink } from './links.mjs';

const web = 'https://reader.example/books/long.html?source=long&progress=1#intro';
const local = 'file:///C:/My%20Books/Volume%201/Long%20Edition.html?source=long#intro';
const long = Object.freeze(['intro', 'detail', 'part-2', 'end']);
const short = Object.freeze(['part-2', 'end', 'credits']);
const mark = Object.freeze({ id: 'part-2', fraction: 0.375, fallback: 'end' });
const received = { id: 'part-2', fraction: 0.375, fallback: null };

test('hosted transfer replaces the destination hash and progress, not other params', () => {
  const dest = '/summary/?tag=a%20b&progress=0&tag=c%2Bd&progress=1&empty=#old';
  const href = makeLink(web, dest, mark, short);
  const target = new URL(href);
  assert.equal(target.origin, 'https://reader.example');
  assert.equal(target.pathname, '/summary/');
  assert.equal(target.hash, '#part-2');
  assert.deepEqual([...target.searchParams], [
    ['tag', 'a b'], ['progress', '0.375'], ['tag', 'c+d'], ['empty', ''],
  ]);
  assert.deepEqual(readLink(href, short), received);
});

test('native route resolution, default ports and independently ordered layouts', () => {
  const href = makeLink(web, 'https://READER.example:443/short/', mark, short);
  assert.equal(href, 'https://reader.example/short/?progress=0.375#part-2');
  const back = makeLink(href, '/books/long.html', readLink(href, short), long);
  assert.equal(back, 'https://reader.example/books/long.html?progress=0.375#part-2');
  assert.deepEqual(readLink(back, long), received);
  assert.equal(readLink(back, ['intro', 'end']), null);
  assert.equal(makeLink('http://localhost:8080/books/', './short/', mark, short),
    'http://localhost:8080/books/short/?progress=0.375#part-2');
});

test('an omitted scene uses only its explicit fallback and resets progress', () => {
  const stale = { id: 'detail', fraction: 0.94, fallback: 'part-2' };
  const href = makeLink(web, 'short.html', stale, short);
  assert.equal(href, 'https://reader.example/books/short.html?progress=0#part-2');
  assert.deepEqual(readLink(href, short), { id: 'part-2', fraction: 0, fallback: null });
  assert.equal(makeLink(web, 'short.html', stale, ['intro', 'end']), null);
  assert.equal(makeLink(web, 'short.html', { ...stale, fallback: null }, short), null);
  assert.equal(makeLink(web, 'short.html', mark, []), null);
});

test('fractional progress round trips without fixed-place rounding', () => {
  for (const fraction of [0, Number.MIN_VALUE, 1e-10, 1 / 123456789, 0.12345678901234566,
    1 - Number.EPSILON, 1]) {
    const href = makeLink(web, 'short.html', { ...mark, fraction }, short);
    assert.equal(new URL(href).searchParams.get('progress'), String(fraction));
    assert.deepEqual(readLink(href, short), { ...received, fraction });
  }
});

test('a portable Windows pair keeps escaped spaces, the drive and the directory', () => {
  const href = makeLink(local, './Short%20Edition.html?view=print#unused', mark, short);
  assert.equal(href,
    'file:///C:/My%20Books/Volume%201/Short%20Edition.html?view=print&progress=0.375#part-2');
  assert.deepEqual(readLink(href, short), received);
  const back = makeLink(href, 'Long Edition.html', readLink(href, short), long);
  assert.equal(back,
    'file:///C:/My%20Books/Volume%201/Long%20Edition.html?progress=0.375#part-2');
  assert.deepEqual(readLink(back, long), received);
});

test('Unicode paths and an escaped filename delimiter survive on web and file URLs', () => {
  for (const root of ['https://reader.example/', 'file:///']) {
    const href = makeLink(`${root}本/long.html`, 'résumé%23一.html?label=本/1', mark, short);
    const target = new URL(href);
    assert.equal(target.pathname, '/%E6%9C%AC/r%C3%A9sum%C3%A9%23%E4%B8%80.html');
    assert.equal(target.searchParams.get('label'), '本/1');
    assert.deepEqual(readLink(href, short), received);
  }
});

test('plain anchors start at zero and valid percent escapes are decoded once', () => {
  assert.deepEqual(readLink('https://reader.example/?view=1#part-2', short),
    { ...received, fraction: 0 });
  assert.deepEqual(readLink('file:///book/short.html#p%61rt%2D2', short),
    { ...received, fraction: 0 });
});

test('absent, unknown and malformed fragments never select a nearby scene', () => {
  for (const suffix of ['', '#', '#intro', '#Part-2', '#part-2#end', '#part-2?',
    '#part-2%', '#part-2%FF', '#p%2561rt-2', '#part-2 ', '#pa\nrt-2', '#part-2%00']) {
    assert.equal(readLink(`https://reader.example/?progress=0.5${suffix}`, short), null, suffix);
  }
});

test('rejects ambiguous, malformed and out-of-range progress', () => {
  for (const query of ['progress', 'progress=', 'progress=%20', 'progress=+0.5',
    'progress=0.5x', 'progress=0.50', 'progress=NaN', 'progress=Infinity', 'progress=0x1',
    'progress=-0.1', 'progress=1.1', 'progress=1e-900', 'progress=0&%70rogress=1']) {
    assert.equal(readLink(`https://reader.example/?${query}#part-2`, short), null, query);
  }
  for (const fraction of [-0.1, 1.1, NaN, Infinity, '0.5', null, undefined]) {
    assert.equal(makeLink(web, 'short.html', { ...mark, fraction }, short), null);
  }
});

test('bad inputs, malformed marks and invalid scene lists return null', () => {
  for (const url of [null, undefined, {}, '', '#part-2', 'https://[bad#part-2',
    'ftp://reader.example/#part-2', 'file://server/share/long.html#part-2',
    'file:////server/share/long.html#part-2', 'file:///%5C%5Cserver/share/long.html#part-2',
    'data:text/plain,x#part-2', 'https://user@reader.example/#part-2']) {
    assert.equal(makeLink(url, 'short.html', mark, short), null);
    assert.equal(readLink(url, short), null);
  }
  for (const ids of [null, 'part-2', ['part-2', 'part-2'], ['part-2', 'Bad'], ['part-2', 7]]) {
    assert.equal(makeLink(web, 'short.html', mark, ids), null);
    assert.equal(readLink('https://reader.example/#part-2', ids), null);
  }
  for (const bad of [null, {}, { ...mark, id: 'Part-2' }, { ...mark, id: 'a/b' }]) {
    assert.equal(makeLink(web, 'short.html', bad, short), null);
  }
});

test('web targets must stay on the same HTTP(S) origin', () => {
  for (const dest of ['https://other.example/short', '//other.example/short',
    'https://reader.example:8443/short', 'http://reader.example/short',
    'https://user@reader.example/short', 'blob:https://reader.example/short',
    'file:///short.html', 'javascript:void(0)', 'data:text/plain,short']) {
    assert.equal(makeLink(web, dest, mark, short), null, dest);
  }
});

test('rejects traversal before normalization and requires an authored path', () => {
  for (const base of [web, local]) {
    for (const dest of [null, {}, '', '?mode=1', '#intro', '../short.html',
      'nested/../short.html', '%2e./short.html', '..\\short.html', '..%2fshort.html',
      '%2E%2E%5Cshort.html', 'short%00.html', 'short%XX.html']) {
      assert.equal(makeLink(base, dest, mark, short), null, String(dest));
    }
  }
});

test('local destinations must be sibling names, not absolute paths or authorities', () => {
  for (const dest of ['.', './', '%2e', '%2e%2e', 'dir/short.html', '/short.html',
    'file:///C:/My%20Books/Volume%201/short.html', 'file:short.html', '//server/short.html',
    'https://reader.example/short', 'D:/short.html', 'D:\\short.html', 'D:short.html',
    'D%3Ashort.html', 'D|short.html', 'dir%2Fshort.html', 'dir%5cshort.html']) {
    assert.equal(makeLink(local, dest, mark, short), null, dest);
  }
});

const bookDir = 'file:///D:/Users/Zo%C3%AB/My%20Books/%E6%9C%AC%202/';
const longPage = `${bookDir}index.html`;
const shortPage = `${bookDir}short/index.html`;
const toShort = './short/index.html';
const toLong = '../index.html';

test('nested Windows build round trips Unicode, spaces and full progress in both directions', () => {
  const start = 'file:///D:/Users/Zoë/My%20Books/本%202/index.html?layout=wide&progress=1#intro';
  const fraction = 1 / 123456789;
  const there = makePageLink(start, toShort, { ...mark, fraction }, short);
  assert.equal(there, `${shortPage}?progress=${fraction}#part-2`);
  const saved = readLink(there, short);
  assert.deepEqual(saved, { ...received, fraction });
  const back = makePageLink(there, toLong, saved, long);
  assert.equal(back, `${longPage}?progress=${fraction}#part-2`);
  assert.deepEqual(readLink(back, long), saved);

  // The general-purpose API still rejects both non-sibling paths.
  assert.equal(makeLink(start, toShort, mark, short), null);
  assert.equal(makeLink(there, toLong, saved, long), null);
});

test('nested pages use the same long-only fallback and mark validation', () => {
  const detail = { id: 'detail', fraction: 0.9, fallback: 'end' };
  const href = makePageLink(longPage, toShort, detail, short);
  assert.equal(href, `${shortPage}?progress=0#end`);
  assert.deepEqual(readLink(href, short), { id: 'end', fraction: 0, fallback: null });
  assert.equal(makePageLink(longPage, toShort, detail, ['part-2']), null);
  assert.equal(makePageLink(longPage, toShort, { ...detail, fraction: NaN }, short), null);
  assert.equal(makePageLink(shortPage, toLong, mark, ['part-2', 'part-2']), null);
  assert.equal(makePageLink(shortPage, toLong, null, long), null);
});

test('ordinary sibling links and web routes retain makeLink behavior', () => {
  for (const [source, dest] of [[longPage, './Other%20Edition.html?view=print'],
    [shortPage, 'notes.html'], [web, toShort], ['https://reader.example/short/index.html', toLong],
    [web, 'https://other.example/short/'], [local, 'other/index.html']]) {
    assert.equal(makePageLink(source, dest, mark, short), makeLink(source, dest, mark, short), dest);
  }
});

test('nested file edges require the matching source page and direction', () => {
  for (const source of [local, `${bookDir}myindex.html`, `${bookDir}Index.html`, shortPage,
    'file://server/share/index.html', 'file:///D:/Books\\index.html', 'not a URL']) {
    assert.equal(makePageLink(source, toShort, mark, short), null, source);
  }
  for (const source of [longPage, `${bookDir}notshort/index.html`, `${bookDir}Short/index.html`,
    `${bookDir}short/other.html`, `${bookDir}short\\index.html`, `${bookDir}short/./index.html`,
    `${bookDir}short%2Findex.html`, `${longPage}?from=/short/index.html`]) {
    assert.equal(makePageLink(source, toLong, mark, long), null, source);
  }
});

test('nested file destinations must be literal, not equivalent paths or decorated URLs', () => {
  for (const dest of ['short/index.html', './Short/index.html', './short/Index.html',
    './short/index.html?view=print', './short/index.html#end', './short//index.html',
    './short/./index.html', '.\\short\\index.html', './short%2Findex.html',
    './%73hort/index.html', './other/index.html', shortPage]) {
    assert.equal(makePageLink(longPage, dest, mark, short), null, dest);
  }
  for (const dest of ['../../index.html', './../index.html', '../Index.html', '../other.html',
    '../index.html?', '../index.html#end', '..\\index.html', '%2e%2e/index.html',
    '..%2Findex.html', '..%5Cindex.html', '../%69ndex.html', longPage]) {
    assert.equal(makePageLink(shortPage, dest, mark, long), null, dest);
  }
});

test('language changes preserve progress only on matching nested story pages', () => {
  const root = bookDir + 'math-2026/';
  for (const [from, edge, to] of [
    ['index.html', 'en/index.html', 'en/index.html'],
    ['en/index.html', '../index.html', 'index.html'],
    ['short/index.html', '../en/short/index.html', 'en/short/index.html'],
    ['en/short/index.html', '../../short/index.html', 'short/index.html'],
  ]) {
    const href = makePageLink(root + from, edge, mark, long);
    assert.equal(href.split('?')[0], root + to);
    assert.equal(readLink(href, long).fraction, mark.fraction);
    assert.equal(makePageLink(bookDir + from, edge, mark, long), null);
    assert.equal(makePageLink(root + from, edge + '#end', mark, long), null);
  }
});
