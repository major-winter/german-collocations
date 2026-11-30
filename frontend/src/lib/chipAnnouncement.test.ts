import { test } from 'node:test';
import assert from 'node:assert/strict';
import { openChipAnnouncement } from './chipAnnouncement.ts';

test('an opened chip is announced by its words, whitespace tidied', () => {
    assert.equal(openChipAnnouncement(' die  Entscheidung '), 'Beispielsätze zu „die Entscheidung“ geöffnet');
});

test('a chip with no text announces nothing', () => {
    assert.equal(openChipAnnouncement('  '), '');
    assert.equal(openChipAnnouncement(null), '');
});
