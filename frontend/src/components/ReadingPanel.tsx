import { useState, type ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { useGermanVoice } from '@/lib/useGermanVoice.ts';
import { ReadAloudContext } from '@/lib/readAloud.ts';

// Decision #84: what an open chip shows - phrase and example sentences - is
// a reading panel: a noun-blue bar, and upright serif ink for the sentences. Decision #100
// (refines #86): no plate of the page ground; the panel sits on the card's tint, and its
// text runs to the card's padding edge.
// Decision #97: when the device has a German voice, its lines can be read
// aloud (SpokenLine) and the panel offers "Langsam"; without one, neither shows.
export function ReadingPanel({ children }: { children: ReactNode }) {
    const voice = useGermanVoice();
    const [slow, setSlow] = useState(false);

    return (
        <ReadAloudContext.Provider value={{ voice, slow }}>
            <div className="my-3 ml-0.5 -mr-1 space-y-3 border-l-4 border-pos-noun py-3 pl-3.5">
                {children}
                {voice && (
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
                        <button
                            type="button"
                            aria-pressed={slow}
                            onClick={() => setSlow((current) => !current)}
                            className={cn(
                                'inline-flex min-h-11 items-center rounded-full border px-3 text-foreground md:min-h-8',
                                slow && 'border-transparent bg-foreground text-background',
                            )}
                        >
                            Langsam
                        </button>
                        <span>Stimme Ihres Geräts</span>
                    </div>
                )}
            </div>
        </ReadAloudContext.Provider>
    );
}
