import { runSourceScript } from '../src/load/runSource.ts';
import { adverbVerbs } from '../src/load/sourceTables.ts';

// Replaces adverb_verbs with the review file's kept lines and their sentences (decision #126).
runSourceScript(adverbVerbs);
