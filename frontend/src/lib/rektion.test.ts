import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rektionItems, rektionText } from './rektion.ts';

test('one preposition with its case', () => {
    assert.equal(rektionText([{ preposition: 'auf', case: 'Akkusativ' }]), 'Mit Präposition: auf + Akk.');
    assert.equal(rektionText([{ preposition: 'an', case: 'Dativ' }]), 'Mit Präposition: an + Dat.');
});

test('two prepositions are separated by a middle dot', () => {
    assert.equal(
        rektionText([
            { preposition: 'auf', case: 'Akkusativ' },
            { preposition: 'über', case: 'Akkusativ' },
        ]),
        'Mit Präposition: auf + Akk. · über + Akk.',
    );
});

test('an unknown case shows the preposition alone', () => {
    assert.equal(rektionText([{ preposition: 'in', case: null }]), 'Mit Präposition: in');
});

test('no Rektion, no line', () => {
    assert.equal(rektionText([]), '');
});

test('the abbreviation carries the full case name as its title', () => {
    assert.deepEqual(rektionItems([{ preposition: 'auf', case: 'Akkusativ' }]), [
        { preposition: 'auf', caseAbbr: 'Akk.', caseTitle: 'Akkusativ' },
    ]);
});
