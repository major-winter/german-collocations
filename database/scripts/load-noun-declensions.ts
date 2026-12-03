import { runSourceScript } from '../src/load/runSource.ts';
import { nounDeclensions } from '../src/load/sourceTables.ts';

// Replaces noun_declensions with noun_declensions.tsv (tools/noun-forms).
runSourceScript(nounDeclensions);
