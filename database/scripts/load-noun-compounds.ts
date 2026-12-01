import { runSourceScript } from '../src/load/runSource.ts';
import { nounCompounds } from '../src/load/sourceTables.ts';

// Replaces noun_compounds with noun_compounds.tsv (export-noun-compounds, decision #104).
runSourceScript(nounCompounds);
