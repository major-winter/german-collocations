import type { CaseForms, NounDeclension, NounForms } from '@collocations/types';

// The declension table under a noun headword: four cases, singular and plural,
// each cell once with the definite article and once with "mein". The mein-
// ending is marked wherever it is non-empty (also in the nominative: meine
// Frage, meine Autos); the noun's own ending is marked where it goes beyond
// the nominative of its column. Decision #121
// (spec docs/superpowers/specs/2026-12-03-noun-declension-design.md).

export type CaseName = 'Nominativ' | 'Akkusativ' | 'Dativ' | 'Genitiv';

export interface Segment {
    text: string;
    marked: boolean;
}

export interface DeclensionCell {
    definite: Segment[];
    possessive: Segment[];
}

export interface DeclensionRow {
    caseName: CaseName;
    singular: DeclensionCell;
    plural: DeclensionCell | null;
}

export interface DeclensionTable {
    rows: DeclensionRow[];
    alsoPlural: string | null;
    nDeklination: boolean;
}

export const DECLENSION_NOTE = 'Wie mein: kein, dein, sein, ihr, unser, euer (eure, eurem); ein nur im Singular.';

const CASES: { name: CaseName; key: keyof CaseForms }[] = [
    { name: 'Nominativ', key: 'nominativ' },
    { name: 'Akkusativ', key: 'akkusativ' },
    { name: 'Dativ', key: 'dativ' },
    { name: 'Genitiv', key: 'genitiv' },
];

// Order: Nominativ, Akkusativ, Dativ, Genitiv.
const DEFINITE = {
    der: ['der', 'den', 'dem', 'des'],
    die: ['die', 'die', 'der', 'der'],
    das: ['das', 'das', 'dem', 'des'],
    plural: ['die', 'die', 'den', 'der'],
};
// The part after "mein".
const POSSESSIVE_ENDING = {
    der: ['', 'en', 'em', 'es'],
    die: ['e', 'e', 'er', 'er'],
    das: ['', '', 'em', 'es'],
    plural: ['e', 'e', 'en', 'er'],
};

type Gender = 'der' | 'die' | 'das';

function isGender(article: string | null | undefined): article is Gender {
    return article === 'der' || article === 'die' || article === 'das';
}

function nounSegments(form: string, columnNominative: string): Segment[] {
    if (form.length > columnNominative.length && form.startsWith(columnNominative)) {
        return [
            { text: columnNominative, marked: false },
            { text: form.slice(columnNominative.length), marked: true },
        ];
    }
    return [{ text: form, marked: false }];
}

function cell(
    determiner: string,
    possessiveEnding: string,
    form: string,
    columnNominative: string,
): DeclensionCell {
    const noun = nounSegments(form, columnNominative);
    const possessive: Segment[] = [{ text: 'mein', marked: false }];
    if (possessiveEnding) possessive.push({ text: possessiveEnding, marked: true });
    return {
        definite: [{ text: `${determiner} `, marked: false }, ...noun],
        possessive: [...possessive, { text: ' ', marked: false }, ...noun],
    };
}

export function declensionTable(
    article: string | null | undefined,
    declension: NounDeclension | null | undefined,
    nounForms: NounForms | null | undefined,
): DeclensionTable | null {
    if (!declension || !isGender(article)) return null;
    const { singular, plural } = declension;

    // The table must agree with the #101 line shown beside it; where the two disagree, show nothing.
    if (nounForms) {
        if (nounForms.genitiv && nounForms.genitiv !== singular.genitiv) return null;
        if (plural && nounForms.plural?.split(' / ')[0].trim() !== plural.nominativ) return null;
    }

    const rows = CASES.map(({ name, key }, i): DeclensionRow => ({
        caseName: name,
        singular: cell(DEFINITE[article][i], POSSESSIVE_ENDING[article][i], singular[key], singular.nominativ),
        plural: plural
            ? cell(DEFINITE.plural[i], POSSESSIVE_ENDING.plural[i], plural[key], plural.nominativ)
            : null,
    }));

    const second = nounForms?.plural?.split(' / ')[1]?.trim();
    return {
        rows,
        alsoPlural: second ? second : null,
        nDeklination: article === 'der' && singular.akkusativ !== singular.nominativ,
    };
}
