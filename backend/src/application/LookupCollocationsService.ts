import type { AdjectiveForms, AdverbVerbPairs, CollocationResponse, GovernedPreposition, NounCompound, NounDeclension, NounForms, ParticleVerbFamily, VerbForms, VerbNounPairs } from "@collocations/types";
import { governedPrepositions } from "../domain/governedPrepositions.ts";
import { toAdverbVerbPairs, withoutAdverbDuplicates } from "../domain/adverbVerbs.ts";
import { mergeSections, toVerbNounPairs, type LabVerbPair } from "../domain/collocations.ts";
import { lookupCandidates, pageSide, type PageSide } from "../domain/verbNounPhrases.ts";
import type { CollocationStore } from "./ports/out/CollocationStore.ts";
import type { LookupCollocations } from "./ports/in/LookupCollocations.ts";

// Decision #104: a Zeit page gets 24 of its 59 compounds; under three is no section.
export const COMPOUND_LIMIT = 24;
export const MIN_COMPOUNDS_SHOWN = 3;
// Decision #126: two gate sheets of the reviewed list were 5.5 % wrong; a
// verb's best three with LL >= 30 were 3.0 % wrong of the same 400 lines.
export const ADVERB_LIMIT = 3;
export const MIN_ADVERB_SCORE = 30;
// Decision #130: like the compounds (#104), 12 show and the rest fold.
export const PARTICLE_VERB_LIMIT = 24;

/** Decisions #137, #139: whether a page can offer a practice, judged from the pairs it just read. */
export interface PracticeAvailability {
  isAvailable(word: string, pagePairs: LabVerbPair[]): Promise<boolean>;
}
const NO_PRACTICE: PracticeAvailability = { isAvailable: async () => false };

export class LookupCollocationsService implements LookupCollocations {
  #store: CollocationStore;
  #practice: PracticeAvailability;
  #prepositionPractice: PracticeAvailability;
  constructor(
    store: CollocationStore,
    practice: PracticeAvailability = NO_PRACTICE,
    prepositionPractice: PracticeAvailability = NO_PRACTICE,
  ) {
    this.#store = store;
    this.#practice = practice;
    this.#prepositionPractice = prepositionPractice;
  }

  async lookup(word: string): Promise<CollocationResponse | null> {
    const headword = await this.#store.resolveHeadword(word);
    if (headword === null) return null;

    // A word can be missing a lemma mapping if extract_lemmas.py's
    // corpus scan never produced a row for it - degrade to an empty
    // result rather than erroring. The lab pairs below still get looked
    // up by the word itself.
    const { lemma, pos } = headword;
    const side = pageSide(pos);
    const verbNounPairs = side
      ? await this.#findLabVerbPairs(side, word, lemma?.text ?? null)
      : null;

    const [nounForms, declension, adjectiveForms, compounds, wordPrepositions, adverbVerbs, particleVerbs] = await Promise.all([
      this.#findNounForms(side, verbNounPairs),
      this.#findNounDeclension(side, verbNounPairs),
      this.#findAdjectiveForms(side, lemma),
      this.#findCompounds(side, verbNounPairs),
      this.#findWordPrepositions(side, verbNounPairs, lemma),
      this.#findAdverbVerbs(side, verbNounPairs),
      this.#findParticleVerbs(side, verbNounPairs),
    ]);

    if (!lemma) {
      return { word, collocations: [], verbNounPairs, rektion: wordPrepositions, nounForms, declension, adjectiveForms, compounds, adverbVerbs, particleVerbs };
    }

    const [adjacencyEntries, attributeEntries, verbRektion] = await Promise.all([
      this.#store.findAdjacencyCollocations(lemma.id),
      this.#store.findAdjectiveAttributes(lemma.id),
      this.#findRektion(side, lemma),
    ]);

    const rektion = side === "verb" ? verbRektion : wordPrepositions;
    const collocations = withoutAdverbDuplicates(
      mergeSections(adjacencyEntries, attributeEntries, side),
      adverbVerbs?.pairs ?? [],
    );
    return { word, collocations, verbNounPairs, rektion, nounForms, declension, adjectiveForms, compounds, adverbVerbs, particleVerbs };
  }

  // Decision #130: only a verb page has a particle-verb family, asked by the lab
  // lemma that matched, without "sich " (the table is keyed so).
  async #findParticleVerbs(side: PageSide | null, pairs: VerbNounPairs | null): Promise<ParticleVerbFamily | null> {
    if (side !== "verb" || pairs === null) return null;
    return this.#store.findParticleVerbs(pairs.lemma.replace(/^sich /, ""), PARTICLE_VERB_LIMIT);
  }

  // Decision #126: only a verb page has adverbs, asked by the lab lemma that
  // matched (as its forms, #94); the store adds the reflexive.
  async #findAdverbVerbs(side: PageSide | null, pairs: VerbNounPairs | null): Promise<AdverbVerbPairs | null> {
    if (side !== "verb" || pairs === null) return null;
    const lemma = pairs.lemma.replace(/^sich /, "");
    const rows = await this.#store.findAdverbVerbs(lemma, ADVERB_LIMIT, MIN_ADVERB_SCORE);
    return rows.length > 0 ? { lemma, pairs: toAdverbVerbPairs(rows) } : null;
  }

  // Decision #104: only a noun page has compounds, keyed like the noun forms;
  // fewer than MIN_COMPOUNDS_SHOWN reads as a mistake, so no section.
  async #findCompounds(side: PageSide | null, pairs: VerbNounPairs | null): Promise<NounCompound[] | null> {
    if (side !== "noun" || pairs === null) return null;
    const compounds = await this.#store.findCompounds(pairs.lemma, COMPOUND_LIMIT);
    return compounds.length >= MIN_COMPOUNDS_SHOWN ? compounds : null;
  }

  // Decision #101: only a noun page has noun forms, keyed by the lab lemma
  // that matched (the same one the article comes from).
  async #findNounForms(side: PageSide | null, pairs: VerbNounPairs | null): Promise<NounForms | null> {
    if (side !== "noun" || pairs === null) return null;
    return this.#store.findNounForms(pairs.lemma);
  }

  // Noun declension (Decision #121, spec docs/superpowers/specs/2026-12-03-noun-declension-design.md):
  // only a noun page has a declension, keyed like the noun forms.
  async #findNounDeclension(side: PageSide | null, pairs: VerbNounPairs | null): Promise<NounDeclension | null> {
    if (side !== "noun" || pairs === null) return null;
    return this.#store.findNounDeclension(pairs.lemma);
  }

  // Decision #101: any page that is neither a noun nor a verb page asks by
  // its dominant lemma; the table row is the signal that it is an adjective
  // that compares (spaCy files gut, teuer, gern under ADV, #79).
  async #findAdjectiveForms(
    side: PageSide | null,
    lemma: { id: number; text: string } | null,
  ): Promise<AdjectiveForms | null> {
    if (side !== null || lemma === null) return null;
    return this.#store.findAdjectiveForms(lemma.text);
  }

  // Decision #106: a noun page asks by the lemma its forms come from (#101);
  // a page with no side asks as an adjective, and a row is the signal that it
  // is one (spaCy files stolz, wichtig under ADV, #79).
  async #findWordPrepositions(
    side: PageSide | null,
    pairs: VerbNounPairs | null,
    lemma: { id: number; text: string } | null,
  ): Promise<GovernedPreposition[]> {
    if (side === "noun" && pairs !== null) return this.#store.findWordPrepositions("noun", pairs.lemma);
    if (side === null && lemma !== null) return this.#store.findWordPrepositions("adjective", lemma.text);
    return [];
  }

  // Decision #99: a verb's Rektion; the headword's lemma is the key of
  // verb_prepositions, so no "sich " handling. Nouns and adjectives: #106.
  async #findRektion(
    side: PageSide | null,
    lemma: { id: number; text: string },
  ): Promise<GovernedPreposition[]> {
    if (side !== "verb") return [];
    return governedPrepositions(lemma.text, await this.#store.findGovernedPrepositions(lemma.id));
  }

  // Decision #60: the searched word first, then its dominant lemma's
  // text; the first that has any lab pairs on this side wins.
  async #findLabVerbPairs(
    side: PageSide,
    word: string,
    lemmaText: string | null,
  ): Promise<VerbNounPairs> {
    const candidates = lookupCandidates(word, lemmaText);
    for (const candidate of candidates) {
      const pairs = await this.#store.findLabVerbPairs(side, candidate);
      if (pairs.length > 0) {
        // On a noun page every pair's noun is the headword (#69).
        const article = side === "noun" ? pairs[0].nounArticle : null;
        const [forms, practice, prepositionPractice] = await Promise.all([
          this.#findForms(side, candidate),
          side === "noun" && this.#practice.isAvailable(candidate, pairs),
          this.#prepositionPractice.isAvailable(candidate, pairs),
        ]);
        return { side, lemma: candidate, article, pairs: toVerbNounPairs(pairs, side), forms, practice, prepositionPractice };
      }
    }
    const lemma = candidates[candidates.length - 1];
    return { side, lemma, article: null, pairs: [], forms: await this.#findForms(side, lemma), practice: false, prepositionPractice: false };
  }

  // Decision #94: only a verb page has forms; keyed without "sich ".
  async #findForms(side: PageSide, lemma: string): Promise<VerbForms | null> {
    if (side !== "verb") return null;
    return this.#store.findVerbForms(lemma.replace(/^sich /, ""));
  }
}
