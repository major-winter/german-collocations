import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseNounDeclensionsLine } from './nounDeclensionsTsv.ts';

test('parses a full row', () => {
  assert.deepEqual(
    parseNounDeclensionsLine('Tisch\tTisch\tTisch\tTisch\tTisches\tTische\tTische\tTischen\tTische'),
    {
      noun: 'Tisch',
      singular: ['Tisch', 'Tisch', 'Tisch', 'Tisches'],
      plural: ['Tische', 'Tische', 'Tischen', 'Tische'],
    },
  );
});

test('a singular-only row has plural null', () => {
  assert.deepEqual(parseNounDeclensionsLine('Montag\tMontag\tMontag\tMontag\tMontags\t\t\t\t'), {
    noun: 'Montag',
    singular: ['Montag', 'Montag', 'Montag', 'Montags'],
    plural: null,
  });
});

test('a partly empty plural is malformed', () => {
  assert.equal(parseNounDeclensionsLine('Tisch\tTisch\tTisch\tTisch\tTisches\tTische\tTische\t\tTische'), null);
});

test('an empty singular cell or a wrong field count is malformed', () => {
  assert.equal(parseNounDeclensionsLine('Tisch\tTisch\t\tTisch\tTisches\tTische\tTische\tTischen\tTische'), null);
  assert.equal(parseNounDeclensionsLine('\tTisch\tTisch\tTisch\tTisches\t\t\t\t'), null);
  assert.equal(parseNounDeclensionsLine('Tisch\tTisch\tTisch\tTisch\tTisches'), null);
  assert.equal(parseNounDeclensionsLine('Tisch\tTisch\tTisch\tTisch\tTisches\t\t\t\t\textra'), null);
});
