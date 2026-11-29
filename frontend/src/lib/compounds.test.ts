import { test } from 'node:test';
import assert from 'node:assert/strict';
import { compoundParts, compoundsSplit, moreCompoundsLabel, COMPOUNDS_SHOWN } from './compounds.ts';

test('splits a compound at the headword: the prefix keeps its Fugen element', () => {
  assert.deepEqual(compoundParts('Koalitionsvertrag', 'Vertrag'), { prefix: 'Koalitions', head: 'vertrag' });
  assert.deepEqual(compoundParts('Hauptrolle', 'Rolle'), { prefix: 'Haupt', head: 'rolle' });
});

test('a compound that does not end in the headword stays whole, as plain ink', () => {
  assert.deepEqual(compoundParts('Vertrauensfrage', 'Vertrag'), { prefix: 'Vertrauensfrage', head: '' });
  assert.deepEqual(compoundParts('Vertrag', 'Vertrag'), { prefix: 'Vertrag', head: '' });
});

test('the head part is matched case-insensitively and keeps the compound spelling', () => {
  assert.deepEqual(compoundParts('Gotteshaus', 'Haus'), { prefix: 'Gottes', head: 'haus' });
});

test('twelve are shown, the rest folds away; nothing folds for twelve or fewer', () => {
  const items = Array.from({ length: 24 }, (_, i) => ({ lemma: `X${i}haus`, frequency: 24 - i }));
  const { shown, rest } = compoundsSplit(items);
  assert.equal(COMPOUNDS_SHOWN, 12);
  assert.equal(shown.length, 12);
  assert.equal(rest.length, 12);
  assert.deepEqual(compoundsSplit(items.slice(0, 12)).rest, []);
  assert.deepEqual(compoundsSplit(items.slice(0, 5)).shown.length, 5);
});

test('the fold label counts the hidden compounds', () => {
  assert.equal(moreCompoundsLabel(12), '12 weitere anzeigen');
  assert.equal(moreCompoundsLabel(1), '1 weitere anzeigen');
});
