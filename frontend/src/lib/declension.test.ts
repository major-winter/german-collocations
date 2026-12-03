import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { CaseForms, NounDeclension, NounForms } from '@collocations/types';
import { declensionTable, type DeclensionCell } from './declension.ts';

const forms = (nom: string, akk: string, dat: string, gen: string): CaseForms => ({
    nominativ: nom,
    akkusativ: akk,
    dativ: dat,
    genitiv: gen,
});

const nf = (plural: string | null = null): NounForms => ({ genitiv: null, plural, keinPlural: false }) as NounForms;

const flat = (segments: DeclensionCell['definite']): string =>
    segments.map((s) => (s.marked ? `[${s.text}]` : s.text)).join('');

const student: NounDeclension = {
    singular: forms('Student', 'Studenten', 'Studenten', 'Studenten'),
    plural: forms('Studenten', 'Studenten', 'Studenten', 'Studenten'),
};
const auto: NounDeclension = {
    singular: forms('Auto', 'Auto', 'Auto', 'Autos'),
    plural: forms('Autos', 'Autos', 'Autos', 'Autos'),
};

test('Student: weak masculine, endings marked, n-Deklination', () => {
    const t = declensionTable('der', student, nf('Studenten'))!;
    const [nom, , dat] = t.rows;
    assert.equal(flat(nom.singular.definite), 'der Student');
    assert.equal(flat(nom.singular.possessive), 'mein Student');
    assert.equal(flat(dat.singular.definite), 'dem Student[en]');
    assert.equal(flat(dat.singular.possessive), 'mein[em] Student[en]');
    assert.equal(flat(t.rows[3].plural!.possessive), 'mein[er] Studenten');
    assert.equal(t.nDeklination, true);
});

test('Auto: neuter strong, only the genitive s and the plural possessive marked', () => {
    const t = declensionTable('das', auto, nf('Autos'))!;
    assert.equal(flat(t.rows[3].singular.definite), 'des Auto[s]');
    assert.equal(flat(t.rows[3].singular.possessive), 'mein[es] Auto[s]');
    assert.equal(flat(t.rows[2].plural!.definite), 'den Autos');
    assert.equal(flat(t.rows[2].plural!.possessive), 'mein[en] Autos');
    assert.equal(t.nDeklination, false);
});

test('Kind: dative plural n is marked against the plural nominative', () => {
    const kind: NounDeclension = {
        singular: forms('Kind', 'Kind', 'Kind', 'Kindes'),
        plural: forms('Kinder', 'Kinder', 'Kindern', 'Kinder'),
    };
    const t = declensionTable('das', kind, nf('Kinder'))!;
    assert.equal(flat(t.rows[2].plural!.definite), 'den Kinder[n]');
});

test('Herz is not n-Deklination (neuter)', () => {
    const herz: NounDeclension = {
        singular: forms('Herz', 'Herz', 'Herzen', 'Herzens'),
        plural: forms('Herzen', 'Herzen', 'Herzen', 'Herzen'),
    };
    assert.equal(declensionTable('das', herz, nf('Herzen'))!.nDeklination, false);
});

test('Frage (feminine) is not n-Deklination', () => {
    const frage: NounDeclension = {
        singular: forms('Frage', 'Frage', 'Frage', 'Frage'),
        plural: forms('Fragen', 'Fragen', 'Fragen', 'Fragen'),
    };
    const t = declensionTable('die', frage, nf('Fragen'))!;
    assert.equal(t.nDeklination, false);
    assert.equal(flat(t.rows[3].singular.possessive), 'mein[er] Frage');
});

test('singular-only: every row has plural null', () => {
    const montag: NounDeclension = {
        singular: forms('Montag', 'Montag', 'Montag', 'Montags'),
        plural: null,
    };
    const t = declensionTable('der', montag, nf())!;
    assert.ok(t.rows.every((r) => r.plural === null));
});

test('two plurals give alsoPlural', () => {
    const wort: NounDeclension = {
        singular: forms('Wort', 'Wort', 'Wort', 'Wortes'),
        plural: forms('Worte', 'Worte', 'Worten', 'Worte'),
    };
    assert.equal(declensionTable('das', wort, nf('Worte / Wörter'))!.alsoPlural, 'Wörter');
    assert.equal(declensionTable('das', auto, nf('Autos'))!.alsoPlural, null);
});

test('no article or no declension gives null', () => {
    assert.equal(declensionTable(null, student, nf()), null);
    assert.equal(declensionTable('der', null, nf()), null);
    assert.equal(declensionTable('xyz', student, nf()), null);
});

test('rows come in the order Nominativ, Akkusativ, Dativ, Genitiv', () => {
    const t = declensionTable('der', student, nf('Studenten'))!;
    assert.deepEqual(
        t.rows.map((r) => r.caseName),
        ['Nominativ', 'Akkusativ', 'Dativ', 'Genitiv'],
    );
});

test('a live genitive that disagrees with the table gives no table', () => {
    const live = { genitiv: 'Studentens', plural: 'Studenten', keinPlural: false } as NounForms;
    assert.equal(declensionTable('der', student, live), null);
});

test('a live first plural that disagrees with the table gives no table', () => {
    assert.equal(declensionTable('der', student, nf('Student')), null);
    assert.equal(declensionTable('der', student, nf()), null);
    // The first of two plurals is the one that counts.
    assert.ok(declensionTable('das', { singular: forms('Wort', 'Wort', 'Wort', 'Wortes'), plural: forms('Worte', 'Worte', 'Worten', 'Worte') }, nf('Worte / Wörter')));
});

test('without a live row the table is still shown (feminine nouns have none)', () => {
    const t = declensionTable('der', student, null);
    assert.ok(t);
    assert.ok(declensionTable('der', student, undefined));
});
