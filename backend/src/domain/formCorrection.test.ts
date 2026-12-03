import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { NounDeclension } from '@collocations/types';
import { correctForm, type NounGrammar } from './formCorrection.ts';

const forms = (sg: string[], pl: string[] | null): NounDeclension => ({
  singular: { nominativ: sg[0], akkusativ: sg[1], dativ: sg[2], genitiv: sg[3] },
  plural: pl && { nominativ: pl[0], akkusativ: pl[1], dativ: pl[2], genitiv: pl[3] },
});
const antwort: NounGrammar = { gender: 'die', declension: forms(['Antwort', 'Antwort', 'Antwort', 'Antwort'], ['Antworten', 'Antworten', 'Antworten', 'Antworten']) };
const mann: NounGrammar = { gender: 'der', declension: forms(['Mann', 'Mann', 'Mann', 'Mannes'], ['Männer', 'Männer', 'Männern', 'Männer']) };
const arzt: NounGrammar = { gender: 'der', declension: forms(['Arzt', 'Arzt', 'Arzt', 'Arztes'], ['Ärzte', 'Ärzte', 'Ärzten', 'Ärzte']) };
const student: NounGrammar = { gender: 'der', declension: forms(['Student', 'Studenten', 'Studenten', 'Studenten'], ['Studenten', 'Studenten', 'Studenten', 'Studenten']) };
const kind: NounGrammar = { gender: 'das', declension: forms(['Kind', 'Kind', 'Kind', 'Kindes'], ['Kinder', 'Kinder', 'Kindern', 'Kinder']) };

const words = (q: string) => q.split(' ');
// Governed by default, as "warten auf"; the two-way tests pass false.
const fix = (q: string, noun: string, required: 'Akkusativ' | 'Dativ', grammar: NounGrammar, governed = true) =>
  correctForm(words(q), words(q).indexOf(noun), required, grammar, governed);

test('correctForm: a wrong definite article becomes the one the case needs', () => {
  assert.deepEqual(fix('auf der Antwort warten', 'Antwort', 'Akkusativ', antwort), {
    typed: 'auf der Antwort', corrected: 'auf die Antwort', case: 'Akkusativ',
  });
  assert.deepEqual(fix('den Mann helfen', 'Mann', 'Dativ', mann), { typed: 'den Mann', corrected: 'dem Mann', case: 'Dativ' });
  assert.deepEqual(fix('mit den Bus fahren', 'Bus', 'Dativ', { ...mann, declension: forms(['Bus', 'Bus', 'Bus', 'Busses'], ['Busse', 'Busse', 'Bussen', 'Busse']) }), {
    typed: 'mit den Bus', corrected: 'mit dem Bus', case: 'Dativ',
  });
});

test('correctForm: the learner\'s kind of article is kept, with its ending', () => {
  assert.equal(fix('auf einer Antwort warten', 'Antwort', 'Akkusativ', antwort)?.corrected, 'auf eine Antwort');
  assert.equal(fix('meinen Mann helfen', 'Mann', 'Dativ', mann)?.corrected, 'meinem Mann');
  assert.equal(fix('keinen Mann helfen', 'Mann', 'Dativ', mann)?.corrected, 'keinem Mann');
  assert.equal(fix('Den Mann helfen', 'Mann', 'Dativ', mann)?.corrected, 'Dem Mann'); // a sentence-initial capital stays
});

test('correctForm: a contraction is corrected as a contraction', () => {
  assert.deepEqual(fix('zur Arzt gehen', 'Arzt', 'Dativ', arzt), { typed: 'zur Arzt', corrected: 'zum Arzt', case: 'Dativ' });
  assert.equal(fix('ins Kind denken', 'Kind', 'Dativ', kind)?.corrected, 'im Kind');
});

test('correctForm: the noun ending follows the case and number', () => {
  assert.deepEqual(fix('den Student unterstützen', 'Student', 'Akkusativ', student), {
    typed: 'den Student', corrected: 'den Studenten', case: 'Akkusativ',
  });
  assert.equal(fix('mit den Kinder spielen', 'Kinder', 'Dativ', kind)?.corrected, 'mit den Kindern');
  assert.equal(fix('mit Kinder spielen', 'Kinder', 'Dativ', kind)?.corrected, 'mit Kindern'); // no article
});

test('correctForm: a right form, or one it cannot judge, gets nothing', () => {
  assert.equal(fix('auf die Antwort warten', 'Antwort', 'Akkusativ', antwort), null);
  assert.equal(fix('auf eine Antwort warten', 'Antwort', 'Akkusativ', antwort), null);
  assert.equal(fix('auf Antworten warten', 'Antworten', 'Akkusativ', antwort), null);
  assert.equal(fix('dem Mann helfen', 'Mann', 'Dativ', mann), null);
  assert.equal(fix('den Studenten helfen', 'Studenten', 'Dativ', student), null); // plural dative
  assert.equal(fix('zum Arzt gehen', 'Arzt', 'Dativ', arzt), null);
  assert.equal(fix('Antwort warten', 'Antwort', 'Akkusativ', antwort), null); // no article: nothing to fix
  // An adjective in between would need its ending fixed too: show nothing.
  assert.equal(fix('auf der langen Antwort warten', 'Antwort', 'Akkusativ', antwort), null);
  // A noun form the declension does not know.
  assert.equal(fix('auf der Antwortt warten', 'Antwortt', 'Akkusativ', antwort), null);
  // "ein" has no plural.
  assert.equal(fix('auf ein Antworten warten', 'Antworten', 'Akkusativ', antwort), null);
});

test('correctForm: a lowercase noun is matched and written as the declension writes it', () => {
  assert.equal(fix('auf der antwort warten', 'antwort', 'Akkusativ', antwort)?.corrected, 'auf die Antwort');
});

// Spot check 2026-12-03: after a two-way preposition the other case is often
// right too, with another meaning ("an die Wand hängen", "auf der Straße gehen").
const wand: NounGrammar = { gender: 'die', declension: forms(['Wand', 'Wand', 'Wand', 'Wand'], ['Wände', 'Wände', 'Wänden', 'Wände']) };
const schule: NounGrammar = { gender: 'die', declension: forms(['Schule', 'Schule', 'Schule', 'Schule'], ['Schulen', 'Schulen', 'Schulen', 'Schulen']) };
const kino: NounGrammar = { gender: 'das', declension: forms(['Kino', 'Kino', 'Kino', 'Kinos'], ['Kinos', 'Kinos', 'Kinos', 'Kinos']) };

test('correctForm: after a two-way preposition the verb does not govern, a form right in either case passes', () => {
  assert.equal(fix('an die Wand hängen', 'Wand', 'Dativ', wand, false), null);
  assert.equal(fix('in der Schule gehen', 'Schule', 'Akkusativ', schule, false), null);
  assert.equal(fix('im Kino gehen', 'Kino', 'Akkusativ', kino, false), null);
  // Wrong in both cases: corrected to the pair's case.
  assert.equal(fix('in den Schule gehen', 'Schule', 'Akkusativ', schule, false)?.corrected, 'in die Schule');
  // Not a two-way preposition: one case only.
  assert.equal(fix('mit die Schule fahren', 'Schule', 'Dativ', schule, false)?.corrected, 'mit der Schule');
  // Governed ("warten auf"): the pair's case only.
  assert.equal(fix('auf der Antwort warten', 'Antwort', 'Akkusativ', antwort, false), null);
  assert.equal(fix('auf der Antwort warten', 'Antwort', 'Akkusativ', antwort, true)?.corrected, 'auf die Antwort');
});
