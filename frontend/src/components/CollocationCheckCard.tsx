import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router';
import type { CheckPhrase, CollocationCheck, CollocationEntry, VerbNounPair } from '@collocations/types';
import { cn } from '@/lib/utils';
import {
    checkMatchesPage,
    checkSearch,
    checkTarget,
    partnerKind,
    partnerTyped,
    phraseParts,
    historyStateWithoutCheck,
    preloadedCheck,
    betterWith,
    articleDifference,
    caseRule,
    checkExamples,
    checkLabel,
    correctionParts,
    formCorrectionOf,
    moreSuggestionsLabel,
    unusualReason,
    type PartnerKind,
} from '@/lib/collocationCheck.ts';
import { HIGHLIGHT } from '@/lib/highlight.tsx';
import { ExampleSentences } from './ExampleSentences.tsx';
import { ReadingPanel } from './ReadingPanel.tsx';
import { UnparsedCheckHint } from './UnparsedCheckHint.tsx';
import { fetchCheck } from '../api/check.ts';
import { API_BASE_URL } from '../config.ts';

// Decision #70: "Passt das zusammen?" on a noun page. The check lives in
// the URL (?pruefen=…), so the back button and shared links work. #74 adds
// adjective + noun: the same card, with the partner's word class. #75: the
// field takes a whole phrase, like the search box, so both agree. #76 adds
// a verb with a prepositional noun ("an einer Sitzung teilnehmen"). #77:
// the card has no field of its own any more; the header search box is the
// one input, and the card shows the verdict or a hint pointing at it.

const PARAM = 'pruefen';

type Parsed = Extract<CollocationCheck, { parsed: true }>;

function Phrase({ phrase, partner }: { phrase: CheckPhrase; partner: PartnerKind }) {
    return (
        <>
            {phraseParts(phrase, partner).map((part, i) =>
                part.kind === 'plain' ? (
                    <span key={i}>{part.text}</span>
                ) : (
                    // Decision #103: the noun and the partner are signal italic, whatever their word class.
                    <span key={i} className={HIGHLIGHT}>
                        {part.text}
                    </span>
                ),
            )}
        </>
    );
}

// The phrase as typed, with the noun and the typed partner form coloured.
function typedPhrase(check: Parsed): CheckPhrase {
    const nounWord = check.phrase.split(' ').find((t) => t.toLowerCase() === check.noun.toLowerCase()) ?? check.noun;
    return { phrase: check.phrase, nounWord, partnerWord: partnerTyped(check) };
}

// The explanation, the suggestions and the footnote: every verdict except an
// unusual one with a correction to offer (that is BestCorrection, #98).
function PlainBody({ check, partner }: { check: Parsed; partner: PartnerKind }) {
    // An adjective is named as typed: the tagger's lemmas read oddly in a
    // sentence ("erster", "reg" for "rege").
    const partnerLemma = check.relation === 'amod' ? check.adjectiveTyped.toLowerCase() : (check.verb ?? check.verbTyped);
    const typical = partner === 'adjective' ? 'typisches Adjektiv' : 'typisches Verb';
    return (
        <>
            <p className="text-[15px] text-muted-foreground mb-2.5 leading-snug">
                {check.verdict === 'usual' && (
                    <>Eine gängige Verbindung.{check.suggestions.length > 0 && ' Noch häufiger:'}</>
                )}
                {check.verdict === 'unusual' &&
                    (unusualReason(check) === 'preposition' ? (
                        <>
                            Mit <i>{partnerLemma}</i> steht bei <i>{check.noun}</i> meist eine andere Präposition.
                            {check.suggestions.length > 0 && ' Typisch sind:'}
                        </>
                    ) : check.relation === 'obl' ? (
                        <>
                            In unseren Texten (Nachrichten, Wikipedia, Web) ist <i>{partnerLemma}</i> mit{' '}
                            <i>
                                {check.prepositionTyped.toLowerCase()} … {check.noun}
                            </i>{' '}
                            keine typische Verbindung.{check.suggestions.length > 0 && ' Typisch sind:'}
                        </>
                    ) : (
                        <>
                            In unseren Texten (Nachrichten, Wikipedia, Web) ist <i>{partnerLemma}</i> kein {typical} zu{' '}
                            <i>{check.noun}</i>.{check.suggestions.length > 0 && ' Typisch sind:'}
                        </>
                    ))}
                {/* #123: the noun has data, but too little on this pair to judge it. */}
                {check.verdict === 'notConfirmed' && (
                    <>
                        Dazu finden wir in unseren Texten (Nachrichten, Wikipedia, Web) zu wenige Belege. Das heißt
                        nicht, dass die Verbindung falsch ist.
                        {check.suggestions.length > 0 && (
                            <>
                                {' '}
                                Häufig mit <i>{check.noun}</i>:
                            </>
                        )}
                    </>
                )}
                {check.verdict === 'noData' && (
                    <>
                        Zu <i>{check.noun}</i> haben wir in unseren Texten{' '}
                        {partner === 'adjective'
                            ? 'zu wenige Adjektive'
                            : check.relation === 'obl'
                              ? 'keine Verben mit Präposition'
                              : 'keine Verben'}{' '}
                        gefunden. Das heißt nicht, dass die Verbindung falsch ist – wir können sie nur nicht prüfen.
                    </>
                )}
            </p>
            {check.suggestions.length > 0 && (
                <ul className="font-serif text-[22px] leading-tight list-none p-0 mb-3">
                    {check.suggestions.map((s) => (
                        <li key={s.phrase}>
                            <span className="text-muted-foreground">→ </span>
                            {/* #81: a suggestion runs its own check, like every other partner is tappable. */}
                            <Link
                                to={{ search: checkSearch(s.phrase) }}
                                className="inline-block py-2 underline decoration-muted-foreground/40 underline-offset-4 hover:decoration-foreground">
                                <Phrase phrase={s} partner={partner} />
                            </Link>
                        </li>
                    ))}
                </ul>
            )}
            {check.verdict === 'unusual' && (
                <p className="text-xs text-muted-foreground mb-3">
                    {partner === 'adjective' ? (
                        <>Alltägliche Verbindungen fehlen in unseren Texten manchmal.</>
                    ) : (
                        <>
                            Alltägliche Verbindungen wie <i>Kaffee bestellen</i> fehlen in unseren Texten manchmal.
                        </>
                    )}
                </p>
            )}
        </>
    );
}

// Decision #98 "Kompakte Pruefung": a failed check shows the struck phrase, one
// short line and the best correction, big and tappable; the other suggestions
// sit in a real <details>, so a screen reader finds them too.
function BestCorrection({ check, partner }: { check: Parsed; partner: PartnerKind }) {
    const [best, ...others] = check.suggestions;
    const withWord = betterWith(check);
    return (
        <>
            <p className="text-[15px] text-muted-foreground mb-1 leading-snug">
                {withWord === null ? (
                    <>Besser so:</>
                ) : (
                    <>
                        Besser mit <i>{withWord}</i>:
                    </>
                )}
            </p>
            {/* inline-block, not inline-flex: a flex link made of spans swallows the spaces between the words. */}
            <p className="mb-1">
                <Link
                    to={{ search: checkSearch(best.phrase) }}
                    className="inline-block py-2 font-serif text-[34px] leading-tight underline decoration-1 underline-offset-4">
                    <Phrase phrase={best} partner={partner} />
                </Link>
            </p>
            {others.length > 0 && (
                <details>
                    <summary className="inline-flex min-h-11 cursor-pointer items-center text-sm text-muted-foreground underline underline-offset-4 marker:content-none [&::-webkit-details-marker]:hidden">
                        {moreSuggestionsLabel(others.length)}
                    </summary>
                    <ul className="font-serif text-[22px] leading-tight list-none p-0 mb-1">
                        {others.map((s) => (
                            <li key={s.phrase}>
                                <span className="text-muted-foreground">→ </span>
                                <Link
                                    to={{ search: checkSearch(s.phrase) }}
                                    className="inline-block py-2 underline decoration-muted-foreground/40 underline-offset-4 hover:decoration-foreground">
                                    <Phrase phrase={s} partner={partner} />
                                </Link>
                            </li>
                        ))}
                    </ul>
                </details>
            )}
        </>
    );
}

// Decision #124: the typed phrase with each wrong word struck and the right
// one after it, and the rule behind it.
function FormCorrection({ check }: { check: Parsed }) {
    const correction = formCorrectionOf(check)!;
    return (
        <>
            <p className="font-serif text-[28px] leading-tight mt-2 mb-1.5">
                {correctionParts(check.phrase, correction).map((part, i) =>
                    part.kind === 'wrong' ? (
                        <s key={i} className="text-muted-foreground decoration-muted-foreground">
                            {part.text}
                        </s>
                    ) : part.kind === 'right' ? (
                        <strong key={i} className={cn(HIGHLIGHT, 'font-semibold')}>
                            {part.text}
                        </strong>
                    ) : (
                        <span key={i}>{part.text}</span>
                    ),
                )}
            </p>
            <p className="text-[15px] text-muted-foreground mb-2.5 leading-snug">
                Die Verbindung ist üblich, aber die Form stimmt nicht: <i>{caseRule(check)}</i>, also{' '}
                <i>{correction.corrected}</i>.
            </p>
        </>
    );
}

const ARTICLE_NOTE = { without: 'Meist ohne Artikel', with: 'Meist mit Artikel', other: 'Meist mit diesem Artikel' };

// Decision #125: the card shows the corpus's common form (#70); when only the
// article differs from what was typed, it says so instead of changing it
// silently. It does not say the typed article is wrong: "das Auto fahren" is
// fine, "die Stellung nehmen" is not, and the data cannot tell them apart.
function ArticleNote({ typed, common }: { typed: string; common: string }) {
    const difference = articleDifference(typed, common);
    if (difference === null) return null;
    return (
        <p className="text-[15px] text-muted-foreground mb-1.5 leading-snug">
            {ARTICLE_NOTE[difference]} – Sie haben „{typed}“ geschrieben.
        </p>
    );
}

type PagePairs = Pick<VerbNounPair, 'relation' | 'partner' | 'phrase' | 'phraseCase' | 'examples'>[];
type PageEntries = Pick<CollocationEntry, 'section' | 'word' | 'examples'>[];

function Verdict({ check, pairs, collocations }: { check: Parsed; pairs: PagePairs; collocations: PageEntries }) {
    const partner = partnerKind(check);
    const corrected = check.verdict === 'usual' && formCorrectionOf(check) !== null;
    // A ✓ backed by the pair's own sentences, the ones its chip opens to.
    const examples = checkExamples(check, pairs, collocations);
    return (
        <>
            <span
                className={cn(
                    // A label: the verdict is a word, not a colour.
                    'type-label inline-block',
                    check.verdict === 'usual' ? 'text-foreground' : 'text-muted-foreground',
                )}
            >
                {checkLabel(check)}
            </span>
            {corrected ? (
                <FormCorrection check={check} />
            ) : (
                <p className="font-serif text-[28px] leading-tight mt-2 mb-1.5">
                    {check.verdict === 'unusual' ? (
                        <s className="decoration-muted-foreground">
                            <Phrase phrase={typedPhrase(check)} partner={partner} />
                        </s>
                    ) : (
                        <Phrase phrase={check.matched ?? typedPhrase(check)} partner={partner} />
                    )}
                </p>
            )}
            {!corrected && check.verdict === 'usual' && check.matched && (
                <ArticleNote typed={check.phrase} common={check.matched.phrase} />
            )}
            {check.verdict === 'unusual' && check.suggestions.length > 0 ? (
                <BestCorrection check={check} partner={partner} />
            ) : corrected ? null : (
                <PlainBody check={check} partner={partner} />
            )}
            {examples.length > 0 && (
                <ReadingPanel>
                    <ExampleSentences examples={examples} />
                </ReadingPanel>
            )}
        </>
    );
}

interface CollocationCheckCardProps {
    word: string;      // the page's word
    lemma: string;     // the lab lemma the page matched
    showHint: boolean; // the noun has object pairs, prepositional pairs or adjectives to check against
    hintExample: string | null; // a phrase the hint offers to check (#77)
    pairs: PagePairs;           // the page's verb pairs, whose sentences a ✓ shows
    collocations: PageEntries;  // the page's other partners (the adjectives, #74)
}

export function CollocationCheckCard({ word, lemma, showHint, hintExample, pairs, collocations }: CollocationCheckCardProps) {
    const [searchParams] = useSearchParams();
    const query = searchParams.get(PARAM);
    const location = useLocation();
    // The search box already fetched this check (#77): show it without a second request.
    const preloaded = preloadedCheck(location.state, query, word, lemma);
    // The last check, tagged with the query and page it was for, so a new
    // query hides the old verdict without resetting state in the effect.
    // A null check is a phrase the server could not parse.
    const key = `${query}\u0000${word}\u0000${lemma}`;
    const [result, setResult] = useState<{ key: string; check: Parsed | null } | null>(null);
    const current = result?.key === key ? result : null;
    const check = preloaded ?? current?.check ?? null;
    const unparsed = !preloaded && current !== null && current.check === null;
    const navigate = useNavigate();
    const hasPreloaded = preloaded !== null;

    // Used once: drop it from the history entry, so a reload or a later
    // back/forward asks the server again. Not through the router, which
    // would re-render without it and fetch now.
    useEffect(() => {
        if (hasPreloaded) window.history.replaceState(historyStateWithoutCheck(window.history.state), '');
    }, [hasPreloaded]);

    useEffect(() => {
        if (!query || hasPreloaded) return;
        const controller = new AbortController();
        fetchCheck(API_BASE_URL, query, controller.signal)
            .then((result) => {
                if (!result.parsed) {
                    setResult({ key, check: null });
                } else if (checkMatchesPage(result, word, lemma)) {
                    setResult({ key, check: result });
                } else {
                    // A phrase about another noun ("eine Entscheidung treffen"
                    // typed on the Regen page) opens that noun's page.
                    const target = checkTarget(result);
                    if (target) navigate(target, { replace: true, state: { check: result } });
                }
            })
            .catch(() => {
                // A failed check shows the page without a card, never an error.
            });
        return () => controller.abort();
    }, [query, word, lemma, key, navigate, hasPreloaded]);

    if (!check && !unparsed) {
        if (!showHint) return null;
        return (
            <p className="pad mx-auto mt-4 mb-3 max-w-[1100px] text-sm text-muted-foreground leading-snug">
                Passt ein Wort zu <i>{word}</i>? Geben Sie oben die ganze Verbindung ein
                {hintExample !== null && (
                    <>
                        , z.&nbsp;B.{' '}
                        <Link
                            to={{ search: checkSearch(hintExample) }}
                            className="italic underline underline-offset-2 hover:text-foreground">
                            {hintExample}
                        </Link>
                    </>
                )}
                .
            </p>
        );
    }

    return (
        <section className="mx-auto max-w-[1100px] border-b border-rule px-[18px] py-4" aria-label="Verbindung prüfen">
            {/* Announced when a check arrives; the learner corrects the phrase in the header field. */}
            <div aria-live="polite">
                {check && <Verdict check={check} pairs={pairs} collocations={collocations} />}
                {unparsed && (
                    <p className="text-sm text-muted-foreground">
                        <UnparsedCheckHint />
                    </p>
                )}
            </div>
        </section>
    );
}
