import { test } from 'node:test';
import assert from 'node:assert/strict';
import { phraseCaseLabel } from './phraseCase.ts';

test('a preposition and its case read "auf + Akk."', () => {
    assert.deepEqual(phraseCaseLabel({ preposition: 'auf', case: 'Akkusativ' }), {
        prefix: 'auf + ',
        abbr: 'Akk.',
        title: 'Akkusativ',
    });
});

test('an object has the case alone', () => {
    assert.deepEqual(phraseCaseLabel({ preposition: null, case: 'Dativ' }), { prefix: '', abbr: 'Dat.', title: 'Dativ' });
});

test('no case, or a response from before the field, has no label', () => {
    assert.equal(phraseCaseLabel(null), null);
    assert.equal(phraseCaseLabel(undefined), null);
});
