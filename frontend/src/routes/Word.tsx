import { useEffect, useState } from "react";
import { useParams, Link, useNavigationType } from "react-router";
import type { CollocationResponse, WordSuggestion } from "@collocations/types";
import { fetchCollocations } from "../api/collocations.ts";
import { fetchSearch } from "../api/search.ts";
import { Button } from "@/components/ui/button";
import { CollocationCheckCard } from "../components/CollocationCheckCard.tsx";
import { CompoundsSection } from "../components/CompoundsSection.tsx";
import { ParticleVerbsSection } from "../components/ParticleVerbsSection.tsx";
import { StatusMessage } from "../components/StatusMessage.tsx";
import { JumpStrip } from "../components/JumpStrip.tsx";
import { PartnerGroup } from "../components/PartnerGroup.tsx";
import { arrivalAnnouncement, movesFocusOnArrival } from "../lib/arrival.ts";
import { cn } from "@/lib/utils";
import { wordPage, type WordPage as WordPageData } from "../lib/wordPage.ts";
import { checkHintExample, offersCheck } from "../lib/collocationCheck.ts";
import { ADJECTIVE_FORMS_LABEL, adjectiveFormsLine, nounFormsLine } from "../lib/nounForms.ts";
import { REKTION_LABEL, rektionItems } from "../lib/rektion.ts";
import { declensionTable } from "../lib/declension.ts";
import { DeclensionSection } from "../components/DeclensionSection.tsx";
import { verbForms } from "../lib/verbForms.ts";
import { headwordStyle } from "../lib/headword.ts";
import { notFoundState } from "../lib/notFoundSuggestions.ts";

import { API_BASE_URL } from "../config.ts";

type LookupState =
    | { status: "loading" }
    | { status: "notFound"; suggestions: WordSuggestion[] }
    | { status: "error"; message: string }
    | { status: "ok"; data: CollocationResponse; page: WordPageData };

// Ankunft: the headword (or the not-found title) is the page's h1 and takes focus.
const HEADING_ID = "lookup-heading";

const PRACTICE_LINK = "inline-flex min-h-11 items-center text-[17px] underline decoration-signal decoration-2 underline-offset-4";

function isAbortError(err: unknown): boolean {
    return err instanceof DOMException && err.name === "AbortError";
}

export function Word() {
    const { word } = useParams<{ word: string }>();
    const [attempt, setAttempt] = useState(0); // bumped by "Erneut versuchen" to refetch
    // The last finished lookup, tagged with the word and attempt it was for.
    // While the next one loads, that old page stays on screen, dimmed (Ankunft),
    // instead of collapsing to "Wird geladen". Every lookup ends in a result
    // (ok, notFound or error), so the dim never outlives its request.
    const key = `${word}\u0000${attempt}`;
    const [result, setResult] = useState<{ key: string; word: string; state: Exclude<LookupState, { status: "loading" }> } | null>(null);
    const stale = result !== null && result.key !== key;
    const navigationType = useNavigationType();

    useEffect(() => {
        document.title = word ? `${word} – Wortnetz` : 'Wortnetz';
    }, [word]);

    useEffect(() => {
        if (!word) return;

        const controller = new AbortController();
        const setState = (next: Exclude<LookupState, { status: "loading" }>) =>
            setResult({ key, word: word!, state: next });

        async function run() {
            try {
                const data = await fetchCollocations(
                    API_BASE_URL,
                    word!,
                    controller.signal,
                );

                if (data === null) {
                    const suggestions = await fetchSearch(
                        API_BASE_URL,
                        word!,
                        controller.signal,
                    );
                    setState(notFoundState(suggestions));
                    return;
                }

                setState({ status: "ok", data, page: wordPage(data) });
            } catch (err) {
                if (isAbortError(err)) {
                    return;
                }
                setState({
                    status: "error",
                    message: "Etwas ist schiefgelaufen. Bitte versuchen Sie es erneut.",
                });
            }
        }

        run();

        return () => controller.abort();
    }, [word, key]);

    // A finished lookup moves focus to the heading and scrolls to the top, but
    // only for a navigation the learner started (search, link, retry), never
    // for back/forward or the first load. An error keeps focus: its alert speaks.
    useEffect(() => {
        if (!result || result.state.status === "error") return;
        const retried = attempt > 0;
        if (!retried && !movesFocusOnArrival(navigationType)) return;
        if (!retried) window.scrollTo(0, 0);
        document.getElementById(HEADING_ID)?.focus({ preventScroll: true });
        // Only a new result may move focus, not a later navigation type change.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [result]);

    if (!result) {
        return <StatusMessage variant="loading" role="status">Wird geladen …</StatusMessage>;
    }

    const state = result.state;
    const shownWord = result.word;
    const announcement = arrivalAnnouncement(
        state.status === "ok"
            ? { status: "ok", word: state.data.word, groups: state.page.announcedGroups }
            : state.status === "notFound"
              ? { status: "notFound", word: shownWord, suggestions: state.suggestions.length }
              : { status: "error" },
    );

    return (
        <>
            {/* Always mounted, so a screen reader hears the text change when a lookup finishes. */}
            <p className="sr-only" role="status" aria-live="polite">
                {stale ? "" : announcement}
            </p>
            <div
                aria-busy={stale}
                inert={stale}
                className={cn(
                    "transition-opacity",
                    // Dim only after a pause, so a fast lookup never flickers; reduced motion: no fade.
                    stale ? "opacity-60 delay-200 duration-300 motion-reduce:transition-none" : "duration-0",
                )}
            >
                <WordPage state={state} shownWord={shownWord} onRetry={() => setAttempt((n) => n + 1)} />
            </div>
        </>
    );
}

function WordGroups({ word, groups }: { word: string; groups: WordPageData["groups"] }) {
    // Decided once per word: a group that a refetch adds must not open a second chip.
    const [openedId] = useState(() => groups.find((group) => group.kind === "partners" && group.first)?.id);
    return groups.map((group) =>
        group.kind === "compounds" ? (
            <CompoundsSection key={group.id} group={group} />
        ) : group.kind === "particleVerbs" ? (
            <ParticleVerbsSection key={group.id} group={group} />
        ) : (
            // Decision #103: the first group of the page carries the tap hint.
            <PartnerGroup key={group.id} word={word} group={group} startsOpen={group.id === openedId} hint={group.first} />
        ),
    );
}

function WordPage({
    state,
    shownWord,
    onRetry,
}: {
    state: Exclude<LookupState, { status: "loading" }>;
    shownWord: string;
    onRetry: () => void;
}) {

    if (state.status === "error") {
        return (
            <StatusMessage
                variant="error"
                role="alert"
                title={state.message}
                action={
                    <Button variant="outline" className="h-11 border-foreground px-4" onClick={onRetry}>
                        Erneut versuchen
                    </Button>
                }
            />
        );
    }

    // Decision #103 (supersedes #89 for this page): the dashed thread is replaced by type.
    // The h1 stays the focus target; its text for a screen reader is the same as before.
    if (state.status === "notFound") {
        return (
            <div>
                <div className="hero">
                    <p className="kicker">Keine Ergebnisse</p>
                    <h1 id={HEADING_ID} tabIndex={-1} lang="de" className="headword" style={headwordStyle(shownWord)}>
                        <span className="sr-only">Keine Ergebnisse für „{shownWord}“</span>
                        <span aria-hidden="true">
                            <i className="text-muted-foreground">{shownWord}</i>
                            <span className="text-signal">?</span>
                        </span>
                    </h1>
                </div>
                <section className="sect">
                    {state.suggestions.length > 0 ? (
                        <>
                            <p className="sect-label text-muted-foreground">Meinten Sie:</p>
                            <ul className="cloud-links m-0 flex list-none flex-wrap p-0 font-serif">
                                {state.suggestions.map((s) => (
                                    <li key={s.word}>
                                        <Link to={`/wort/${encodeURIComponent(s.word)}`}>{s.word}</Link>
                                    </li>
                                ))}
                            </ul>
                        </>
                    ) : (
                        <p className="font-serif text-[22px] text-muted-foreground">Auch keine ähnlichen Wörter gefunden.</p>
                    )}
                </section>
            </div>
        );
    }

    const { data, page } = state;
    const forms = verbForms(data);
    const rektion = rektionItems(data.rektion ?? []);
    const nounLine = nounFormsLine(data.verbNounPairs?.article, data.nounForms);
    const declension = declensionTable(data.verbNounPairs?.article, data.declension, data.nounForms);
    const adjectiveLine = adjectiveFormsLine(data.adjectiveForms);
    const article = data.verbNounPairs?.article;

    return (
        <div>
            <div className="hero">
                {/* Decision #103: the word class in words, noun and verb pages only (the article is in the h1). */}
                {data.verbNounPairs && (
                    <p className="kicker">{data.verbNounPairs.side === "noun" ? "Substantiv" : "Verb"}</p>
                )}
                {/* Long compounds shrink to one line, then hyphenate (lang="de"): see .headword in index.css. */}
                <h1 id={HEADING_ID} tabIndex={-1} lang="de" className="headword" style={headwordStyle(data.word)}>
                    {/* Decision #69: the article, muted, only when the searched word is the lemma itself. */}
                    {article && data.verbNounPairs?.lemma === data.word && (
                        <span className="art">{article} </span>
                    )}
                    {data.word}
                </h1>
                {/* Decision #101: a noun's genitive and plural, no label (it reads as grammar: des Raumes · die Räume). */}
                {nounLine && (
                    <p className="mt-1 flex flex-wrap items-baseline gap-x-2">
                        <span className="type-forms">{nounLine}</span>
                    </p>
                )}
                {declension && <DeclensionSection key={data.word} table={declension} />}
                {/* Decision #101: an adjective's degrees. */}
                {adjectiveLine && (
                    <p className="mt-1 flex flex-wrap items-baseline gap-x-2">
                        <span className="text-xs text-muted-foreground">{ADJECTIVE_FORMS_LABEL}</span>
                        <span className="type-forms">{adjectiveLine}</span>
                    </p>
                )}
                {/* Decision #92: Formenzeile - the verb's forms found in the sentences below. */}
                {forms.length > 0 && (
                    <p className="mt-1 flex flex-wrap items-baseline gap-x-2">
                        <span className="text-xs text-muted-foreground">In den Sätzen:</span>
                        <span className="type-forms">{forms.join(" · ")}</span>
                    </p>
                )}
                {/* Decisions #99, #106: Rektion line - the preposition and case a verb, noun or adjective takes, after the forms line. */}
                {rektion.length > 0 && (
                    <p className="mt-1 flex flex-wrap items-baseline gap-x-2">
                        <span className="text-xs text-muted-foreground">{REKTION_LABEL}</span>
                        <span className="type-forms">
                            {rektion.map((item, i) => (
                                <span key={item.preposition}>
                                    {i > 0 && " · "}
                                    {item.preposition}
                                    {item.caseAbbr && (
                                        <>
                                            {" + "}
                                            <abbr title={item.caseTitle ?? undefined}>
                                                {item.caseAbbr}
                                            </abbr>
                                        </>
                                    )}
                                </span>
                            ))}
                        </span>
                    </p>
                )}
                {/* Decisions #137, #139: only where a round exists. */}
                {(data.verbNounPairs?.practice || data.verbNounPairs?.prepositionPractice) && (
                    <p className="mt-2 flex flex-wrap gap-x-6">
                        {data.verbNounPairs.practice && (
                            <Link to={`/ueben/${encodeURIComponent(data.word)}`} className={PRACTICE_LINK}>
                                Verben zu „{data.word}“ üben
                            </Link>
                        )}
                        {data.verbNounPairs.prepositionPractice && (
                            <Link to={`/ueben/${encodeURIComponent(data.word)}/praepositionen`} className={PRACTICE_LINK}>
                                Präpositionen zu „{data.word}“ üben
                            </Link>
                        )}
                    </p>
                )}
            </div>
            <JumpStrip groups={page.groups} />
            {/* Decisions #70, #74, #76: "Passt das zusammen?" on noun pages, for verbs, adjectives and prepositional verbs. */}
            {data.verbNounPairs?.side === "noun" && (
                <CollocationCheckCard
                    word={data.word}
                    lemma={data.verbNounPairs.lemma}
                    showHint={offersCheck(data.verbNounPairs.pairs, data.collocations)}
                    hintExample={checkHintExample(data.verbNounPairs.pairs)}
                    pairs={data.verbNounPairs.pairs}
                    collocations={data.collocations}
                />
            )}
            {page.notice === "empty" && (
                <StatusMessage variant="empty">
                    Zu <i>{data.word}</i> haben wir in unseren Texten noch keine Verbindungen gefunden.
                </StatusMessage>
            )}
            {/* Keyed by the word, so a new word starts with its own open chips. */}
            <WordGroups key={data.word} word={data.word} groups={page.groups} />
            {/* Decision #79: rare words keep only well-attested partners, so say why the page is short. */}
            {page.notice === "thin" && (
                <StatusMessage variant="thin" className="mb-6">
                    Zu <i>{data.word}</i> haben wir noch wenige Verbindungen: Wir zeigen nur, was in
                    mindestens drei Sätzen unserer Texte vorkommt.
                </StatusMessage>
            )}
        </div>
    );
}
