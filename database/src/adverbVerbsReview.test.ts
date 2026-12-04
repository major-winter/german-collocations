import { test } from 'node:test';
import assert from 'node:assert/strict';
import { keptPairs, parseAdverbReview, parseAdverbExampleLine } from './adverbVerbsReview.ts';

const text =
  'keep\tablehnen\tstrikt\tstrikt ablehnen\t812.5\t140\n' +
  'drop\tauslösen\tweltweit\tweltweit auslösen\t40.1\t12\n' +
  'keep\tsich treffen\tregelmäßig\tsich regelmäßig treffen\t481.74\t104\n';

test('parses a review file', () => {
  assert.deepEqual(parseAdverbReview(text)[2], {
    verdict: 'keep', verb: 'sich treffen', adverb: 'regelmäßig', phrase: 'sich regelmäßig treffen', score: 481.74, frequency: 104,
  });
});

test('CRLF and blank lines parse to the same lines', () => {
  assert.deepEqual(parseAdverbReview(text.replaceAll('\n', '\r\n') + '\r\n'), parseAdverbReview(text));
});

test('a broken line throws with its number, since the file is edited by hand', () => {
  assert.throws(() => parseAdverbReview('keep\tablehnen\tstrikt\tstrikt ablehnen\t812.5\n'), /line 1 is malformed/);
  assert.throws(() => parseAdverbReview('yes\tablehnen\tstrikt\tstrikt ablehnen\t812.5\t140\n'), /line 1 is malformed/);
  assert.throws(() => parseAdverbReview('keep\tablehnen\tstrikt\tstrikt ablehnen\tx\t140\n'), /line 1 is malformed/);
  assert.throws(() => parseAdverbReview('keep\tablehnen\tstrikt\t\t812.5\t140\n'), /line 1 is malformed/);
});

test('a repeated verb and adverb throws', () => {
  assert.throws(() => parseAdverbReview(text + 'drop\tablehnen\tstrikt\tstrikt abgelehnt\t1\t5\n'), /line 4 repeats/);
});

test('only the kept lines load', () => {
  assert.deepEqual(keptPairs(parseAdverbReview(text)).map((p) => p.adverb), ['strikt', 'regelmäßig']);
});

test('an unreviewed line, or no kept line, refuses the load', () => {
  assert.throws(() => keptPairs(parseAdverbReview(text + '?\tvermissen\tsehr\tsehr vermissen\t30\t9\n')), /1 unreviewed/);
  assert.throws(() => keptPairs(parseAdverbReview('drop\tauslösen\tweltweit\tweltweit auslösen\t40.1\t12\n')), /no kept lines/);
});

test('an example line: verb, adverb, rank, sentence and the two written words', () => {
  assert.deepEqual(parseAdverbExampleLine('ablehnen\tstrikt\t1\tDer Großteil lehnt das strikt ab.\tstrikt\tlehnt'), {
    verb: 'ablehnen', adverb: 'strikt', rank: 1, sentence: 'Der Großteil lehnt das strikt ab.', adverbSurface: 'strikt', verbSurface: 'lehnt',
  });
  assert.equal(parseAdverbExampleLine('ablehnen\tstrikt\tone\tSatz.\tstrikt\tlehnt'), null);
  assert.equal(parseAdverbExampleLine('ablehnen\tstrikt\t1\tSatz.\tstrikt'), null);
  assert.equal(parseAdverbExampleLine('ablehnen\tstrikt\t1\t\tstrikt\tlehnt'), null);
});
