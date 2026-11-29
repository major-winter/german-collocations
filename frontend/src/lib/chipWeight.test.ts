import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chipWeights, gewichtSteps, SPREAD_FULL } from './chipWeight.ts';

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

// Plakat (#103): gewichtSteps turns one row's weights into 0..1 size steps.
test('gewichtSteps: the strongest of a wide row is 1, the weakest 0', () => {
    const g = gewichtSteps([1, 0.5, 0]);
    assert.equal(g[0], 1);
    assert.equal(g[2], 0);
    assert.ok(g[1] > 0 && g[1] < 0.5, 'the curve (t ** 1.6) pulls the middle below linear');
});

test('gewichtSteps: a row of one chip, or all weights equal, is 0 (20 px)', () => {
    assert.deepEqual(gewichtSteps([0.8]), [0]);
    assert.deepEqual(gewichtSteps([0.6, 0.6, 0.6]), [0, 0, 0]);
    assert.deepEqual(gewichtSteps([]), []);
});

test('gewichtSteps: a narrow row is damped by spread / SPREAD_FULL', () => {
    const narrow = gewichtSteps([0.9, 0.85, 0.8]); // spread 0.1
    assert.ok(Math.abs(narrow[0] - 0.1 / SPREAD_FULL) < 1e-9);
    assert.equal(narrow[2], 0);
    const wide = gewichtSteps([1, 0.7]); // spread of SPREAD_FULL: no damping
    assert.equal(wide[0], 1);
});

test('gewichtSteps: the order of the row does not matter', () => {
    const a = gewichtSteps([1, 0.5, 0]);
    assert.deepEqual(gewichtSteps([0, 1, 0.5]), [a[2], a[0], a[1]]);
});

test('adjective weights from cooccurrence grade, where significance (0..0.1) gave one full bar', () => {
    const [top, mid, low] = chipWeights([77, 40, 21]);
    assert.equal(top, 1);
    assert.ok(mid > low && low > 0);
    assert.deepEqual(chipWeights([0.1, 0.05, 0.0]), [1, 0, 0]); // the shipped defect
});
