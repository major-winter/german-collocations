import { test } from 'node:test';
import assert from 'node:assert/strict';
import { assertFewRemoved, formatReview, loadableRows, mergeReview, parseReview, type ReviewLine } from './wordPrepositionsReview.ts';

const text =
  'keep\tadjective\tstolz\tauf\tAkkusativ\t459\n' +
  'drop\tnoun\tGehalt\tan\t\t98\n' +
  '?\tnoun\tAngst\tvor\tDativ\t830\n';

const line = (overrides: Partial<ReviewLine> = {}): ReviewLine => ({
  verdict: 'keep', wordClass: 'noun', head: 'Angst', preposition: 'vor', case: 'Dativ', count: 830, ...overrides,
});
const candidate = (overrides: Partial<ReviewLine> = {}) => {
  const { verdict: _verdict, ...rest } = line(overrides);
  return rest;
};

test('parses a review file', () => {
  assert.deepEqual(parseReview(text)[1], line({ verdict: 'drop', head: 'Gehalt', preposition: 'an', case: null, count: 98 }));
});

test('formatting a parsed file gives the same file', () => {
  assert.equal(formatReview(parseReview(text)), text);
});

test('CRLF and a trailing blank line parse to the same lines', () => {
  assert.deepEqual(parseReview(text.replaceAll('\n', '\r\n') + '\r\n'), parseReview(text));
});

test('an empty file has no lines', () => {
  assert.deepEqual(parseReview(''), []);
});

test('a broken line throws and names its number', () => {
  const good = 'keep\tnoun\tAngst\tvor\tDativ\t830\n';
  for (const bad of [
    'kep\tnoun\tSuche\tnach\tDativ\t9',
    'keep\tnoun\tSuche\tnach\tDativ',
    'keep\tverb\tSuche\tnach\tDativ\t9',
    'keep\tnoun\tSuche\tnach\tGenitiv\t9',
    'keep\tnoun\t\tnach\tDativ\t9',
    'keep\tnoun\tSuche\tnach\tDativ\tviel',
    'drop\tnoun\tAngst\tvor\tDativ\t830', // duplicate
  ]) assert.throws(() => parseReview(good + bad + '\n'), /line 2/, bad);
});

test('merge: a new candidate is unreviewed', () => {
  const merged = mergeReview([], [candidate()]);
  assert.deepEqual(merged.lines, [line({ verdict: '?' })]);
  assert.deepEqual(merged.added, merged.lines);
});

test('merge: a verdict survives a changed count', () => {
  for (const verdict of ['keep', 'drop'] as const) {
    const merged = mergeReview([line({ verdict })], [candidate({ count: 900 })]);
    assert.deepEqual(merged.lines, [line({ verdict, count: 900 })]);
    assert.deepEqual([merged.added, merged.recased, merged.removed], [[], [], []]);
  }
});

test('merge: a changed case goes back to unreviewed', () => {
  const merged = mergeReview([line()], [candidate({ case: null })]);
  assert.deepEqual(merged.lines, [line({ verdict: '?', case: null })]);
  assert.deepEqual(merged.recased, merged.lines);
});

test('merge: a vanished candidate is removed and reported', () => {
  const merged = mergeReview([line()], []);
  assert.deepEqual([merged.lines, merged.removed], [[], [line()]]);
});

test('merge: the same spelling as noun and adjective are two candidates', () => {
  const merged = mergeReview([line({ head: 'gut' })], [candidate({ head: 'gut' }), candidate({ head: 'gut', wordClass: 'adjective' })]);
  assert.deepEqual(merged.lines.map((l) => l.verdict), ['keep', '?']);
});

test('loadable: an unreviewed line stops the load with their number', () => {
  assert.throws(() => loadableRows([line(), line({ verdict: '?', head: 'A' }), line({ verdict: '?', head: 'B' })]), /2 unreviewed/);
});

test('loadable: nothing kept stops the load', () => {
  assert.throws(() => loadableRows([line({ verdict: 'drop' })]), /no kept/);
});

test('loadable: ranks follow count and skip dropped lines', () => {
  const rows = loadableRows([
    line({ preposition: 'um', case: null, count: 70 }),
    line({ preposition: 'nach', verdict: 'drop', count: 900 }),
    line({ preposition: 'vor', count: 830 }),
  ]);
  assert.deepEqual(rows, [
    { wordClass: 'noun', head: 'Angst', rank: 1, preposition: 'vor', case: 'Dativ' },
    { wordClass: 'noun', head: 'Angst', rank: 2, preposition: 'um', case: null },
  ]);
});

test('loadable: the same spelling as noun and adjective ranks separately', () => {
  const rows = loadableRows([line({ head: 'gut' }), line({ head: 'gut', wordClass: 'adjective' })]);
  assert.deepEqual(rows.map((r) => r.rank), [1, 1]);
});

test('a preposition or case that cannot be right throws and names its line', () => {
  const good = 'keep\tnoun\tAngst\tvor\tDativ\t830\n';
  for (const bad of [
    'keep\tnoun\tSuche\tnahc\tDativ\t9', // unknown preposition
    'keep\tnoun\tSuche\tnach\tAkkusativ\t9', // "nach" takes the dative
    'keep\tnoun\tSuche\tnach\t\t9', // and always has its case
  ]) assert.throws(() => parseReview(good + bad + '\n'), /line 2/, bad);
});

test('loadable: a third kept line of one head stops the load', () => {
  assert.throws(
    () => loadableRows(['vor', 'um', 'nach'].map((preposition) => line({ preposition }))),
    /more than 2 .*Angst/,
  );
});

test('an export that would remove over 20 % of the reviewed lines, or finds nothing, is refused', () => {
  assert.throws(() => assertFewRemoved(0, 0, 0), /no candidates/);
  assert.throws(() => assertFewRemoved(100, 21, 79), /21 of 100/);
  assert.doesNotThrow(() => assertFewRemoved(100, 20, 80));
  assert.doesNotThrow(() => assertFewRemoved(0, 0, 50));
});
