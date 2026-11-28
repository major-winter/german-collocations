import { test } from 'node:test';
import assert from 'node:assert/strict';
import { assertFormsLoadable, parseVerbFormsLine } from './verbFormsTsv.ts';

test('parses a verb forms line', () => {
  assert.deepEqual(parseVerbFormsLine('treffen\ttrifft\ttraf\tgetroffen\thaben'), {
    verb: 'treffen',
    praesens: 'trifft',
    praeteritum: 'traf',
    partizip: 'getroffen',
    hilfsverb: 'haben',
  });
});

test('keeps the particle of a separable verb', () => {
  const row = parseVerbFormsLine('anfangen\tfängt an\tfing an\tangefangen\tbeide');
  assert.equal(row?.praesens, 'fängt an');
  assert.equal(row?.hilfsverb, 'beide');
});

test('rejects a short line, an empty field and an unknown auxiliary', () => {
  assert.equal(parseVerbFormsLine('treffen\ttrifft\ttraf\tgetroffen'), null);
  assert.equal(parseVerbFormsLine('treffen\ttrifft\t\tgetroffen\thaben'), null);
  assert.equal(parseVerbFormsLine('treffen\ttrifft\ttraf\tgetroffen\tkönnen'), null);
  assert.equal(parseVerbFormsLine('treffen\ttrifft\ttraf\tgetroffen\thaben\textra'), null);
});

test('refuses an empty or mostly malformed file', () => {
  assert.throws(() => assertFormsLoadable(0, 0), /no verb forms/);
  assert.throws(() => assertFormsLoadable(1000, 11), /malformed/);
  assert.doesNotThrow(() => assertFormsLoadable(1000, 10));
});
