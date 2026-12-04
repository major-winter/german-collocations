import { highlightCollocates, HIGHLIGHT } from '@/lib/highlight.tsx';
import { SpokenLine } from './SpokenLine.tsx';
import type { CollocationExample } from '@collocations/types';

// An open chip's sentences, and since the ✓ card shows them too, shared:
// each one spoken, its two words signal italic (#103).
export function ExampleSentences({ examples }: { examples: CollocationExample[] }) {
    return examples.map((example, i) => (
        <SpokenLine key={i} text={example.sentence} className="type-example">
            {highlightCollocates(example.sentence, example.searchWord, example.collocateWord, HIGHLIGHT)}
        </SpokenLine>
    ));
}
