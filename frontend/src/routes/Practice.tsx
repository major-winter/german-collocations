import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import type { PrepositionGap, VerbGap } from '@collocations/types';
import { Button } from '@/components/ui/button';
import { StatusMessage } from '@/components/StatusMessage.tsx';
import { PracticeRound } from '@/components/PracticeRound.tsx';
import { PREPOSITION_EXERCISE, verbExercise, type Exercise } from '@/lib/exercises.tsx';
import { drawRound, type PracticeGap } from '@/lib/practice.ts';
import { fetchPrepositionPractice, fetchVerbPractice } from '../api/practice.ts';
import { API_BASE_URL } from '../config.ts';

// Decisions #137 ("Welches Verb fehlt?" for a noun) and #139 ("Welche Präposition
// fehlt?" for a noun or a verb), from the sentences the word's page shows.
// Answers stay in the browser, and nothing is saved.

interface PracticeSet<Gap extends PracticeGap> {
    word: string; // the lab word, "Entscheidung" for /ueben/Entscheidungen
    gaps: Gap[];
    exercise: Exercise<Gap>;
}
type Loaded<Gap extends PracticeGap> = { status: 'ok'; practice: PracticeSet<Gap> } | { status: 'none' } | { status: 'error' };
type Load<Gap extends PracticeGap> = (word: string, signal: AbortSignal) => Promise<PracticeSet<Gap> | null>;

const loadVerbs: Load<VerbGap> = async (word, signal) => {
    const practice = await fetchVerbPractice(API_BASE_URL, word, signal);
    return practice && { word: practice.noun, gaps: practice.gaps, exercise: verbExercise(practice) };
};
const loadPrepositions: Load<PrepositionGap> = async (word, signal) => {
    const practice = await fetchPrepositionPractice(API_BASE_URL, word, signal);
    return practice && { word: practice.word, gaps: practice.gaps, exercise: PREPOSITION_EXERCISE };
};

export function VerbPractice() {
    return <Practice load={loadVerbs} />;
}

export function PrepositionPractice() {
    return <Practice load={loadPrepositions} />;
}

const LINK = 'inline-flex min-h-11 items-center text-[15px] underline decoration-signal decoration-2 underline-offset-4';

function BackLink({ word }: { word: string }) {
    return (
        <Link to={`/wort/${encodeURIComponent(word)}`} className={LINK}>
            Zurück zu „{word}“
        </Link>
    );
}

function Practice<Gap extends PracticeGap>({ load }: { load: Load<Gap> }) {
    const { word = '' } = useParams<{ word: string }>();
    const [attempt, setAttempt] = useState(0); // bumped by "Erneut versuchen"
    const key = `${word}\u0000${attempt}`;
    const [result, setResult] = useState<{ key: string; loaded: Loaded<Gap> } | null>(null);

    useEffect(() => {
        document.title = `${word} üben – Wortnetz`;
        window.scrollTo(0, 0);
    }, [word]);

    useEffect(() => {
        const controller = new AbortController();
        load(word, controller.signal).then(
            (practice) => setResult({ key, loaded: practice ? { status: 'ok', practice } : { status: 'none' } }),
            () => {
                if (!controller.signal.aborted) setResult({ key, loaded: { status: 'error' } });
            },
        );
        return () => controller.abort();
    }, [load, word, key]);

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

function Rounds<Gap extends PracticeGap>({ word, practice }: { word: string; practice: PracticeSet<Gap> }) {
    const { gaps: allGaps, exercise } = practice;
    const [round, setRound] = useState(() => ({ number: 1, gaps: drawRound(allGaps, new Set(), Math.random, exercise.answerOf) }));
    const [shown, setShown] = useState<ReadonlySet<Gap>>(() => new Set(round.gaps));

    function nextRound() {
        const gaps = drawRound(allGaps, shown, Math.random, exercise.answerOf);
        setShown(new Set([...shown, ...gaps]));
        setRound({ number: round.number + 1, gaps });
    }

    return (
        <>
            <div className="hero">
                <p className="kicker">{exercise.question}</p>
                <h1 lang="de" className="mt-2 font-serif text-[44px] font-normal leading-none break-words hyphens-auto">
                    {practice.word}
                </h1>
            </div>
            <PracticeRound
                key={round.number}
                gaps={round.gaps}
                exercise={exercise}
                focusOnStart={round.number > 1}
                onNextRound={nextRound}
            />
            <p className="pad mt-2">
                <BackLink word={word} />
            </p>
        </>
    );
}
