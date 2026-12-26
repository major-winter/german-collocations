import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import type { VerbGap, VerbGapPractice } from '@collocations/types';
import { Button } from '@/components/ui/button';
import { StatusMessage } from '@/components/StatusMessage.tsx';
import { PracticeRound } from '@/components/PracticeRound.tsx';
import { drawRound } from '@/lib/practice.ts';
import { fetchPractice } from '../api/practice.ts';
import { API_BASE_URL } from '../config.ts';

// Decision #137: "Welches Verb fehlt?" for a noun, from the sentences its page
// shows. Answers stay in the browser, and nothing is saved.

type Loaded = { status: 'ok'; practice: VerbGapPractice } | { status: 'none' } | { status: 'error' };

const LINK = 'inline-flex min-h-11 items-center text-[15px] underline decoration-signal decoration-2 underline-offset-4';

function BackLink({ word }: { word: string }) {
    return (
        <Link to={`/wort/${encodeURIComponent(word)}`} className={LINK}>
            Zurück zu „{word}“
        </Link>
    );
}

export function Practice() {
    const { word = '' } = useParams<{ word: string }>();
    const [attempt, setAttempt] = useState(0); // bumped by "Erneut versuchen"
    const key = `${word}\u0000${attempt}`;
    const [result, setResult] = useState<{ key: string; loaded: Loaded } | null>(null);

    useEffect(() => {
        document.title = `${word} üben – Wortnetz`;
        window.scrollTo(0, 0);
    }, [word]);

    useEffect(() => {
        const controller = new AbortController();
        fetchPractice(API_BASE_URL, word, controller.signal).then(
            (practice) => setResult({ key, loaded: practice ? { status: 'ok', practice } : { status: 'none' } }),
            () => {
                if (!controller.signal.aborted) setResult({ key, loaded: { status: 'error' } });
            },
        );
        return () => controller.abort();
    }, [word, key]);

    const loaded = result?.key === key ? result.loaded : null;
    if (loaded === null) {
        return <StatusMessage variant="loading" role="status">Wird geladen …</StatusMessage>;
    }
    if (loaded.status === 'error') {
        return (
            <StatusMessage
                variant="error"
                role="alert"
                title="Etwas ist schiefgelaufen. Bitte versuchen Sie es erneut."
                action={
                    <Button variant="outline" className="h-11 border-foreground px-4" onClick={() => setAttempt((count) => count + 1)}>
                        Erneut versuchen
                    </Button>
                }
            />
        );
    }
    if (loaded.status === 'none') {
        return (
            <StatusMessage
                variant="error"
                title={<>Zu „{word}“ haben wir noch keine Übung.</>}
                action={<BackLink word={word} />}
            />
        );
    }
    return <Rounds key={key} word={word} practice={loaded.practice} />;
}

function Rounds({ word, practice }: { word: string; practice: VerbGapPractice }) {
    const [round, setRound] = useState(() => ({ number: 1, gaps: drawRound(practice.gaps, new Set(), Math.random) }));
    const [shown, setShown] = useState<ReadonlySet<VerbGap>>(() => new Set(round.gaps));

    function nextRound() {
        const gaps = drawRound(practice.gaps, shown, Math.random);
        setShown(new Set([...shown, ...gaps]));
        setRound({ number: round.number + 1, gaps });
    }

    return (
        <>
            <div className="hero">
                <p className="kicker">Welches Verb fehlt?</p>
                <h1 lang="de" className="mt-2 font-serif text-[44px] font-normal leading-none break-words hyphens-auto">
                    {practice.noun}
                </h1>
            </div>
            <PracticeRound
                key={round.number}
                gaps={round.gaps}
                noun={practice.noun}
                verbs={practice.verbs}
                focusOnStart={round.number > 1}
                onNextRound={nextRound}
            />
            <p className="pad mt-2">
                <BackLink word={word} />
            </p>
        </>
    );
}
