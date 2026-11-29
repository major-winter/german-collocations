import type { AdjectiveForms, CollocationResponse, GovernedPreposition, NounCompound, NounForms, VerbForms, VerbNounPairs } from "@collocations/types";
import { governedPrepositions } from "../domain/governedPrepositions.ts";
import { mergeSections, toVerbNounPairs } from "../domain/collocations.ts";
import { lookupCandidates, pageSide, type PageSide } from "../domain/verbNounPhrases.ts";
import type { CollocationStore } from "./ports/out/CollocationStore.ts";
import type { LookupCollocations } from "./ports/in/LookupCollocations.ts";

// Decision #104: a Zeit page gets 24 of its 59 compounds; under three is no section.
export const COMPOUND_LIMIT = 24;
export const MIN_COMPOUNDS_SHOWN = 3;

export class LookupCollocationsService implements LookupCollocations {
  #store: CollocationStore;
  constructor(store: CollocationStore) {
    this.#store = store;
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

    const [nounForms, adjectiveForms, compounds] = await Promise.all([
      this.#findNounForms(side, verbNounPairs),
      this.#findAdjectiveForms(side, lemma),
      this.#findCompounds(side, verbNounPairs),
    ]);

    if (!lemma) {
      return { word, collocations: [], verbNounPairs, rektion: [], nounForms, adjectiveForms, compounds };
    }

    const [adjacencyEntries, attributeEntries, rektion] = await Promise.all([
      this.#store.findAdjacencyCollocations(lemma.id),
      this.#store.findAdjectiveAttributes(lemma.id),
      this.#findRektion(side, lemma),
    ]);

    const collocations = mergeSections(adjacencyEntries, attributeEntries, side);
    return { word, collocations, verbNounPairs, rektion, nounForms, adjectiveForms, compounds };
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

  // Decision #99: only a verb page has Rektion; the headword's lemma is the
  // key of verb_prepositions, so no "sich " handling.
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
        const forms = await this.#findForms(side, candidate);
        return { side, lemma: candidate, article, pairs: toVerbNounPairs(pairs, side), forms };
      }
    }
    const lemma = candidates[candidates.length - 1];
    return { side, lemma, article: null, pairs: [], forms: await this.#findForms(side, lemma) };
  }

  // Decision #94: only a verb page has forms; keyed without "sich ".
  async #findForms(side: PageSide, lemma: string): Promise<VerbForms | null> {
    if (side !== "verb") return null;
    return this.#store.findVerbForms(lemma.replace(/^sich /, ""));
  }
}
