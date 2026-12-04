import { test } from 'node:test';
import assert from 'node:assert/strict';
import { judgePreposition, splitPrepositionalPhrase, type OblPair } from './prepositionCheck.ts';

const pair = (verb: string, prep: string, noun: string, score: number, phraseNoun = `${prep} ${noun}`): OblPair => ({
  verb,
  prep,
  noun,
  phraseNoun,
  score,
  pairFreq: 100,
  nounShare: 0.1,
  pmi: 5,
  phraseCase: null,
});

// Measured on the local lab data, 2026-11-27 (plan: prepositional check).
const sitzung = [
  pair('teilnehmen', 'an', 'Sitzung', 1201, 'an den Sitzungen'),
  pair('beschließen', 'in', 'Sitzung', 683, 'in seiner Sitzung'),
  pair('einladen', 'zu', 'Sitzung', 241, 'zu den Sitzungen'),
  pair('teilnehmen', 'bei', 'Sitzung', 12, 'bei der Sitzung'),
  pair('teilnehmen', 'mit', 'Sitzung', 5, 'mit der Sitzung'),
];
const einsatz = [
  pair('kommen', 'zu', 'Einsatz', 18761, 'zum Einsatz'),
  pair('kommen', 'auf', 'Einsatz', 569, 'auf Einsätze'),
  pair('kommen', 'in', 'Einsatz', 1, 'in Einsatz'),
];
const diskussion = [pair('sich beteiligen', 'an', 'Diskussion', 354, 'an der Diskussion')];
const besuch = [
  pair('sich freuen', 'auf', 'Besuch', 472, 'auf ihren Besuch'),
  pair('sich freuen', 'über', 'Besuch', 421, 'über den Besuch'),
];
const phrases = (j: { suggestions: { phrase: string }[] }) => j.suggestions.map((s) => s.phrase);

test('splitPrepositionalPhrase keeps noun and verb and names the preposition', () => {
  assert.deepEqual(splitPrepositionalPhrase('an einer Sitzung teilnehmen'), {
    words: ['Sitzung', 'teilnehmen'],
    sich: false,
    particle: null,
    preposition: 'an',
    prepositionTyped: 'an',
  });
  assert.equal(splitPrepositionalPhrase('sich an der Diskussion beteiligen')?.sich, true);
});

test('splitPrepositionalPhrase maps contractions, also capitalised at the start', () => {
  const zur = splitPrepositionalPhrase('Zur Verfügung stellen');
  assert.equal(zur?.preposition, 'zu');
  assert.equal(zur?.prepositionTyped, 'Zur');
  assert.deepEqual(zur?.words, ['Verfügung', 'stellen']);
  assert.equal(splitPrepositionalPhrase('im Mittelpunkt stehen')?.preposition, 'in');
  assert.equal(splitPrepositionalPhrase('kommt zum Einsatz')?.preposition, 'zu');
});

test('splitPrepositionalPhrase leaves a trailing particle a particle', () => {
  assert.equal(splitPrepositionalPhrase('legt eine Pause ein'), null);
  assert.equal(splitPrepositionalPhrase('nimmt ein Foto auf'), null);
});

test('splitPrepositionalPhrase rejects two prepositions, none, or no verb', () => {
  assert.equal(splitPrepositionalPhrase('bis zum Ende warten'), null);
  assert.equal(splitPrepositionalPhrase('Entscheidung treffen'), null);
  assert.equal(splitPrepositionalPhrase('an der Sitzung'), null);
});

test('judgePreposition: the usual preposition is usual', () => {
  const j = judgePreposition('teilnehmen', false, 'an', sitzung);
  assert.equal(j.verdict, 'usual');
  assert.equal(j.matched?.phrase, 'an den Sitzungen teilnehmen');
  assert.deepEqual(j.suggestions, []);
});

test('judgePreposition: a preposition far below the best one is another preposition', () => {
  const j = judgePreposition('teilnehmen', false, 'bei', sitzung);
  assert.equal(j.verdict, 'unusual');
  assert.equal(j.otherPreposition, true);
  assert.deepEqual(phrases(j), ['an den Sitzungen teilnehmen']);
});

test('judgePreposition: a weak pair in the data is not usual', () => {
  const j = judgePreposition('kommen', false, 'in', einsatz);
  assert.equal(j.verdict, 'unusual');
  assert.equal(j.otherPreposition, true);
  assert.deepEqual(phrases(j), ['zum Einsatz kommen']);
});

test('judgePreposition: a verb without pairs for the noun gets pairs with the typed preposition', () => {
  const j = judgePreposition('machen', false, 'an', sitzung);
  assert.equal(j.verdict, 'unusual');
  assert.equal(j.otherPreposition, false);
  assert.deepEqual(j.suggestions.map((s) => s.partnerWord), ['teilnehmen']);
});

test('judgePreposition: without pairs for the typed preposition, the noun\'s top pairs', () => {
  const j = judgePreposition(null, false, 'über', sitzung);
  assert.equal(j.otherPreposition, false);
  assert.deepEqual(j.suggestions.map((s) => s.partnerWord), ['teilnehmen', 'beschließen', 'einladen']);
});

test('judgePreposition: a dropped sich still matches the reflexive pair', () => {
  const j = judgePreposition('beteiligen', false, 'an', diskussion);
  assert.equal(j.verdict, 'usual');
  assert.equal(j.matched?.phrase, 'sich an der Diskussion beteiligen');
  assert.equal(j.matched?.partnerWord, 'beteiligen');
});

test('judgePreposition: a usual preposition names a stronger one of the same verb', () => {
  const j = judgePreposition('freuen', true, 'über', besuch);
  assert.equal(j.verdict, 'usual');
  assert.deepEqual(phrases(j), ['sich auf ihren Besuch freuen']);
});

test('judgePreposition: no pair above the floor is no data', () => {
  const j = judgePreposition('teilnehmen', false, 'mit', [pair('teilnehmen', 'mit', 'Sitzung', 5)]);
  assert.equal(j.verdict, 'noData');
  assert.deepEqual(j.suggestions, []);
});

// Decision #78: learner-style input.

test('splitPrepositionalPhrase reads a sentence with a subject pronoun and a split particle', () => {
  assert.deepEqual(splitPrepositionalPhrase('Ich nehme an der Sitzung teil'), {
    words: ['nehme', 'Sitzung'],
    sich: false,
    particle: 'teil',
    preposition: 'an',
    prepositionTyped: 'an',
  });
  assert.equal(splitPrepositionalPhrase('nimmt an der Sitzung teil')?.particle, 'teil');
});

test('splitPrepositionalPhrase drops an adjective after the determiner or the preposition', () => {
  assert.deepEqual(splitPrepositionalPhrase('an einer wichtigen Sitzung teilnehmen')?.words, ['Sitzung', 'teilnehmen']);
  assert.deepEqual(splitPrepositionalPhrase('an wichtigen Sitzungen teilnehmen')?.words, ['Sitzungen', 'teilnehmen']);
  assert.deepEqual(splitPrepositionalPhrase('Ich warte auf eine schnelle Antwort')?.words, ['warte', 'Antwort']);
});

test('splitPrepositionalPhrase drops an agreeing reflexive; the verdict finds the sich pair', () => {
  const j = splitPrepositionalPhrase('Ich freue mich auf den Besuch');
  assert.equal(j?.sich, false);
  assert.deepEqual(j?.words, ['freue', 'Besuch']);
  assert.deepEqual(splitPrepositionalPhrase('Wir interessieren uns für Musik')?.words, ['interessieren', 'Musik']);
  assert.equal(judgePreposition('freuen', false, 'auf', besuch).matched?.phrase, 'sich auf ihren Besuch freuen');
});

test('splitPrepositionalPhrase never drops a contraction as an adjective', () => {
  // "zum" sits between a preposition and the noun, but is a preposition itself.
  assert.equal(splitPrepositionalPhrase('bis zum Ende warten'), null);
});

// Decision #123.
test('judgePreposition: a missing verb is not confirmed unless chance predicts it', () => {
  const vermieter = [
    pair('sprechen', 'mit', 'Vermieter', 44, 'mit dem Vermieter'),
    pair('sich einigen', 'mit', 'Vermieter', 30, 'mit dem Vermieter'),
  ];
  const reden = judgePreposition('reden', false, 'mit', vermieter, 0.0002);
  assert.equal(reden.verdict, 'notConfirmed');
  assert.deepEqual(reden.suggestions.map((s) => s.phrase), ['mit dem Vermieter sprechen', 'sich mit dem Vermieter einigen']);

  const likely = judgePreposition('reden', false, 'mit', vermieter, 0.01); // 1,000 x 0.01 = 10 expected
  assert.equal(likely.verdict, 'unusual');
  assert.deepEqual(likely.suggestions, []); // neither means "reden"
});

test('judgePreposition: a listed pair at chance level is not confirmed', () => {
  const pairs = [pair('gehen', 'zu', 'Arzt', 400, 'zum Arzt'), { ...pair('warten', 'auf', 'Arzt', 20, 'auf den Arzt'), pmi: 0.5 }];
  assert.equal(judgePreposition('warten', false, 'auf', pairs).verdict, 'notConfirmed');
  assert.equal(judgePreposition('gehen', false, 'zu', pairs).verdict, 'usual');
});

test('judgePreposition: the verb with another preposition stays unusual', () => {
  const pairs = [pair('warten', 'auf', 'Antwort', 900, 'auf eine Antwort')];
  const result = judgePreposition('warten', false, 'für', pairs);
  assert.equal(result.verdict, 'unusual');
  assert.equal(result.otherPreposition, true);
});
