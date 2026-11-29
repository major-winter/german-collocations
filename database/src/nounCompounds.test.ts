import { test } from 'node:test';
import assert from 'node:assert/strict';
import { findHeads, MIN_COMPOUND_FREQ } from './nounCompounds.ts';

// Noun lemmas with their corpus frequency, the only input the rule needs.
const nouns = new Map<string, number>([
  ['Vertrag', 900],
  ['Kauf', 200],
  ['Arbeit', 3000],
  ['Koalition', 400],
  ['Frage', 5000],
  ['Kontrolle', 800],
  ['Rolle', 700],
  ['Zeit', 9000],
  ['Hoch', 60],
  ['Haus', 4000],
  ['Gott', 500],
  ['Kind', 2000],
  ['Garten', 300],
  ['Recht', 3000],
  ['Mensch', 5000],
  ['Rat', 50],
  ['Hilfe', 1000],
  ['Mit', 8],
]);
const heads = (compound: string) => findHeads(compound, nouns).map((h) => h.head);

test('a plain compound: prefix and head are both nouns', () => {
  assert.deepEqual(heads('Kaufvertrag'), ['Vertrag']);
});

test('a Fugen element between the parts is accepted (-s, -en, -es, -er)', () => {
  assert.deepEqual(heads('Arbeitsvertrag'), ['Vertrag']);
  assert.deepEqual(heads('Koalitionsvertrag'), ['Vertrag']);
  assert.deepEqual(heads('Gotteshaus'), ['Haus']);
  assert.deepEqual(heads('Menschenrecht'), ['Recht']);
  assert.deepEqual(heads('Kinderhaus'), ['Haus']);
  assert.deepEqual(heads('Gartenhaus'), ['Haus']);
});

test('every Fugen element is accepted once, and a bare prefix needs none', () => {
  const small = new Map<string, number>([
    ['Vertrag', 900], ['Land', 100], ['Staat', 100], ['Tag', 100], ['Frau', 100], ['Wort', 100],
  ]);
  const one = (c: string) => findHeads(c, small).map((h) => h.head);
  assert.deepEqual(one('Landesvertrag'), ['Vertrag']); // es
  assert.deepEqual(one('Staatsvertrag'), ['Vertrag']); // s
  assert.deepEqual(one('Frauenvertrag'), ['Vertrag']); // en
  assert.deepEqual(one('Wörtervertrag'), []); // umlaut stems are not handled, by design
  const withE = new Map(small).set('Tage', 100).set('Ross', 100);
  assert.deepEqual(findHeads('Tagevertrag', withE).map((h) => h.head), ['Vertrag']); // e
  assert.deepEqual(findHeads('Rossevertrag', withE).map((h) => h.head), ['Vertrag']);
});

test('the prefix must itself be a noun: Kontrolle is not Kon + Rolle, Nachfrage is not Nach + Frage', () => {
  assert.deepEqual(heads('Kontrolle'), []);
  assert.deepEqual(heads('Nachfrage'), []);
});

test('a prefix under the frequency floor is refused (Mithilfe)', () => {
  assert.deepEqual(heads('Mithilfe'), []);
});

test('a prefix shorter than three letters is refused', () => {
  const small = new Map(nouns).set('Ab', 500);
  assert.deepEqual(findHeads('Abvertrag', small), []);
});

test('a head rarer than the floor or shorter than four letters is refused', () => {
  assert.deepEqual(heads('Kaufrat'), []); // Rat: three letters
  const rare = new Map(nouns).set('Vertrag', 49);
  assert.deepEqual(findHeads('Kaufvertrag', rare), []);
});

test('the compound must be longer than the head and the tail lower-case', () => {
  assert.deepEqual(heads('Vertrag'), []);
  assert.deepEqual(heads('KaufVertrag'), []);
});

test('Hochzeit is accepted: Hoch + Zeit passes the rule, a known false positive (spec: about 1 in 20)', () => {
  assert.deepEqual(heads('Hochzeit'), ['Zeit']);
});

test('a compound with a hyphen is not split', () => {
  assert.deepEqual(heads('Kauf-Vertrag'), []);
});

test('the compound floor is the approved 15', () => {
  assert.equal(MIN_COMPOUND_FREQ, 15);
});
