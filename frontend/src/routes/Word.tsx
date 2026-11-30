import { useEffect, useState } from "react";
import { useParams, Link, useNavigationType } from "react-router";
import type { CollocationResponse, WordSuggestion } from "@collocations/types";
import { fetchCollocations } from "../api/collocations.ts";
import { fetchSearch } from "../api/search.ts";
import { Button } from "@/components/ui/button";
import { CollocationCheckCard } from "../components/CollocationCheckCard.tsx";
import { CollocationList } from "../components/CollocationList.tsx";
import { CompoundsSection } from "../components/CompoundsSection.tsx";
import { StatusMessage } from "../components/StatusMessage.tsx";
import { JumpStrip } from "../components/JumpStrip.tsx";
import { VerbNounPairs } from "../components/VerbNounPairs.tsx";
import { groupCount, hasAnyResults, isThinPage } from "../lib/verbNounGroups.ts";
import { arrivalAnnouncement, movesFocusOnArrival } from "../lib/arrival.ts";
import { cn } from "@/lib/utils";
import { resultKeys } from "../lib/resultKeys.ts";
import { jumpGroups } from "../lib/jumpGroups.ts";
import { checkHintExample } from "../lib/collocationCheck.ts";
import { ADJECTIVE_FORMS_LABEL, adjectiveFormsLine, nounFormsLine } from "../lib/nounForms.ts";
import { REKTION_LABEL, rektionItems } from "../lib/rektion.ts";
import { verbForms } from "../lib/verbForms.ts";
import { headwordStyle } from "../lib/headword.ts";
import { capSuggestions } from "../lib/notFoundSuggestions.ts";

import { API_BASE_URL } from "../config.ts";

type LookupState =
    | { status: "loading" }
    | { status: "notFound"; suggestions: WordSuggestion[] }
    | { status: "error"; message: string }
    | { status: "ok"; data: CollocationResponse };

// Ankunft: the headword (or the not-found title) is the page's h1 and takes focus.
const HEADING_ID = "lookup-heading";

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
                    setState({ status: "notFound", suggestions: capSuggestions(suggestions) });
                    return;
                }

                setState({ status: "ok", data });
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
            ? { status: "ok", word: state.data.word, groups: groupCount(state.data) }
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

    const forms = verbForms(state.data);
    const rektion = rektionItems(state.data.rektion ?? []);
    const nounLine = nounFormsLine(state.data.verbNounPairs?.article, state.data.nounForms);
    const adjectiveLine = adjectiveFormsLine(state.data.adjectiveForms);
    const article = state.data.verbNounPairs?.article;
    // Decision #103: the first group of the page carries the tap hint; verb pairs come first when there are any.
    const hasPairs = (state.data.verbNounPairs?.pairs.length ?? 0) > 0;

    return (
        <div>
            <div className="hero">
                {/* Decision #103: the word class in words, noun and verb pages only (the article is in the h1). */}
                {state.data.verbNounPairs && (
                    <p className="kicker">{state.data.verbNounPairs.side === "noun" ? "Substantiv" : "Verb"}</p>
                )}
                {/* Long compounds shrink to one line, then hyphenate (lang="de"): see .headword in index.css. */}
                <h1 id={HEADING_ID} tabIndex={-1} lang="de" className="headword" style={headwordStyle(state.data.word)}>
                    {/* Decision #69: the article, muted, only when the searched word is the lemma itself. */}
                    {article && state.data.verbNounPairs?.lemma === state.data.word && (
                        <span className="art">{article} </span>
                    )}
                    {state.data.word}
                </h1>
                {/* Decision #101: a noun's genitive and plural, no label (it reads as grammar: des Raumes · die Räume). */}
                {nounLine && (
                    <p className="mt-1 flex flex-wrap items-baseline gap-x-2">
                        <span className="type-forms">{nounLine}</span>
                    </p>
                )}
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
            </div>
            <JumpStrip groups={jumpGroups(state.data)} />
            {/* Decisions #70, #74, #76: "Passt das zusammen?" on noun pages, for verbs, adjectives and prepositional verbs. */}
            {state.data.verbNounPairs?.side === "noun" && (
                <CollocationCheckCard
                    word={state.data.word}
                    lemma={state.data.verbNounPairs.lemma}
                    showHint={
                        state.data.verbNounPairs.pairs.some((p) => p.relation !== "nsubj") ||
                        state.data.collocations.some((c) => c.section === "adjective")
                    }
                    hintExample={checkHintExample(state.data.verbNounPairs.pairs)}
                />
            )}
            {/* Decision #60: verbs (or nouns) first - what the user came for. */}
            {state.data.verbNounPairs && (
                <VerbNounPairs key={resultKeys(state.data.word).pairs} data={state.data.verbNounPairs} hint />
            )}
            <CollocationList
                key={resultKeys(state.data.word).list}
                word={state.data.word}
                entries={state.data.collocations}
                showEmptyMessage={!hasAnyResults(state.data)}
                openFirst={!hasPairs}
                showHint={!hasPairs}
            />
            {/* Decision #104: the nouns that end in the headword, after the partner groups. */}
            {state.data.compounds && state.data.verbNounPairs && (
                <CompoundsSection headword={state.data.verbNounPairs.lemma} compounds={state.data.compounds} />
            )}
            {/* Decision #79: rare words keep only well-attested partners, so say why the page is short. */}
            {isThinPage(state.data) && (
                <StatusMessage variant="thin" className="mb-6">
                    Zu <i>{state.data.word}</i> haben wir noch wenige Verbindungen: Wir zeigen nur, was in
                    mindestens drei Sätzen unserer Texte vorkommt.
                </StatusMessage>
            )}
        </div>
    );
}
