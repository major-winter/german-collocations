import { useState, type ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { useGermanVoice } from '@/lib/useGermanVoice.ts';
import { ReadAloudContext } from '@/lib/readAloud.ts';

// Decision #84: what an open chip shows - phrase and example sentences - is
// a reading panel. Decision #103 (Plakat): a 4 px signal bar, ink serif, no
// plate and no tint; highlighted words are signal italic.
// Decision #97: when the device has a German voice, its lines can be read
// aloud (SpokenLine) and the panel offers "Langsam"; without one, neither shows.
export function ReadingPanel({ children }: { children: ReactNode }) {
    const voice = useGermanVoice();
    const [slow, setSlow] = useState(false);

    return (
        <ReadAloudContext.Provider value={{ voice, slow }}>
            <div className="mt-1.5 border-l-4 border-signal py-0.5 pl-4">
                {children}
                {voice && (
                    <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
                        <button
                            type="button"
                            aria-pressed={slow}
                            onClick={() => setSlow((current) => !current)}
                            className={cn(
                                'inline-flex min-h-11 items-center rounded border px-3 text-foreground md:min-h-8',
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
