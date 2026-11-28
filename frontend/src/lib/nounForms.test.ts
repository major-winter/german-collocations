import { test } from 'node:test';
import assert from 'node:assert/strict';
import { adjectiveFormsLine, nounFormsLine } from './nounForms.ts';

test('a masculine or neuter noun reads genitive, then plural', () => {
    assert.equal(nounFormsLine('der', { genitiv: 'Raumes', plural: 'Räume', keinPlural: false }), 'des Raumes · die Räume');
    assert.equal(nounFormsLine('das', { genitiv: 'Wortes', plural: 'Worte', keinPlural: false }), 'des Wortes · die Worte');
});

test('two plurals stay joined as the data has them', () => {
    assert.equal(
        nounFormsLine('das', { genitiv: 'Wortes', plural: 'Worte / Wörter', keinPlural: false }),
        'des Wortes · die Worte / Wörter',
    );
});

test('a feminine noun shows the plural only', () => {
    assert.equal(nounFormsLine('die', { genitiv: null, plural: 'Banken / Bänke', keinPlural: false }), 'die Banken / Bänke');
});

test('kein Plural comes after the genitive', () => {
    assert.equal(nounFormsLine('die', { genitiv: null, plural: null, keinPlural: true }), 'kein Plural');
    assert.equal(nounFormsLine('der', { genitiv: 'Beschusses', plural: null, keinPlural: true }), 'des Beschusses · kein Plural');
});

test('an unproven plural is left out, the genitive stays', () => {
    assert.equal(nounFormsLine('der', { genitiv: 'Junis', plural: null, keinPlural: false }), 'des Junis');
});

test('no forms, or nothing to say, is no line', () => {
    assert.equal(nounFormsLine('der', null), null);
    assert.equal(nounFormsLine('der', undefined), null);
    assert.equal(nounFormsLine('die', { genitiv: null, plural: null, keinPlural: false }), null);
});

test('a genitive without a known article is not guessed', () => {
    assert.equal(nounFormsLine(null, { genitiv: 'Raumes', plural: 'Räume', keinPlural: false }), 'die Räume');
});

test('the adjective line is the two degrees', () => {
    assert.equal(adjectiveFormsLine({ komparativ: 'besser', superlativ: 'am besten' }), 'besser · am besten');
    assert.equal(adjectiveFormsLine(null), null);
    assert.equal(adjectiveFormsLine(undefined), null);
});
