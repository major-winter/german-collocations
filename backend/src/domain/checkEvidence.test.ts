import { test } from 'node:test';
import assert from 'node:assert/strict';
import { absentVerdict, expectedCount, isLightVerb, nounTotalOf, sameMeaning } from './checkEvidence.ts';

test('nounTotalOf reads the noun total back from pair_freq / noun_share', () => {
  assert.equal(nounTotalOf([{ pairFreq: 117, nounShare: 0.2272 }]), 117 / 0.2272);
  assert.equal(nounTotalOf([{ pairFreq: 5, nounShare: null }, { pairFreq: 10, nounShare: 0.5 }]), 20);
  assert.equal(nounTotalOf([{ pairFreq: 5, nounShare: null }]), null);
  assert.equal(nounTotalOf([]), null);
});

test('expectedCount is the noun total times the verb share, unknown without either', () => {
  assert.equal(expectedCount(1000, 0.015), 15);
  assert.equal(expectedCount(null, 0.015), null);
  assert.equal(expectedCount(1000, null), null);
});

test('isLightVerb names the support verbs learners swap, with or without sich', () => {
  for (const v of ['machen', 'tun', 'geben', 'nehmen', 'haben', 'sich machen']) assert.equal(isLightVerb(v), true, v);
  // Not motion verbs: "zu einem Freund gehen" is free, not a wrong support verb.
  for (const v of ['spielen', 'verlängern', 'reden', 'interessieren', 'gehen', 'kommen']) assert.equal(isLightVerb(v), false, v);
});

test('absentVerdict: unusual only with a light verb or enough expected uses', () => {
  assert.equal(absentVerdict('machen', 0.5), 'unusual'); // "Kritik machen": light verb
  assert.equal(absentVerdict('fragen', 6.1), 'unusual'); // "eine Frage fragen": 6 uses expected, none listed
  assert.equal(absentVerdict('reden', 0.0), 'notConfirmed'); // "mit Vermieter reden": the corpus is too small
  assert.equal(absentVerdict('verlängern', 0.1), 'notConfirmed'); // "Aufenthaltstitel verlängern"
  assert.equal(absentVerdict('verlängern', null), 'notConfirmed'); // a verb with no listed pair at all
  assert.equal(absentVerdict(null, 50), 'notConfirmed'); // a verb form the lab has no lemma for
});

test('sameMeaning: only for a support verb or the noun\'s own verb', () => {
  assert.equal(sameMeaning('machen', 'üben', 'Kritik'), true);
  // A shared base is no shared meaning.
  assert.equal(sameMeaning('suchen', 'durchsuchen', 'Wohnung'), false);
  assert.equal(sameMeaning('schließen', 'beschließen', 'Vertrag'), false);
  assert.equal(sameMeaning('fragen', 'stellen', 'Frage'), true);
  assert.equal(sameMeaning('sich interessieren', 'sich begeistern', 'Sport'), false);
  assert.equal(sameMeaning('schließen', 'verlängern', 'Vertrag'), false);
  assert.equal(sameMeaning('reden', 'sich einigen', 'Vermieter'), false);
  assert.equal(sameMeaning('bringen', 'stellen', 'Verfügung'), true); // a light verb takes any partner
  assert.equal(sameMeaning(null, 'treffen', 'Entscheidung'), false);
});
