import type { AdjectiveForms, CollocationEntry, GovernedPreposition, NounCompound, NounDeclension, NounForms, ParticleVerbFamily, VerbForms } from "@collocations/types";
import type { LabVerbPair } from "../../../domain/collocations.ts";
import type { AdverbVerbRow } from "../../../domain/adverbVerbs.ts";
import type { GovernedPrepositionData } from "../../../domain/governedPrepositions.ts";
import type { PageSide } from "../../../domain/verbNounPhrases.ts";

// Driven (outbound) port: everything the collocation use case needs from
// storage, phrased in domain terms. Results come back grouped, with their
// examples attached; how storage lays out rows stays behind the seam
// (decision #68). The Postgres adapter implements it; tests implement it
// in memory.

export interface Headword {
  /** The word's dominant lemma; null when the lemma scan never produced one. */
  lemma: { id: number; text: string } | null;
  /** The word's dominant part of speech (e.g. "NOUN"), if tagged. */
  pos: string | null;
}

export interface CollocationStore {
  /** null when the corpus doesn't have the word at all. */
  resolveHeadword(word: string): Promise<Headword | null>;
  /** Adjacent-word partners, best per word class; examples name the searched lemma's surface form first. */
  findAdjacencyCollocations(lemmaId: number): Promise<CollocationEntry[]>;
  /** Attributive adjective–noun partners (decision #54), from whichever side the lemma is on. */
  findAdjectiveAttributes(lemmaId: number): Promise<CollocationEntry[]>;
  /** Collocation-lab pairs for a lemma text on one side (decision #60), best per relation. */
  findLabVerbPairs(side: PageSide, lemma: string): Promise<LabVerbPair[]>;
  /** The verb's labelled forms (#94), null when unknown. `lemma` has no "sich " prefix. */
  findVerbForms(lemma: string): Promise<VerbForms | null>;
  /** The noun's genitive and plural (#101), null when the table has no row. `lemma` is the lab noun. */
  findNounForms(lemma: string): Promise<NounForms | null>;
  /** The noun's case forms, bare (noun declension, Decision #121, spec docs/superpowers/specs/2026-12-03-noun-declension-design.md); null when the table has no row. `lemma` is the lab noun. */
  findNounDeclension(lemma: string): Promise<NounDeclension | null>;
  /** Nouns that end in the noun lemma (#104), most frequent first, at most `limit`; [] when none. */
  findCompounds(lemma: string, limit: number): Promise<NounCompound[]>;
  /** The adjective's comparative and superlative (#101), null when the table has no row. */
  findAdjectiveForms(lemma: string): Promise<AdjectiveForms | null>;
  /** The verb's attached prepositional phrases by preposition and case, with global totals (#99, resumes #52). */
  findGovernedPrepositions(verbLemmaId: number): Promise<GovernedPrepositionData>;
  /** The reviewed prepositions of a noun or adjective lemma (#106), in rank order; [] when none. */
  findWordPrepositions(wordClass: "noun" | "adjective", lemma: string): Promise<GovernedPreposition[]>;
  /** The reviewed adverbs of a verb and of "sich" + verb (#126), best `limit` by LL among those with LL >= `minScore`, sentences in rank order; [] when none. `verb` has no "sich ". */
  findAdverbVerbs(verb: string, limit: number, minScore: number): Promise<AdverbVerbRow[]>;
  /** The particle verbs sharing the verb's base (#130): its own when it is a particle verb, else the verb itself; the verb excluded, most frequent first, at most `limit`; null when none. `verb` has no "sich ". */
  findParticleVerbs(verb: string, limit: number): Promise<ParticleVerbFamily | null>;
}
