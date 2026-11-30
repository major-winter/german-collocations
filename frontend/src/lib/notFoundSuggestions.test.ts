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
