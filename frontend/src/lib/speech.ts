// Decision #97: read-aloud uses the browser's own speechSynthesis and only a
// German voice that runs on the device (localService === true). A network
// voice (Chrome desktop's "Google Deutsch") would send the sentence to a
// third party, which #72 forbids. Without such a voice there is no speaker
// icon at all.

export interface VoiceLike {
    name: string;
    lang: string;
    localService: boolean;
}

// "de", "de-DE", "de_AT" (Android writes an underscore); not "da-DK" or "nl-NL".
function isGerman(lang: string): boolean {
    return /^de([-_]|$)/i.test(lang);
}

function isStandardGerman(lang: string): boolean {
    return /^de[-_]DE$/i.test(lang);
}

export function pickGermanLocalVoice<T extends VoiceLike>(voices: readonly T[]): T | null {
    const local = voices.filter((voice) => voice.localService && isGerman(voice.lang));
    return local.find((voice) => isStandardGerman(voice.lang)) ?? local[0] ?? null;
}

export function speechRate(slow: boolean): number {
    return slow ? 0.7 : 1;
}

export function canUseSpeech(): boolean {
    return typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';
}

// Starts reading `text`; returns a function that stops it. `onEnd` fires when
// it finishes, fails or is cancelled (by this stop or by the next utterance).
export function speak(text: string, voice: SpeechSynthesisVoice, slow: boolean, onEnd: () => void): () => void {
    const synth = window.speechSynthesis;
    synth.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.voice = voice;
    utterance.lang = voice.lang;
    utterance.rate = speechRate(slow);
    utterance.onend = onEnd;
    utterance.onerror = onEnd;
    synth.speak(utterance);
    return () => synth.cancel();
}
