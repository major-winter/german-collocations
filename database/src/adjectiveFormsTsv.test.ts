import { test } from 'node:test';
import assert from 'node:assert/strict';
import { assertAdjectiveFormsLoadable, parseAdjectiveFormsLine } from './adjectiveFormsTsv.ts';

test('parses an adjective forms line', () => {
  assert.deepEqual(parseAdjectiveFormsLine('gut\tbesser\tam besten'), {
    adjective: 'gut',
    komparativ: 'besser',
    superlativ: 'am besten',
  });
});

test('rejects a wrong column count and an empty field', () => {
  assert.equal(parseAdjectiveFormsLine('gut\tbesser'), null);
  assert.equal(parseAdjectiveFormsLine('gut\tbesser\tam besten\textra'), null);
  assert.equal(parseAdjectiveFormsLine('gut\t\tam besten'), null);
  assert.equal(parseAdjectiveFormsLine('\tbesser\tam besten'), null);
});

test('refuses an empty or mostly malformed file', () => {
  assert.throws(() => assertAdjectiveFormsLoadable(0, 0), /no adjective forms/);
  assert.throws(() => assertAdjectiveFormsLoadable(1000, 11), /malformed/);
  assert.doesNotThrow(() => assertAdjectiveFormsLoadable(1000, 10));
});
