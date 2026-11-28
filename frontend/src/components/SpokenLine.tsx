import { useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { Volume2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ReadAloudContext } from '@/lib/readAloud.ts';
import { speak } from '@/lib/speech.ts';

// Decision #97: read-aloud.

// A line of German (the open phrase, an example sentence) with a trailing
// speaker button. `text` is the plain sentence the device reads; `children`
// is the same line with its highlighting. While it plays the line gets a
// soft wash and the button is solid; tapping again stops it.
export function SpokenLine({ text, className, children }: { text: string; className: string; children: ReactNode }) {
    const { voice, slow } = useContext(ReadAloudContext);
    const [playing, setPlaying] = useState(false);
    const stop = useRef<(() => void) | null>(null);

    // Leaving the panel (another chip opens) must not leave a voice talking.
    useEffect(() => () => stop.current?.(), []);

    function toggle() {
        if (!voice) return;
        if (playing) {
            stop.current?.();
            setPlaying(false);
            return;
        }
        setPlaying(true);
        stop.current = speak(text, voice, slow, () => {
            stop.current = null;
            setPlaying(false);
        });
    }

    return (
        <p lang="de" className={cn(className, playing && 'speaking')}>
            {children}
            {voice && (
                <button
                    type="button"
                    onClick={toggle}
                    aria-label="Anhören"
                    aria-pressed={playing}
                    className={cn('speak-button', playing && 'speak-button-on')}
                >
                    <Volume2 size={20} aria-hidden="true" />
                </button>
            )}
        </p>
    );
}
