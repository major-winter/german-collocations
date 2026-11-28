import { createContext } from 'react';

// Decision #97: the reading panel provides the device's German voice (or
// null: then no line shows an icon) and the "Langsam" setting.
export interface ReadAloud {
    voice: SpeechSynthesisVoice | null;
    slow: boolean;
}
export const ReadAloudContext = createContext<ReadAloud>({ voice: null, slow: false });
