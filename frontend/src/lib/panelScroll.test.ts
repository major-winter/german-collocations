import { test } from 'node:test';
import assert from 'node:assert/strict';
import { panelNeedsScroll } from './panelScroll.ts';

test('a panel starting in the upper half of the screen stays where it is', () => {
    assert.equal(panelNeedsScroll(100, 800), false);
    assert.equal(panelNeedsScroll(400, 800), false);
});

test('a panel starting below the middle of the screen is scrolled into view', () => {
    assert.equal(panelNeedsScroll(401, 800), true);
    assert.equal(panelNeedsScroll(1500, 800), true);
});
