import { test } from 'node:test';
import assert from 'node:assert/strict';
import { assertNounCompoundsLoadable, parseNounCompoundsLine } from './nounCompoundsTsv.ts';

test('parses a noun compounds line', () => {
  assert.deepEqual(parseNounCompoundsLine('Vertrag\tKoalitionsvertrag\t458'), {
    head: 'Vertrag',
    compound: 'Koalitionsvertrag',
    frequency: 458,
  });
});

test('rejects a wrong column count, an empty field, a bad frequency and a compound that is not longer', () => {
  assert.equal(parseNounCompoundsLine('Vertrag\tKaufvertrag'), null);
  assert.equal(parseNounCompoundsLine('Vertrag\tKaufvertrag\t3\textra'), null);
  assert.equal(parseNounCompoundsLine('\tKaufvertrag\t3'), null);
  assert.equal(parseNounCompoundsLine('Vertrag\t\t3'), null);
  assert.equal(parseNounCompoundsLine('Vertrag\tKaufvertrag\tviel'), null);
  assert.equal(parseNounCompoundsLine('Vertrag\tKaufvertrag\t0'), null);
  assert.equal(parseNounCompoundsLine('Vertrag\tVertrag\t5'), null);
});

test('refuses an empty or mostly malformed file', () => {
  assert.throws(() => assertNounCompoundsLoadable(0, 0), /no noun compounds/);
  assert.throws(() => assertNounCompoundsLoadable(1000, 11), /malformed/);
  assert.doesNotThrow(() => assertNounCompoundsLoadable(1000, 10));
});
