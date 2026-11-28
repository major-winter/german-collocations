import { useEffect, useState } from 'react';
import { canUseSpeech, pickGermanLocalVoice } from './speech.ts';

// The device's German voice, or null (then nothing is offered). Voices load
// late on some browsers, so it is read again on `voiceschanged`.
export function useGermanVoice(): SpeechSynthesisVoice | null {
    const [voice, setVoice] = useState<SpeechSynthesisVoice | null>(null);

    useEffect(() => {
        if (!canUseSpeech()) return;
        const synth = window.speechSynthesis;
        const read = () => setVoice(pickGermanLocalVoice(synth.getVoices()));
        read();
        synth.addEventListener('voiceschanged', read);
        return () => synth.removeEventListener('voiceschanged', read);
    }, []);

    return voice;
}
