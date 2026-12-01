import { runSourceScript } from '../src/load/runSource.ts';
import { wordPrepositions } from '../src/load/sourceTables.ts';

// Replaces word_prepositions with the review file's kept lines (decision #106).
runSourceScript(wordPrepositions);
