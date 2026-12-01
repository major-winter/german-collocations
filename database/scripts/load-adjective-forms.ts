import { runSourceScript } from '../src/load/runSource.ts';
import { adjectiveForms } from '../src/load/sourceTables.ts';

// Replaces adjective_forms with adjective_forms.tsv (tools/noun-forms, decision #101).
runSourceScript(adjectiveForms);
