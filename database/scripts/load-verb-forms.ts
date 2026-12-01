import { runSourceScript } from '../src/load/runSource.ts';
import { verbForms } from '../src/load/sourceTables.ts';

// Replaces verb_forms with verb_forms.tsv (tools/verb-forms, decision #94).
runSourceScript(verbForms);
