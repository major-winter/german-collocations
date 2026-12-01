import type {
  CollocationEntry,
  CollocationSection,
  VerbNounPair,
  VerbNounRelation,
} from "@collocations/types";
import { ownFormsFirst } from "./ownForm.ts";
import { isPassiveAgent, participleOf, passiveExamples, type PairExample } from "./voice.ts";
import { inReadingOrder } from "./exampleOrder.ts";
import { isFesteWendung } from "./festeWendung.ts";
import { RELATION_TRAITS } from "./relationTraits.ts";
import { chipOf, phraseNounWord, phraseOf, type PageSide } from "./verbNounPhrases.ts";

// The domain core: plain data in, plain data out. No SQL, no Express.

// A collocation-lab pair (decision #60) as storage knows it: lemma text
// on both sides, examples in rank order. Turned into what the learner
// sees by toVerbNounPairs below.
export interface LabVerbPair {
  relation: VerbNounRelation;
  verb: string;
  prep: string;
  noun: string;
  phraseNoun: string;
  nounArticle: string | null; // der/die/das, or null when the lab doesn't know (#69)
  score: number;
  pairFreq: number;
  phraseCase?: "Akkusativ" | "Dativ" | null; // #108; absent in a fixture written before it
  examples: PairExample[];
}

/**
 * The lab pairs as the learner sees them: a chip, a phrase, and examples with
 * the searched side first. A pair whose examples are all passive (#95) reads
 * as a passive phrase; examples that show a look-alike of the noun go last.
 */
export function toVerbNounPairs(pairs: LabVerbPair[], side: PageSide): VerbNounPair[] {
  // Rows can be ahead of this code (a load before a deploy, a rollback after
  // one): show nothing for them, and keep the page.
  return pairs.filter((pair) => Object.hasOwn(RELATION_TRAITS, pair.relation)).map((pair) => {
    const traits = RELATION_TRAITS[pair.relation];
    const passive = traits.preposition && isPassiveAgent(pair.prep, pair.verb, pair.examples);
    const participle = passive ? participleOf(passiveExamples(pair.verb, pair.examples)) : undefined;
    return {
      relation: pair.relation,
      partner: side === "noun" ? pair.verb : pair.noun,
      chip: chipOf(side, pair.relation, pair.verb, pair.phraseNoun, pair.noun, pair.nounArticle, participle),
      chipArticle: side === "verb" && traits.verbPageNoun === "article" ? pair.nounArticle : null,
      phrase: phraseOf(pair.relation, pair.verb, pair.phraseNoun, pair.noun, participle),
      phraseNoun: phraseNounWord(pair.phraseNoun),
      voice: passive ? "passive" : "active",
      ...(side === "verb" && isFesteWendung(pair) ? { fest: true as const } : {}),
      phraseCase: pair.phraseCase ? { preposition: traits.preposition ? pair.prep : null, case: pair.phraseCase } : null,
      reflexive: pair.verb.startsWith("sich "),
      score: pair.score,
      frequency: pair.pairFreq,
      examples: ownFormsFirst(pair.noun, pair.examples).map((example) => ({
        sentence: example.sentence,
        searchWord: side === "noun" ? example.nounSurface : example.verbSurface,
        collocateWord: side === "noun" ? example.verbSurface : example.nounSurface,
      })),
    };
  });
}

/**
 * Sections adjective_attributes actually produced data for replace the
 * lemma_collocations-sourced section entirely (decision #54). Decision
 * #60: on a noun page the "verb" section, and on a verb page the "noun"
 * section, is the lab pairs' alone - the adjacency one never shows, even
 * when the lab has nothing for this word. Every entry's examples come in reading order (#119).
 */
export function mergeSections(
  adjacencyEntries: CollocationEntry[],
  attributeEntries: CollocationEntry[],
  side: PageSide | null,
): CollocationEntry[] {
  const supersededSections = new Set<CollocationSection>(
    attributeEntries.map((e) => e.section),
  );
  if (side === "noun") supersededSections.add("verb");
  if (side === "verb") supersededSections.add("noun");
  return [
    ...adjacencyEntries.filter((entry) => !supersededSections.has(entry.section)),
    ...attributeEntries,
  ].map((entry) => ({ ...entry, examples: inReadingOrder(entry.examples) }));
}
