// Decision #95 (docs/decisions.md): a collocation-lab obl pair whose corpus
// examples are all passive ("wurde von einer Kugel getroffen") is a passive
// agent, not an active "von einer Kugel treffen". Decided at lookup time from
// the pair's own examples; nothing is stored.

/** One stored example of a lab pair, as the store returns it. */
export interface PairExample {
  sentence: string;
  verbSurface: string;
  nounSurface: string;
}

const AGENT_PREPOSITIONS = new Set(["von", "durch"]);
const MIN_EXAMPLES = 2;
const REFLEXIVE_PREFIX = "sich ";

// Forms of werden that make the Vorgangspassiv (and its perfect, "worden").
const WERDEN = /\b(wird|werden|wurde|wurden|worden|würde|würden|ward|wirst|werde|werdet|wurdest)\b/i;

// A participle II ends in -t (gemacht, zerstört, abgebucht) or -en; an -en
// form counts only with a participle's prefix (ge-, be-, ver-, ...) or a
// "ge" inside (festgenommen), so a finite preterite plural (trafen, nahmen)
// does not. The verb_forms table (#94) would answer this exactly; this
// heuristic keeps the rule free of a second source.
const PARTICIPLE_T = /t$/;
const PARTICIPLE_EN = /^(ge|be|ver|zer|ent|emp|er|miss|über|unter|durch|um|wider|hinter).+en$|^.{2,}ge.+en$/;

// A participle without "ge" (zerstört, finanziert) is the third person singular's
// twin (hängt, heißt, handelt); it only counts for a verb that has no ge- participle:
// an -ieren verb or one with an inseparable prefix.
const INSEPARABLE_PREFIX = /^(be|ver|zer|ent|emp|er|miss|über|unter|durch|um|wider|hinter)/;

function isParticipleShape(verb: string, surface: string): boolean {
  const lower = surface.toLowerCase();
  if (!PARTICIPLE_T.test(lower) && !PARTICIPLE_EN.test(lower)) return false;
  if (/ge/.test(lower.slice(0, 2)) || /.{2,}ge/.test(lower)) return true;
  const lemma = verb.toLowerCase();
  return lemma.endsWith("ieren") || INSEPARABLE_PREFIX.test(lemma);
}

function isPassiveExample(verb: string, example: PairExample): boolean {
  const surface = example.verbSurface;
  return (
    WERDEN.test(example.sentence) &&
    surface !== "" &&
    surface.toLowerCase() !== verb.toLowerCase() &&
    isParticipleShape(verb, surface)
  );
}

/**
 * Passive agent: prep von/durch, at least two examples, and at least two
 * thirds of them passive - a form of werden and a verb surface that is not
 * the lemma (an infinitive after "wird" is no participle). Not all of them:
 * "von fünf Kugeln tödlich getroffen" is a passive without its werden, and
 * one stray active sentence ("trafen drei Kugeln") must not undo ten passive
 * ones. A reflexive verb is never passive.
 */
export function isPassiveAgent(prep: string, verb: string, examples: PairExample[]): boolean {
  if (!AGENT_PREPOSITIONS.has(prep) || verb.startsWith(REFLEXIVE_PREFIX)) return false;
  if (examples.length < MIN_EXAMPLES) return false;
  const passive = examples.filter((example) => isPassiveExample(verb, example)).length;
  return passive * 3 >= examples.length * 2;
}

/** The passive examples of a pair, for participleOf. */
export function passiveExamples(verb: string, examples: PairExample[]): PairExample[] {
  return examples.filter((example) => isPassiveExample(verb, example));
}

/** The most common verb surface among the examples, lower-cased ("getroffen"); the first wins a tie. */
export function participleOf(examples: PairExample[]): string {
  const counts = new Map<string, number>();
  for (const example of examples) {
    const surface = example.verbSurface.toLowerCase();
    counts.set(surface, (counts.get(surface) ?? 0) + 1);
  }
  let best = "";
  let bestCount = 0;
  for (const [surface, count] of counts) {
    if (count > bestCount) {
      best = surface;
      bestCount = count;
    }
  }
  return best;
}
