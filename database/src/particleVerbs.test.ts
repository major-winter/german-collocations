import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MIN_PARTICLE_VERB_FREQUENCY, particleVerbRows, type ParticleVerbCandidate } from './particleVerbs.ts';

const VERBS = new Set(['nehmen', 'setzen', 'geben', 'sehen', 'aufnehmen', 'umsetzen', 'umgeben', 'umsehen']);

function candidate(verb: string, praesens: string, extra: Partial<ParticleVerbCandidate> = {}): ParticleVerbCandidate {
  return { verb, praesens, frequency: 100, surfaces: [], ...extra };
}

test('a split present form makes a particle verb of its base', () => {
  assert.deepEqual(particleVerbRows([candidate('aufnehmen', 'nimmt auf')], VERBS), [
    { verb: 'aufnehmen', base: 'nehmen', particle: 'auf', frequency: 100 },
  ]);
});

test('an unsplit present form is no particle verb', () => {
  assert.deepEqual(particleVerbRows([candidate('beantworten', 'beantwortet')], new Set(['antworten'])), []);
});

test('the particle must be where the verb starts', () => {
  assert.deepEqual(particleVerbRows([candidate('wiederaufnehmen', 'nimmt wieder auf')], VERBS), []);
});

test('the base must be a verb of its own', () => {
  assert.deepEqual(particleVerbRows([candidate('umtopfen', 'topft um', { surfaces: [{ surface: 'topft', count: 5 }] })], VERBS), []);
});

test('a rare particle verb is left out', () => {
  assert.equal(MIN_PARTICLE_VERB_FREQUENCY, 5);
  assert.deepEqual(particleVerbRows([candidate('aufnehmen', 'nimmt auf', { frequency: 4 })], VERBS), []);
  assert.equal(particleVerbRows([candidate('aufnehmen', 'nimmt auf', { frequency: 5 })], VERBS).length, 1);
});

test('a two-way prefix the corpus never splits is left out', () => {
  const umgeben = candidate('umgeben', 'gibt um', {
    surfaces: [{ surface: 'umgeben', count: 117 }, { surface: 'umgibt', count: 4 }, { surface: 'Umgeben', count: 8 }],
  });
  assert.deepEqual(particleVerbRows([umgeben], VERBS), []);
});

test('a two-way prefix is kept when at least a tenth of its uses are split', () => {
  const umsetzen = (split: number) =>
    candidate('umsetzen', 'setzt um', {
      surfaces: [{ surface: 'umgesetzt', count: 10 - split }, { surface: 'setzt', count: split }],
    });
  assert.equal(particleVerbRows([umsetzen(1)], VERBS).length, 1);
  assert.deepEqual(particleVerbRows([umsetzen(0)], VERBS), []);
});

test('a capitalised surface that starts with the particle is not split', () => {
  const umsetzen = candidate('umsetzen', 'setzt um', { surfaces: [{ surface: 'Umgesetzt', count: 10 }] });
  assert.deepEqual(particleVerbRows([umsetzen], VERBS), []);
});

test('a one-way particle needs no split surfaces', () => {
  assert.equal(particleVerbRows([candidate('aufnehmen', 'nimmt auf')], VERBS).length, 1);
});
