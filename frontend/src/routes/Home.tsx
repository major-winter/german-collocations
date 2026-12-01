import { useEffect } from 'react';
import { Link } from 'react-router';
import { HOME_SAMPLE } from '@/lib/homeSample.ts';
import { pairGroups } from '@/lib/wordPage.ts';
import { PartnerGroup } from '@/components/PartnerGroup.tsx';

// Words with plenty of verb-noun pairs, checked against the live data.
const EXAMPLE_WORDS = ['Rolle', 'Entscheidung', 'Kritik', 'Frage', 'Verantwortung', 'Ziel', 'treffen', 'stellen'];

// Decision #103 (Plakat): the home page speaks the word page's grammar: one
// headword-like moment under a 2 px rule, then the real sample as a mini
// poster. No drawing (supersedes #85) and no class dots.
export function Home() {
    useEffect(() => {
        document.title = 'Wortnetz';
    }, []);

    return (
        <div className="pb-6">
            <div className="hero">
                <h1
                    className="font-serif font-normal text-balance"
                    style={{ fontSize: 'clamp(44px, 13vw, 120px)', lineHeight: 0.95, letterSpacing: '-0.02em', margin: '8px 0 14px' }}
                >
                    Welche Wörter passen zusammen?
                </h1>
            </div>
            <p className="pad mx-auto mt-4 mb-2 max-w-[1100px] text-[17px] leading-snug text-muted-foreground">
                <span className="block max-w-[34ch]">
                    Suchen Sie ein Wort, und Sie sehen seine Partner mit Beispielsätzen aus echten Texten.
                    So sieht das aus:
                </span>
            </p>
            {/* A static sample of the real result, so the page shows what a lookup gives. */}
            {pairGroups(HOME_SAMPLE).map((group) => (
                <PartnerGroup key={group.id} word={HOME_SAMPLE.lemma} group={group} startsOpen={group.first} />
            ))}
            <section className="sect" aria-label="Zum Beispiel">
                <p aria-hidden="true" className="sect-label text-muted-foreground">Zum Beispiel</p>
                <ul className="cloud-links m-0 flex list-none flex-wrap p-0 font-serif">
                    {EXAMPLE_WORDS.map((word) => (
                        <li key={word}>
                            <Link to={`/wort/${encodeURIComponent(word)}`}>{word}</Link>
                        </li>
                    ))}
                </ul>
            </section>
            {/* Decisions #70, #74: the search box also checks a whole phrase. */}
            <p className="pad mx-auto mt-4 max-w-[1100px] text-[15px] leading-snug text-muted-foreground">
                Sie können auch eine ganze Verbindung prüfen, z.&nbsp;B.{' '}
                <Link
                    to={`/wort/Entscheidung?pruefen=${encodeURIComponent('eine Entscheidung machen')}`}
                    className="inline-block py-2 text-foreground underline decoration-signal decoration-2 underline-offset-4"
                >
                    eine Entscheidung machen
                </Link>{' '}
                oder{' '}
                <Link
                    to={`/wort/Regen?pruefen=${encodeURIComponent('schwerer Regen')}`}
                    className="inline-block py-2 text-foreground underline decoration-signal decoration-2 underline-offset-4"
                >
                    schwerer Regen
                </Link>
                .
            </p>
        </div>
    );
}
