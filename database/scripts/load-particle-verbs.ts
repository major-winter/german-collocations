import { runSourceScript } from '../src/load/runSource.ts';
import { particleVerbs } from '../src/load/sourceTables.ts';

// Replaces particle_verbs, derived from verb_forms and lab_verb_pairs (decision #130).
// Rerun after load-verb-forms or load-lab-verb-pairs.
runSourceScript(particleVerbs);
