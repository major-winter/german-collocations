import type { CheckFormCorrection, CheckPhrase, CheckVerdict, CollocationCheck, CollocationEntry, CollocationExample, VerbNounPair } from '@collocations/types';
import { CHECKABLE_RELATIONS } from './relationTraits.ts';

// Decisions #70, #74, #76, #77: "Passt das zusammen?" - the pure parts of the
// check card and of the search box's phrase routing. Since #77 the header
// search box is the only field: it looks words up and checks phrases.

type Parsed = Extract<CollocationCheck, { parsed: true }>;
export type PartnerKind = 'verb' | 'adjective';

/** The word class of the checked partner: a verb (#70) or an adjective (#74). */
export function partnerKind(check: Parsed): PartnerKind {
    return check.relation === 'amod' ? 'adjective' : 'verb';
}

/** The partner token as the learner typed it ("macht", "schwerer"). */
export function partnerTyped(check: Parsed): string {
    return check.relation === 'amod' ? check.adjectiveTyped : check.verbTyped;
}

/**
 * Why an unusual check is unusual, for the card's wording: the verb takes
 * another preposition with this noun (#76), the verb is not typical, or
 * the adjective is not.
 */
export function unusualReason(check: Parsed): 'preposition' | 'verb' | 'adjective' {
    if (check.relation === 'amod') return 'adjective';
    return check.relation === 'obl' && check.otherPreposition ? 'preposition' : 'verb';
}

/**
 * Decision #98: the partner word of the best suggestion, for "Besser mit
 * treffen:". Null when there is no suggestion, or when the typed partner is
 * fine and only the preposition changes (then the line just says "Besser so:").
 */
export function betterWith(check: Parsed): string | null {
    const best = check.suggestions[0];
    if (!best || unusualReason(check) === 'preposition') return null;
    return best.partnerWord;
}

/** Decision #98: the summary of the suggestions behind the best one. */
export function moreSuggestionsLabel(count: number): string {
    return count === 1 ? '1 weiteren Vorschlag anzeigen' : `${count} weitere Vorschläge anzeigen`;
}

/** Two or more words: worth asking the check before a plain search. */
export function isPhraseQuery(q: string): boolean {
    return q.trim().split(/\s+/).length >= 2;
}

export type SearchRoute = { kind: 'check' | 'search'; to: string } | { kind: 'hint' };

// #78: from three words on, an unparsed phrase is a sentence we could not
// read, not a multiword headword: "Keine Ergebnisse" would mislead.
const HINT_MIN_WORDS = 3;

/**
 * Where the header search box takes a query, given what /api/check said
 * (null: not asked, or the request failed). A parsed phrase opens its noun
 * page with the check (#70); an unparsed one of three or more words shows
 * the "can't check" hint in place (#78); anything else, including a
 * two-word fallback ("seit langem"), is a plain search.
 */
export function searchRoute(q: string, check: CollocationCheck | null): SearchRoute {
    const query = q.trim();
    const target = check && checkTarget(check);
    if (target) return { kind: 'check', to: target };
    if (check && !check.parsed && query.split(/\s+/).length >= HINT_MIN_WORDS) return { kind: 'hint' };
    return { kind: 'search', to: `/wort/${encodeURIComponent(query)}` };
}

const words = (s: string) => s.trim().split(/\s+/).join(' ');

/**
 * Whether the header shows the "can't check" hint (#78): while the field
 * still holds the phrase the server could not read, and not when the card
 * already shows it for the same phrase in `?pruefen=`.
 */
export function showsSearchHint(hintFor: string | null, value: string, pruefen: string | null): boolean {
    if (hintFor === null || words(value) !== words(hintFor)) return false;
    return pruefen === null || words(pruefen) !== words(hintFor);
}

/**
 * What the header search box shows (#77): the check in the URL, so the
 * learner corrects it in place, else the page's word.
 */
export function searchFieldValue(word: string, pruefen: string | null): string {
    const phrase = (pruefen ?? '').trim().split(/\s+/).filter((t) => t !== '').join(' ');
    if (phrase !== '') return phrase;
    try {
        return decodeURIComponent(word);
    } catch {
        return word;
    }
}

/**
 * The check the search box already fetched and passed in the navigation
 * state (#77), when it is for this query and this page; saves the card a
 * second request.
 */
export function preloadedCheck(state: unknown, query: string | null, word: string, lemma: string): Parsed | null {
    if (typeof state !== 'object' || state === null || !('check' in state)) return null;
    const check = (state as { check: CollocationCheck }).check;
    if (!check?.parsed || check.phrase !== query || !checkMatchesPage(check, word, lemma)) return null;
    return check;
}

/**
 * The browser's history entry without the passed check (#77). The browser
 * keeps `history.state` across a reload; without this, a reload would show
 * the stored verdict instead of asking the server again.
 */
export function historyStateWithoutCheck(state: unknown): Record<string, unknown> {
    const rest = typeof state === 'object' && state !== null ? state : {};
    return { ...rest, usr: null };
}

/** Does a noun page hold anything the check could judge? */
export function offersCheck(pairs: Pick<VerbNounPair, 'relation'>[], collocations: Pick<CollocationEntry, 'section'>[]): boolean {
    return pairs.some((p) => CHECKABLE_RELATIONS.includes(p.relation)) || collocations.some((c) => c.section === 'adjective');
}

/** The phrase the card's hint offers to check (#77): the best object pair, else the best dative one (#107), else the best prepositional one. */
export function checkHintExample(pairs: Pick<VerbNounPair, 'relation' | 'phrase'>[]): string | null {
    const best = CHECKABLE_RELATIONS.map((relation) => pairs.find((p) => p.relation === relation)).find((p) => p);
    return best?.phrase ?? null;
}

/** The URL search that runs a check on the current noun page (a tapped suggestion, the hint's example). */
export function checkSearch(phrase: string): string {
    return `?pruefen=${encodeURIComponent(phrase)}`;
}

/** Where a parsed phrase takes the learner: its noun page, with the check in the URL. */
export function checkTarget(check: CollocationCheck): string | null {
    if (!check.parsed) return null;
    return `/wort/${encodeURIComponent(check.noun)}?pruefen=${encodeURIComponent(check.phrase)}`;
}

/** A check only shows on its own noun's page (a hand-edited URL may disagree). */
export function checkMatchesPage(check: CollocationCheck, word: string, lemma: string): boolean {
    return check.parsed && (check.noun === word || check.noun === lemma);
}

const LABELS: Record<CheckVerdict, string> = {
    usual: '✓ Üblich',
    unusual: '✗ Nicht typisch',
    notConfirmed: 'Nicht bestätigt',
    noData: 'Keine Daten',
};

export function verdictLabel(verdict: CheckVerdict): string {
    return LABELS[verdict];
}

/** Decision #124: the card's label; a usual pair typed in another form is "Fast richtig". */
export function checkLabel(check: Parsed): string {
    return check.verdict === 'usual' && formCorrectionOf(check) !== null ? 'Fast richtig' : verdictLabel(check.verdict);
}

export function formCorrectionOf(check: Parsed): CheckFormCorrection | null {
    return check.relation === 'amod' ? null : check.formCorrection;
}

export interface CorrectionPart {
    text: string;
    kind: 'same' | 'wrong' | 'right';
}

/**
 * Decision #124: the typed phrase with each wrong word of the corrected
 * stretch followed by the right one ("auf ~der~ die Antwort"). The typed and
 * corrected stretches have the same number of words.
 */
export function correctionParts(phrase: string, correction: CheckFormCorrection): CorrectionPart[] {
    const at = phrase.indexOf(correction.typed);
    if (at === -1) return [{ text: phrase, kind: 'same' }];
    const parts: CorrectionPart[] = [];
    const same = (text: string) => {
        if (text === '') return;
        const last = parts.at(-1);
        if (last?.kind === 'same') last.text += text;
        else parts.push({ text, kind: 'same' });
    };
    same(phrase.slice(0, at));
    const typed = correction.typed.split(' ');
    const corrected = correction.corrected.split(' ');
    typed.forEach((word, i) => {
        if (i > 0) same(' ');
        if (word === corrected[i]) same(word);
        else {
            parts.push({ text: word, kind: 'wrong' });
            same(' ');
            parts.push({ text: corrected[i], kind: 'right' });
        }
    });
    same(phrase.slice(at + correction.typed.length));
    return parts;
}

/** Decision #124: the rule behind a correction, "warten auf + Akkusativ". */
export function caseRule(check: Parsed): string | null {
    const correction = formCorrectionOf(check);
    if (check.relation === 'amod' || correction === null) return null;
    const verb = check.verb ?? check.verbTyped;
    return check.relation === 'obl' ? `${verb} ${check.preposition} + ${correction.case}` : `${verb} + ${correction.case}`;
}

const DETERMINER = /^(der|die|das|den|dem|des|(ein|kein|mein|dein|sein|ihr|unser|euer|eur)(e|en|em|er|es)?)$/;

/**
 * Decision #125: how the typed phrase's article differs from the corpus's
 * common form - 'without' when the common form has none ("das Auto fahren"
 * -> "Auto fahren"), 'with' when only it has one, 'other' when both have
 * different ones. Null when they are the same, or differ in more than the
 * article (word order, "sich", the noun's form), which the card leaves as
 * it was (#70).
 */
export function articleDifference(typed: string, common: string): 'without' | 'with' | 'other' | null {
    const words = (s: string) =>
        s
            .toLowerCase()
            .split(/\s+/)
            .map((w) => w.replace(/^[^\p{L}]+|[^\p{L}]+$/gu, ''))
            .filter((w) => w !== '');
    // The last word is the verb ("Teil sein"), never an article.
    const isDeterminer = (w: string, i: number, all: string[]) => i < all.length - 1 && DETERMINER.test(w);
    const t = words(typed);
    const c = words(common);
    if (t.join(' ') === c.join(' ')) return null;
    const rest = (all: string[]) => all.filter((w, i) => !isDeterminer(w, i, all)).join(' ');
    if (rest(t) !== rest(c)) return null;
    const hasDeterminer = (all: string[]) => all.some(isDeterminer);
    if (!hasDeterminer(c)) return 'without';
    if (!hasDeterminer(t)) return 'with';
    return 'other';
}

export interface PhrasePart {
    text: string;
    kind: 'noun' | PartnerKind | 'plain';
}

/** The phrase split so the noun and its partner can carry their word-class colour (#63). */
export function phraseParts(p: CheckPhrase, partner: PartnerKind): PhrasePart[] {
    const parts: PhrasePart[] = [];
    for (const text of p.phrase.split(/(\s+)/)) {
        if (text === '') continue;
        const kind = text === p.nounWord ? 'noun' : text === p.partnerWord ? partner : 'plain';
        const last = parts.at(-1);
        if (kind === 'plain' && last?.kind === 'plain') last.text += text;
        else parts.push({ text, kind });
    }
    return parts;
}

/**
 * The sentences a ✓ card shows: the matched pair's, from the page's own data,
 * so a usual check is backed by real sentences without a second request. The
 * phrase decides first; a passive pair ("von einer Kugel getroffen werden")
 * or one with another article is then found by its verb ("sich ..." too) and
 * preposition. Not found, or two pairs fit: nothing, never a guess.
 */
export function checkExamples(
    check: Parsed,
    pairs: Pick<VerbNounPair, 'relation' | 'partner' | 'phrase' | 'phraseCase' | 'examples'>[],
    collocations: Pick<CollocationEntry, 'section' | 'word' | 'examples'>[],
): CollocationExample[] {
    if (check.verdict !== 'usual') return [];
    if (check.relation === 'amod') {
        const entries = collocations.filter((e) => e.section === 'adjective' && e.word === check.adjective);
        return entries.length === 1 ? entries[0].examples : [];
    }
    const sameRelation = pairs.filter((p) => p.relation === check.relation);
    const byPhrase = sameRelation.filter((p) => p.phrase === check.matched?.phrase);
    if (byPhrase.length === 1) return byPhrase[0].examples;
    const verb = check.verb;
    if (verb === null) return [];
    const byVerb = sameRelation.filter(
        (p) =>
            (p.partner === verb || p.partner === `sich ${verb}`) &&
            (check.relation !== 'obl' || p.phraseCase?.preposition === check.preposition),
    );
    return byVerb.length === 1 ? byVerb[0].examples : [];
}
