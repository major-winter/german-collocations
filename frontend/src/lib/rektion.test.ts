import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rektionItems } from './rektion.ts';

test('a case becomes its abbreviation, with the full name as title', () => {
    assert.deepEqual(rektionItems([{ preposition: 'auf', case: 'Akkusativ' }]), [
        { preposition: 'auf', caseAbbr: 'Akk.', caseTitle: 'Akkusativ' },
    ]);
    assert.deepEqual(rektionItems([{ preposition: 'an', case: 'Dativ' }]), [
        { preposition: 'an', caseAbbr: 'Dat.', caseTitle: 'Dativ' },
    ]);
});

test('an unknown case has no abbreviation', () => {
    assert.deepEqual(rektionItems([{ preposition: 'in', case: null }]), [
        { preposition: 'in', caseAbbr: null, caseTitle: null },
    ]);
});

test('two prepositions keep their order; none gives no items', () => {
    const items = rektionItems([
        { preposition: 'auf', case: 'Akkusativ' },
        { preposition: 'über', case: 'Akkusativ' },
    ]);
    assert.deepEqual(items.map((i) => i.preposition), ['auf', 'über']);
    assert.deepEqual(rektionItems([]), []);
});
