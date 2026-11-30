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

import { nextChipAnnouncement } from './chipAnnouncement.ts';

test('opening the same chip again changes the text, so it is announced again', () => {
    const first = nextChipAnnouncement('', 'stellen');
    const second = nextChipAnnouncement(first, 'stellen');
    assert.notEqual(second, first);
    assert.equal(second.trim(), first.trim());
    assert.notEqual(nextChipAnnouncement(second, 'stellen'), second);
});

test('a different chip needs no marker, and an unreadable chip clears the text', () => {
    assert.equal(nextChipAnnouncement('Beispielsätze zu „stellen“ geöffnet', 'haben'), 'Beispielsätze zu „haben“ geöffnet');
    assert.equal(nextChipAnnouncement('Beispielsätze zu „stellen“ geöffnet', null), '');
});
