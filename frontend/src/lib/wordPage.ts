import type {
    AdverbVerbPair,
    AdverbVerbPairs,
    CollocationEntry,
    CollocationResponse,
    NounCompound,
    ParticleVerb,
    VerbNounPair,
    VerbNounPairs,
} from '@collocations/types';
import { chipParts, noBreakBeforeEllipsis } from './chipParts.ts';
import { chipWeights } from './chipWeight.ts';
import { COMPOUNDS_LABEL } from './compounds.ts';
import { PARTICLE_VERBS_LABEL } from './particleVerbs.ts';
import { RELATION_ORDER, RELATION_TRAITS } from './relationTraits.ts';
import { WORD_CLASS_ORDER, wordClassStyle } from './wordClass.ts';

// The one description of a word page (decision #115): which groups it has, in
// which order, under which names, and which chip is open. The page, its jump
// strip and its announcement all read this list, so they cannot disagree.

interface GroupBase {
    id: string;                 // the DOM id, the jump strip's scroll target
    label: string;              // its name in the jump strip
    heading: string | string[]; // several parts where the heading names the headword
    count: number;
}

export interface GroupChip {
    key: string;
    label: string | string[];
    mark: string | null; // after the label: " Wendung" (#105)
    weight: number;      // 0..1, compared inside this group only (#91)
    subgroup?: string;   // the name of the row it sits in; chips of one row are adjacent
    opens:
        | { kind: 'pair'; pair: VerbNounPair }
        | { kind: 'entry'; entry: CollocationEntry }
        | { kind: 'adverb'; pair: AdverbVerbPair }; // #126
}

export interface PartnerGroup extends GroupBase {
    kind: 'partners';
    /** The first group of the page: its first chip is open on arrival (#83). */
    first: boolean;
    chips: GroupChip[];
}

export interface CompoundsGroup extends GroupBase {
    kind: 'compounds';
    headword: string;
    compounds: NounCompound[];
}

// Decision #130: the separable verbs on the same base verb, as links.
export interface ParticleVerbsGroup extends GroupBase {
    kind: 'particleVerbs';
    base: string;     // "nehmen"
    headword: string; // the page's verb without "sich": the base itself, or one of its particle verbs
    verbs: ParticleVerb[];
}

export interface WordPage {
    groups: (PartnerGroup | ParticleVerbsGroup | CompoundsGroup)[];
    /** empty: no partners. thin: some, but few enough that the page says so. */
    notice: 'empty' | 'thin' | null;
    /** What the arrival announcement says; 0 reads "keine Partner gefunden". */
    announcedGroups: number;
}

/** The id of a group's heading, which takes focus after a jump. */
export const headingId = (groupId: string) => `${groupId}-heading`;

interface Row {
    subgroup?: string;
    pairs: VerbNounPair[];
}

// Decision #93: on a verb page a group with reflexive and other chips is split
// in two rows; the row's name carries the "sich". Decision #105: otherwise the
// Wendungen get their own row. A group holding only one kind is one plain row.
function rowsOf({ side, lemma }: VerbNounPairs, pairs: VerbNounPair[]): { rows: Row[]; bySich: boolean } {
    const split = (first: (pair: VerbNounPair) => boolean, names: [string, string]): Row[] | null => {
        const rows = [
            { subgroup: names[0], pairs: pairs.filter(first) },
            { subgroup: names[1], pairs: pairs.filter((pair) => !first(pair)) },
        ];
        return rows.every((row) => row.pairs.length > 0) ? rows : null;
    };
    const plain = { rows: [{ pairs }], bySich: false };
    if (side !== 'verb') return plain;
    const bare = lemma.replace(/^sich\s+/, '');
    const sichRows = split((pair) => !pair.reflexive, [bare, `sich ${bare}`]);
    if (sichRows) return { rows: sichRows, bySich: true };
    const festRows = split((pair) => pair.fest === true, ['Feste Wendungen', 'Weitere']);
    return festRows ? { rows: festRows, bySich: false } : plain;
}

/** The chip under a "sich treffen" row: no "(sich)", no leading "sich ". */
function withoutSich(chip: string): string {
    return chip
        .replace(/\s*\(sich\)/g, '')
        .replace(/^sich\s+/, '')
        .trim();
}

/** The verb-noun groups; also the home page's sample. */
export function pairGroups(data: VerbNounPairs): PartnerGroup[] {
    const present = RELATION_ORDER.filter((relation) => data.pairs.some((pair) => pair.relation === relation));
    return present.map((relation, groupIndex) => {
        const traits = RELATION_TRAITS[relation];
        const { rows, bySich } = rowsOf(data, data.pairs.filter((pair) => pair.relation === relation));
        const ordered = rows.flatMap(({ subgroup, pairs }) => pairs.map((pair) => ({ subgroup, pair })));
        const weights = chipWeights(ordered.map(({ pair }) => pair.score));
        return {
            kind: 'partners',
            id: `group-${relation}`,
            label: traits.strip[data.side],
            heading: traits.heading[data.side](data.lemma),
            count: ordered.length,
            first: groupIndex === 0,
            chips: ordered.map(({ subgroup, pair }, i) => ({
                key: pair.phrase,
                label: chipParts(bySich ? withoutSich(pair.chip) : pair.chip, pair.chipArticle).map((part) =>
                    noBreakBeforeEllipsis(part.text),
                ),
                // Rows already split by "sich" leave no row for the Wendungen.
                mark: bySich && pair.fest ? ' Wendung' : null,
                weight: weights[i],
                subgroup,
                opens: { kind: 'pair', pair },
            })),
        };
    });
}

// Decision #126: the reviewed adverbs, after the verb-noun groups. Reflexive
// ones get their own row when both kinds are there, as in #93.
function adverbGroup(data: AdverbVerbPairs | null | undefined, first: boolean): PartnerGroup[] {
    if (!data || data.pairs.length === 0) return [];
    const plain = data.pairs.filter((pair) => !pair.reflexive);
    const reflexive = data.pairs.filter((pair) => pair.reflexive);
    const bySich = plain.length > 0 && reflexive.length > 0;
    const rows = bySich
        ? [
              { subgroup: data.lemma, pairs: plain },
              { subgroup: `sich ${data.lemma}`, pairs: reflexive },
          ]
        : [{ subgroup: undefined, pairs: data.pairs }];
    const ordered = rows.flatMap(({ subgroup, pairs }) => pairs.map((pair) => ({ subgroup, pair })));
    const weights = chipWeights(ordered.map(({ pair }) => pair.score));
    return [
        {
            kind: 'partners',
            id: 'group-adverb',
            label: 'Adverbien',
            heading: ['Adverb', ` + ${data.lemma}`],
            count: ordered.length,
            first,
            chips: ordered.map(({ subgroup, pair }, i) => ({
                key: pair.phrase,
                label: pair.adverb,
                mark: null,
                weight: weights[i],
                subgroup,
                opens: { kind: 'adverb', pair },
            })),
        },
    ];
}

function sectionGroups(all: CollocationEntry[], first: boolean): PartnerGroup[] {
    const present = WORD_CLASS_ORDER.filter((section) => all.some((entry) => entry.section === section));
    return present.map((section, groupIndex) => {
        const entries = all.filter((entry) => entry.section === section);
        // Decision #103: an adjective's significance is 0..0.1, which weighs
        // nothing, so adjectives are compared by co-occurrence.
        const weights = chipWeights(entries.map((entry) => (section === 'adjective' ? entry.cooccurrence : entry.significance)));
        return {
            kind: 'partners',
            id: `group-${section}`,
            label: wordClassStyle(section).label,
            heading: wordClassStyle(section).label,
            count: entries.length,
            first: first && groupIndex === 0,
            chips: entries.map((entry, i) => ({
                key: `${entry.word}-${i}`,
                label: entry.word,
                mark: null,
                weight: weights[i],
                opens: { kind: 'entry', entry },
            })),
        };
    });
}

// Decision #104: the nouns that end in the headword, after the partners.
function compoundsGroup({ compounds, verbNounPairs }: CollocationResponse): CompoundsGroup[] {
    if (!compounds || compounds.length === 0 || !verbNounPairs) return [];
    return [
        {
            kind: 'compounds',
            id: 'group-compounds',
            label: COMPOUNDS_LABEL,
            heading: COMPOUNDS_LABEL,
            count: compounds.length,
            headword: verbNounPairs.lemma,
            compounds,
        },
    ];
}

// Decision #130: a verb page's particle-verb family, after the partners.
function particleVerbsGroup({ particleVerbs, verbNounPairs }: CollocationResponse): ParticleVerbsGroup[] {
    if (!particleVerbs || particleVerbs.verbs.length === 0 || verbNounPairs?.side !== 'verb') return [];
    return [
        {
            kind: 'particleVerbs',
            id: 'group-particle-verbs',
            label: PARTICLE_VERBS_LABEL,
            heading: PARTICLE_VERBS_LABEL,
            count: particleVerbs.verbs.length,
            base: particleVerbs.base,
            headword: verbNounPairs.lemma.replace(/^sich /, ''),
            verbs: particleVerbs.verbs,
        },
    ];
}

// Decision #79 keeps only pairs from 3+ sentences, so a rare word's page can
// shrink to a handful of partners. Below this many, the page says so.
const THIN_PAGE_MAX = 5;

function noticeFor(partners: number): WordPage['notice'] {
    if (partners === 0) return 'empty';
    return partners < THIN_PAGE_MAX ? 'thin' : null;
}

export function wordPage(response: CollocationResponse): WordPage {
    const pairs = response.verbNounPairs ? pairGroups(response.verbNounPairs) : [];
    const adverbs = adverbGroup(response.adverbVerbs, pairs.length === 0);
    const lab = [...pairs, ...adverbs];
    const partners = [...lab, ...sectionGroups(response.collocations, lab.length === 0)];
    const groups = [...partners, ...particleVerbsGroup(response), ...compoundsGroup(response)];
    return {
        groups,
        // A compound or a particle verb is not a partner (GLOSSARY.md).
        notice: noticeFor(partners.reduce((sum, group) => sum + group.count, 0)),
        announcedGroups: partners.length > 0 ? groups.length : 0,
    };
}
