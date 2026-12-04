import { runSourceScript } from '../src/load/runSource.ts';
import { labVerbPairs } from '../src/load/sourceTables.ts';

// Replaces the lab tables with the files of `colloc export` (decisions #60, #69).
runSourceScript(labVerbPairs);
