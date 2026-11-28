import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { VerbNounPair } from '@collocations/types';
import { chipWithoutSich, isReflexiveChip, sichSplit, sichSublabels } from './sichSplit.ts';

function pair(chip: string, chipArticle: string | null = null): VerbNounPair {
  return {
    relation: 'nsubj', partner: 'x', chip, chipArticle, phrase: chip, phraseNoun: 'x',
    score: 1, frequency: 5, examples: [],
  };
}

test('a chip is reflexive when it carries "(sich)" or starts with "sich "', () => {
  assert.equal(isReflexiveChip('der Vertreter (sich)'), true);
  assert.equal(isReflexiveChip('sich zu einem Gespräch'), true);
  assert.equal(isReflexiveChip('sich die Frage'), true);
  assert.equal(isReflexiveChip('die Entscheidung'), false);
  assert.equal(isReflexiveChip('Sichtweise'), false);
  assert.equal(isReflexiveChip('in der Mitte'), false);
});

test('the chip text loses its "sich"', () => {
  assert.equal(chipWithoutSich('der Vertreter (sich)'), 'der Vertreter');
  assert.equal(chipWithoutSich('sich zu einem Gespräch'), 'zu einem Gespräch');
  assert.equal(chipWithoutSich('sich die Frage'), 'die Frage');
  assert.equal(chipWithoutSich('die Entscheidung'), 'die Entscheidung');
});

test('a group with both kinds is split: the others first, the reflexive ones second, each in rank order', () => {
  const split = sichSplit([
    pair('der Vertreter (sich)'), pair('die Kugel'), pair('das Mitglied (sich)'), pair('die Entscheidung'),
  ]);
  assert.deepEqual(split.pairs.map((p) => p.chip), [
    'die Kugel', 'die Entscheidung', 'der Vertreter (sich)', 'das Mitglied (sich)',
  ]);
  assert.equal(split.firstReflexive, 2);
});

test('a group of one kind is not split and keeps its order', () => {
  const plain = [pair('die Kugel'), pair('der Zoll')];
  assert.deepEqual(sichSplit(plain), { pairs: plain, firstReflexive: null });
  const reflexive = [pair('der Vertreter (sich)'), pair('das Mitglied (sich)')];
  assert.deepEqual(sichSplit(reflexive), { pairs: reflexive, firstReflexive: null });
  assert.deepEqual(sichSplit([]), { pairs: [], firstReflexive: null });
});

test('the sublabels name the verb without and with sich', () => {
  assert.deepEqual(sichSublabels('treffen'), { plain: 'treffen', reflexive: 'sich treffen' });
  assert.deepEqual(sichSublabels('sich treffen'), { plain: 'treffen', reflexive: 'sich treffen' });
});
