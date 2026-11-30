import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MAX_NOT_FOUND_SUGGESTIONS, capSuggestions } from './notFoundSuggestions.ts';

test('the first six suggestions stay, in order', () => {
    const words = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'].map((word) => ({ word }));
    assert.equal(MAX_NOT_FOUND_SUGGESTIONS, 6);
    assert.deepEqual(capSuggestions(words).map((s) => s.word), ['a', 'b', 'c', 'd', 'e', 'f']);
});

test('a short list is left alone', () => {
    assert.deepEqual(capSuggestions([{ word: 'a' }]), [{ word: 'a' }]);
    assert.deepEqual(capSuggestions([]), []);
});

import { notFoundState } from './notFoundSuggestions.ts';
import { arrivalAnnouncement } from './arrival.ts';

test('the not-found state carries the capped list, so the arrival announcement counts the shown ones', () => {
    const state = notFoundState(Array.from({ length: 10 }, (_, i) => ({ word: `w${i}` })));
    assert.equal(state.status, 'notFound');
    assert.equal(state.suggestions.length, 6);
    assert.equal(
        arrivalAnnouncement({ status: 'notFound', word: 'Entscheidungx', suggestions: state.suggestions.length }),
        'Keine Ergebnisse für Entscheidungx, 6 Vorschläge',
    );
});
