import { test } from 'node:test';
import assert from 'node:assert/strict';
import { assertNounFormsLoadable, parseNounFormsLine } from './nounFormsTsv.ts';

test('parses a noun forms line', () => {
  assert.deepEqual(parseNounFormsLine('Wort\tWortes\tWorte / Wörter\tf'), {
    noun: 'Wort',
    genitiv: 'Wortes',
    plural: 'Worte / Wörter',
    keinPlural: false,
  });
});

test('an empty genitive or plural is null, not an empty string', () => {
  assert.deepEqual(parseNounFormsLine('Frage\t\tFragen\tf'), {
    noun: 'Frage',
    genitiv: null,
    plural: 'Fragen',
    keinPlural: false,
  });
  assert.deepEqual(parseNounFormsLine('Menschheit\t\t\tt'), {
    noun: 'Menschheit',
    genitiv: null,
    plural: null,
    keinPlural: true,
  });
});

test('rejects a wrong column count, an empty noun and a bad flag', () => {
  assert.equal(parseNounFormsLine('Wort\tWortes\tWorte'), null);
  assert.equal(parseNounFormsLine('Wort\tWortes\tWorte\tf\textra'), null);
  assert.equal(parseNounFormsLine('\tWortes\tWorte\tf'), null);
  assert.equal(parseNounFormsLine('Wort\tWortes\tWorte\t'), null);
  assert.equal(parseNounFormsLine('Wort\tWortes\tWorte\ttrue'), null);
});

test('a row with neither form nor kein_plural says nothing and is malformed', () => {
  assert.equal(parseNounFormsLine('Frage\t\t\tf'), null);
});

test('refuses an empty or mostly malformed file', () => {
  assert.throws(() => assertNounFormsLoadable(0, 0), /no noun forms/);
  assert.throws(() => assertNounFormsLoadable(1000, 11), /malformed/);
  assert.doesNotThrow(() => assertNounFormsLoadable(1000, 10));
});
