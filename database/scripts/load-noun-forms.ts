import { runSourceScript } from '../src/load/runSource.ts';
import { nounForms } from '../src/load/sourceTables.ts';

// Replaces noun_forms with noun_forms.tsv (tools/noun-forms, decision #101).
runSourceScript(nounForms);
