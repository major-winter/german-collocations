import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chipWeights } from './chipWeight.ts';

test('the strongest chip fills its bar, the others take their log share of it', () => {
    const [top, second, third] = chipWeights([11731, 926, 335]);
    assert.equal(top, 1);
    assert.equal(Math.round(second * 100), 73);
    assert.equal(Math.round(third * 100), 62);
});

test('the order of the group does not matter, only the strongest value', () => {
    assert.deepEqual(chipWeights([10, 100]), [0.5, 1]);
});

test('values at or below 1 have no log share: weight 0, never negative', () => {
    assert.deepEqual(chipWeights([100, 1, 0.5]), [1, 0, 0]);
});

test('a group whose strongest value is 1 or less fills only the strongest', () => {
    assert.deepEqual(chipWeights([1, 1]), [1, 1]);
    assert.deepEqual(chipWeights([]), []);
});
