import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { Check, EqualApproximately, Eye, SkipForward, X } from 'lucide-react';
import type { GapVerb, VerbGap } from '@collocations/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { HIGHLIGHT } from '@/lib/highlight.tsx';
import { cn } from '@/lib/utils';
import { gradeAnswer, infinitiveStart, knownCount, type GapResult } from '@/lib/practice.ts';

const ACTION = 'h-11 px-5 text-base';
const QUIET = 'min-h-11 text-[15px] text-muted-foreground underline underline-offset-4 hover:text-foreground';

/** The noun in signal italic, like in every example sentence (#103). */
function WithNoun({ text, noun }: { text: string; noun: string }) {
    // Split into words and the text between them; no lookbehind, which iOS before 16.4 cannot parse.
    return text.split(/([\p{L}\p{N}]+(?:-[\p{L}\p{N}]+)*)/u).map((part, position) =>
        part === noun ? <span key={position} className={HIGHLIGHT}>{part}</span> : part,
    );
}

function GapSentence({ gap, solved }: { gap: VerbGap; solved: boolean }) {
    return (
        <p lang="de" className="type-example">
            <WithNoun text={gap.before} noun={gap.nounWord} />
            {solved ? (
                <span className="text-correct italic underline decoration-2 underline-offset-4">{gap.answer}</span>
            ) : (
                <>
                    <span className="sr-only">Lücke</span>
                    <span aria-hidden="true" className="inline-block w-[4.5em] border-b-2 border-foreground">&nbsp;</span>
                </>
            )}
            <WithNoun text={gap.after} noun={gap.nounWord} />
        </p>
    );
}

type Outcome = GapResult['grade']['kind'];

// Green check, red cross; neutral for a verb that is usual too, the solution
// and a skipped sentence. The words beside it say the same, so colour is never the only cue.
const MARKS = {
    correct: { Icon: Check, circle: 'bg-correct', text: 'text-correct' },
    other: { Icon: X, circle: 'bg-incorrect', text: 'text-incorrect' },
    alsoUsual: { Icon: EqualApproximately, circle: 'bg-muted-foreground', text: 'text-foreground' },
    shown: { Icon: Eye, circle: 'bg-muted-foreground', text: 'text-foreground' },
    skipped: { Icon: SkipForward, circle: 'bg-muted-foreground', text: 'text-foreground' },
} satisfies Record<Outcome, unknown>;

function Mark({ outcome, small = false }: { outcome: Outcome; small?: boolean }) {
    const { Icon, circle } = MARKS[outcome];
    return (
        <span
            aria-hidden="true"
            data-outcome={outcome}
            className={cn('inline-flex shrink-0 items-center justify-center rounded-full text-background', circle, small ? 'size-5' : 'size-8')}
        >
            <Icon size={small ? 13 : 20} strokeWidth={3} />
        </span>
    );
}

function Feedback({ result, noun }: { result: GapResult; noun: string }) {
    const { gap, grade, typed } = result;
    const written = <i>{gap.answer}</i>;
    return (
        <>
            <p className={cn('type-label flex items-center gap-2.5', MARKS[grade.kind].text)}>
                <Mark outcome={grade.kind} />
                {grade.kind === 'correct' && 'Richtig'}
                {grade.kind === 'alsoUsual' && `Auch üblich: ${grade.verb}`}
                {grade.kind === 'other' && 'Leider nicht'}
                {grade.kind === 'shown' && 'Lösung'}
            </p>
            {grade.kind === 'other' && (
                <p className="mt-2 text-[15px] leading-snug text-muted-foreground">
                    Ihre Antwort: <s lang="de" className="text-incorrect">{typed}</s>. In diesem Satz steht {written}:
                </p>
            )}
            {grade.kind === 'alsoUsual' && (
                <p className="mt-1 text-[15px] leading-snug text-muted-foreground">
                    <i>{grade.verb}</i> passt auch zu <i>{noun}</i>. In diesem Satz steht {written}:
                </p>
            )}
            <p lang="de" className="mt-2 font-serif text-[28px] leading-tight">{gap.phrase}</p>
            {grade.kind === 'correct' && !grade.exact && (
                <p className="mt-1 text-[15px] leading-snug text-muted-foreground">
                    Das Verb stimmt. In diesem Satz hat es die Form {written}.
                </p>
            )}
        </>
    );
}

function outcomeLabel({ grade, hints }: GapResult): string {
    if (grade.kind === 'correct') return hints === 0 ? 'gewusst' : 'mit Tipp';
    if (grade.kind === 'alsoUsual') return 'anderes übliches Verb';
    if (grade.kind === 'skipped') return 'übersprungen';
    return 'noch üben';
}

function Summary({ results, onNextRound }: { results: GapResult[]; onNextRound: () => void }) {
    const heading = useRef<HTMLHeadingElement>(null);
    useEffect(() => heading.current?.focus(), []);
    return (
        <section className="pad mt-6" aria-labelledby="practice-summary">
            <h2 id="practice-summary" ref={heading} tabIndex={-1} className="font-serif text-[34px] leading-tight outline-none">
                {knownCount(results)} von {results.length} gewusst
            </h2>
            <ul className="mt-3 mb-5 list-none p-0">
                {results.map((result) => (
                    <li key={result.gap.verb} className="flex flex-wrap items-baseline justify-between gap-x-4 border-t border-rule py-2">
                        <span lang="de" className="font-serif text-[24px] leading-tight">{result.gap.phrase}</span>
                        <span className="inline-flex items-center gap-2 text-[15px] text-muted-foreground">
                            {outcomeLabel(result)}
                            <Mark outcome={result.grade.kind} small />
                        </span>
                    </li>
                ))}
            </ul>
            <Button className={ACTION} onClick={onNextRound}>Noch eine Runde</Button>
        </section>
    );
}

interface PracticeRoundProps {
    gaps: VerbGap[];
    noun: string;
    verbs: GapVerb[];
    focusOnStart: boolean; // not on the first load: it would open the phone's keyboard unasked
    onNextRound: () => void;
}

export function PracticeRound({ gaps, noun, verbs, focusOnStart, onNextRound }: PracticeRoundProps) {
    const [results, setResults] = useState<GapResult[]>([]);
    const [solved, setSolved] = useState(false); // the last result is still on screen
    const [typed, setTyped] = useState('');
    const [hints, setHints] = useState(0);
    const input = useRef<HTMLInputElement>(null);
    const next = useRef<HTMLButtonElement>(null);
    const position = solved ? results.length - 1 : results.length;

    // The keyboard follows the round: to "Weiter" once solved, back to the field after it.
    useEffect(() => {
        if (solved) next.current?.focus();
        else if (position > 0 || focusOnStart) input.current?.focus();
    }, [solved, position, focusOnStart]);

    if (position >= gaps.length) return <Summary results={results} onNextRound={onNextRound} />;
    const gap = gaps[position];

    function finish(grade: Exclude<GapResult['grade'], { kind: 'skipped' }>) {
        setResults([...results, { gap, grade, hints, typed: grade.kind === 'shown' ? '' : typed.trim() }]);
        setSolved(true);
    }

    // Straight to the next sentence; the summary still lists this one's phrase.
    function skip() {
        setResults([...results, { gap, grade: { kind: 'skipped' }, hints, typed: '' }]);
        goOn();
    }

    function submit(event: FormEvent) {
        event.preventDefault();
        const grade = gradeAnswer(typed, gap, verbs);
        if (grade) finish(grade);
        else input.current?.focus();
    }

    // The button goes away with its one use, so the focus moves on to the field.
    function showInfinitive() {
        setHints(1);
        input.current?.focus();
    }

    function goOn() {
        setSolved(false);
        setTyped('');
        setHints(0);
    }

    // A held Enter must not run from the answer over the solution to the next sentence.
    function ignoreRepeat(event: KeyboardEvent) {
        if (event.repeat) event.preventDefault();
    }

    return (
        <section className="pad mt-5" aria-label="Übung">
            <p className="mb-3 text-[15px] text-muted-foreground">Satz {position + 1} von {gaps.length}</p>
            <GapSentence gap={gap} solved={solved} />
            {/* Decision #138: always the infinitive's start; "Tipp" completes it. Live, so its change is heard. */}
            {!solved && (
                <p id="practice-infinitive" aria-live="polite" className="text-[17px] leading-snug">
                    <span className="text-muted-foreground">Grundform: </span>
                    <span lang="de" className="font-semibold">{hints > 0 ? gap.verb : `${infinitiveStart(gap.verb)}…`}</span>
                </p>
            )}
            {!solved && (
                <form onSubmit={submit} onKeyDown={ignoreRepeat} className="mt-4 flex flex-wrap items-center gap-3">
                    <Input
                        ref={input}
                        value={typed}
                        onChange={(event) => setTyped(event.target.value)}
                        aria-label="Das fehlende Verb"
                        aria-describedby="practice-infinitive"
                        placeholder="Verb eingeben"
                        lang="de"
                        autoComplete="off"
                        autoCapitalize="none"
                        autoCorrect="off"
                        spellCheck={false}
                        enterKeyHint="done"
                        className="h-11 w-full max-w-[18rem] text-base md:text-base"
                    />
                    <Button type="submit" className={ACTION}>Prüfen</Button>
                </form>
            )}
            {/* Always mounted, so a screen reader hears each result. */}
            <div role="status" aria-live="polite" className="mt-4">
                {solved && <Feedback result={results[position]} noun={noun} />}
            </div>
            {solved ? (
                <Button ref={next} className={`${ACTION} mt-4`} onClick={goOn} onKeyDown={ignoreRepeat}>
                    {results.length < gaps.length ? 'Weiter' : 'Ergebnis'}
                </Button>
            ) : (
                <div className="mt-2 flex flex-wrap gap-x-6">
                    {hints === 0 && (
                        <button type="button" className={QUIET} onClick={showInfinitive}>Tipp</button>
                    )}
                    <button type="button" className={QUIET} onClick={() => finish({ kind: 'shown' })}>Lösung zeigen</button>
                    <button type="button" className={QUIET} onClick={skip}>Überspringen</button>
                </div>
            )}
        </section>
    );
}
