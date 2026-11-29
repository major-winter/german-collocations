import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { VerbNounPair } from '@collocations/types';
import { festSplit } from './festeWendung.ts';

function pair(chip: string, fest = false): VerbNounPair {
    return {
        relation: 'obl', partner: 'x', chip, chipArticle: null, phrase: chip, phraseNoun: 'x',
        score: 1, frequency: 5, examples: [], ...(fest ? { fest: true as const } : {}),
    };
}

test('Wendungen move first, each side keeps its rank order', () => {
    const { pairs, firstOther } = festSplit([pair('im Land'), pair('zur Verfügung', true), pair('im Ort'), pair('in Kraft', true)]);
    assert.deepEqual(pairs.map((p) => p.chip), ['zur Verfügung', 'in Kraft', 'im Land', 'im Ort']);
    assert.equal(firstOther, 2);
});

test('a group with only one kind is not split', () => {
    assert.equal(festSplit([pair('im Land'), pair('im Ort')]).firstOther, null);
    assert.equal(festSplit([pair('in Kraft', true)]).firstOther, null);
});
