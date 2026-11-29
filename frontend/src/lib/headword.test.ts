import { test } from 'node:test';
import assert from 'node:assert/strict';
import { headwordLength } from './headword.ts';

test('the headword length is its letter count, the one input of the size rule in index.css', () => {
    assert.equal(headwordLength('Entscheidung'), 12);
    assert.equal(headwordLength('Bundesverfassungsgericht'), 24);
});

test('a typed phrase is counted whole, and umlauts and ß are one letter each', () => {
    assert.equal(headwordLength('Fußball'), 7);
    assert.equal(headwordLength('Ärger'), 5);
    assert.equal(headwordLength('eine Entscheidung'), 17);
});

test('an empty word still counts as 1, so the size rule never divides by nothing', () => {
    assert.equal(headwordLength(''), 1);
});
