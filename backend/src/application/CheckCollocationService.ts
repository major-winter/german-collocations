import type { CollocationCheck } from "@collocations/types";
import {
  baseOf,
  judge,
  normalisePhrase,
  pickVerbLemma,
  splitPhrase,
  type VerbCandidate,
} from "../domain/collocationCheck.ts";
import {
  adjectiveCheckPhrase,
  bestWrittenForm,
  citationCandidates,
  citationForm,
  isPositiveForm,
  judgeAdjective,
  positiveEnding,
  type AdjectiveCount,
} from "../domain/adjectiveCheck.ts";
import { correctForm, isTwoWay, type RequiredCase } from "../domain/formCorrection.ts";
import { judgePreposition, splitPrepositionalPhrase, type PrepositionalSplit } from "../domain/prepositionCheck.ts";
import { lookupCandidates, pageSide } from "../domain/verbNounPhrases.ts";
import type { CheckCollocation } from "./ports/in/CheckCollocation.ts";
import type { AdjectiveLemma, CollocationCheckStore } from "./ports/out/CollocationCheckStore.ts";

const NOT_PARSED: CollocationCheck = { parsed: false };

function isCapitalised(word: string): boolean {
  return word[0] !== word[0].toLowerCase();
}

function capitalise(word: string): string {
  return word[0].toUpperCase() + word.slice(1);
}

type Split = NonNullable<ReturnType<typeof splitPhrase>>;

// Decision #70: "Passt das zusammen?" for a typed verb–noun phrase; #74
// adds adjective + noun, #76 a verb with a prepositional noun.
export class CheckCollocationService implements CheckCollocation {
  #store: CollocationCheckStore;
  constructor(store: CollocationCheckStore) {
    this.#store = store;
  }

  async check(q: string): Promise<CollocationCheck> {
    const split = splitPhrase(q);
    if (split === null) {
      // #76: only phrases the verb and adjective checks cannot parse, so
      // none of their verdicts changes.
      const prepositional = splitPrepositionalPhrase(q);
      return (prepositional && (await this.#oblCheck(q, prepositional))) ?? NOT_PARSED;
    }

    // The verb branch first, exactly as in #70; the adjective branch only
    // gets the phrases it does not parse, so no verb check changes.
    const adjectiveAllowed = split.particle === null && !split.sich;
    const verbCheck = await this.#verbCheck(q, split);
    if (verbCheck !== null) {
      // Review finding: "bekannte Frage" read "bekannte" as "bekennen". The
      // partner is the adjective when the verb reading is not usual and the
      // form is mostly tagged ADJ, in either word order (#75: the card's
      // field sends "Frage bekannte", the search box "bekannte Frage", and
      // both must agree). Not when the adjective reading is merely usual:
      // tagger errors give verbs tiny attributive totals, so high logDice
      // ("macht" -> "machen"). A usual verb check never changes.
      if (adjectiveAllowed && verbCheck.verdict !== "usual") {
        const adjectiveCheck = await this.#adjectiveCheck(q, split.words);
        if (adjectiveCheck?.mostlyAdjective) {
          return adjectiveCheck.check;
        }
      }
      return verbCheck;
    }
    if (!adjectiveAllowed) return NOT_PARSED;
    return (await this.#adjectiveCheck(q, split.words))?.check ?? NOT_PARSED;
  }

  async #verbCheck(q: string, split: Split): Promise<Extract<CollocationCheck, { relation: "obj" | "dat" }> | null> {
    const roles = await this.#roles(split.words);
    if (roles === null) return null;
    const { nounToken, verbToken, verbCandidates } = roles;

    // Phones type "entscheidung": the page is under the capitalised form.
    const nounForm = capitalise(nounToken);
    const headword = await this.#store.resolveHeadword(nounForm);
    if (headword === null || pageSide(headword.pos) !== "noun") return null;

    const verb = await this.#verbLemma(verbToken, split.particle, verbCandidates, split.words[0] === verbToken);
    // #78: a trailing particle the typed verb has no particle verb for is
    // more likely a predicative adjective ("Die Frage ist offen") or a word
    // we cannot read than a wrong verb: not parsed, never "Nicht typisch".
    if (verb === null && split.particle !== null) return null;
    const lemmaText = headword.lemma?.text ?? null;
    const typed = { parsed: true, phrase: normalisePhrase(q), verbTyped: verbToken, verb } as const;
    const reflexiveDropped = split.reflexiveDropped === true;

    const objects = await this.#pairsOf(nounForm, lemmaText, (n) => this.#store.findObjectPairs(n));
    const objectJudgement = judge(
      verb, split.sich, objects.pairs, reflexiveDropped, "obj", await this.#verbShare("obj", verb, split.sich),
    );

    // Decision #107: only a phrase that is not usual as an object is tried as
    // a dative, and only a usual dative changes the answer. Its better-ranked
    // pairs are not suggested: dat and obj scores are not comparable.
    if (objectJudgement.verdict !== "usual") {
      const datives = await this.#pairsOf(nounForm, lemmaText, (n) => this.#store.findDativePairs(n));
      const { verdict, matched, matchedCase } = judge(
        verb, split.sich, datives.pairs, reflexiveDropped, "dat", await this.#verbShare("dat", verb, split.sich),
      );
      if (verdict === "usual") {
        const formCorrection = await this.#formCorrection(q, nounToken, datives.noun, matchedCase);
        return { ...typed, noun: datives.noun, relation: "dat", verdict, matched, formCorrection, suggestions: [] };
      }
    }
    const { verdict, matched, matchedCase, suggestions } = objectJudgement;
    const formCorrection = await this.#formCorrection(q, nounToken, objects.noun, matchedCase);
    return { ...typed, noun: objects.noun, relation: "obj", verdict, matched, formCorrection, suggestions };
  }

  // Decision #76: the same roles and verb lemma as #verbCheck, judged
  // against the noun's obl pairs.
  async #oblCheck(q: string, split: PrepositionalSplit): Promise<Extract<CollocationCheck, { relation: "obl" }> | null> {
    const roles = await this.#roles(split.words);
    if (roles === null) return null;
    const { nounToken, verbToken, verbCandidates } = roles;

    const nounForm = capitalise(nounToken);
    const headword = await this.#store.resolveHeadword(nounForm);
    if (headword === null || pageSide(headword.pos) !== "noun") return null;

    const verb = await this.#verbLemma(verbToken, split.particle, verbCandidates, split.words[0] === verbToken);
    if (verb === null && split.particle !== null) return null; // #78, as in #verbCheck
    const { noun, pairs } = await this.#pairsOf(nounForm, headword.lemma?.text ?? null, (n) => this.#store.findOblPairs(n));
    const { verdict, matched, matchedCase, suggestions, otherPreposition } = judgePreposition(
      verb, split.sich, split.preposition, pairs, await this.#verbShare("obl", verb, split.sich),
    );

    return {
      parsed: true,
      phrase: normalisePhrase(q),
      noun,
      verbTyped: verbToken,
      verb,
      prepositionTyped: split.prepositionTyped,
      preposition: split.preposition,
      relation: "obl",
      verdict,
      otherPreposition,
      matched,
      formCorrection: await this.#formCorrection(q, nounToken, noun, matchedCase, verb, split.preposition),
      suggestions,
    };
  }

  // Decision #74. With exactly one capitalised word, that word is the noun;
  // otherwise both orders are tried, the typed one first (German puts the
  // attributive adjective before its noun): "Starker Regen", "hohe kosten".
  async #adjectiveCheck(
    q: string,
    [a, b]: [string, string],
  ): Promise<{ check: Extract<CollocationCheck, { relation: "amod" }>; mostlyAdjective: boolean } | null> {
    const orders: [string, string][] =
      isCapitalised(a) !== isCapitalised(b) ? [isCapitalised(a) ? [b, a] : [a, b]] : [[a, b], [b, a]];
    for (const [adjectiveToken, nounToken] of orders) {
      const roles = await this.#adjectiveRoles(adjectiveToken, nounToken);
      if (roles === null) continue;
      const { adjective, noun } = roles;

      const counts = await this.#store.findAdjectiveCounts(noun.id, adjective.id);
      const judgement = judgeAdjective(adjective.id, counts);
      const shown = [...(judgement.matched ? [judgement.matched] : []), ...judgement.suggestions];
      const ids = shown.map((p) => p.adjectiveId);
      const [forms, grammar] =
        shown.length === 0
          ? [[], null]
          : await Promise.all([this.#store.findWrittenForms(noun.id, ids), this.#store.findNounGrammar(noun.text)]);
      const ownForms = (pair: AdjectiveCount) => forms.filter((f) => f.adjectiveId === pair.adjectiveId);
      // With the noun's gender, every pair is shown in the nominative singular
      // ("wichtige Frage"), if the corpus writes that adjective form: a pair
      // keeps at most 3 examples, often all oblique ("wichtigen Fragen").
      const attested = new Map<number, Set<string>>();
      if (grammar !== null) {
        const candidates = shown.flatMap((p) => citationCandidates(ownForms(p), p.adjective, grammar.gender));
        for (const f of await this.#store.findAttestedForms([...new Set(candidates)], ids)) {
          attested.set(f.adjectiveId, (attested.get(f.adjectiveId) ?? new Set()).add(f.word));
        }
      }
      // Without it, the typed ending carries the noun's gender and case:
      // "schwerer Regen" suggests "strömender Regen" when the examples write it.
      const typedEnding = positiveEnding(adjectiveToken, adjective.lemma);
      const phraseOf = (pair: AdjectiveCount, positiveOnly = false) => {
        const own = ownForms(pair);
        const ownAttested = attested.get(pair.adjectiveId) ?? new Set<string>();
        const written =
          (grammar !== null ? citationForm(own, noun.text, pair.adjective, grammar.gender, ownAttested) : null) ??
          bestWrittenForm(own, noun.text, pair.adjective, typedEnding);
        if (written === null) return null;
        if (positiveOnly && !isPositiveForm(written.adjectiveWord, pair.adjective)) return null;
        return adjectiveCheckPhrase(written);
      };

      const check: Extract<CollocationCheck, { relation: "amod" }> = {
        parsed: true,
        phrase: normalisePhrase(q),
        noun: noun.text,
        adjectiveTyped: adjectiveToken,
        adjective: adjective.lemma,
        relation: "amod",
        verdict: judgement.verdict,
        // Without a positive example ("hoher Preis" is only written "höhere
        // Preise") the card shows the phrase as typed.
        matched: judgement.matched ? phraseOf(judgement.matched, true) : null,
        // Never a bare lemma pair ("stark Regen"): no example, no suggestion.
        suggestions: judgement.suggestions.map((p) => phraseOf(p)).filter((p) => p !== null),
      };
      return { check, mostlyAdjective: adjective.mostlyAdjective };
    }
    return null;
  }

  async #adjectiveRoles(
    adjectiveToken: string,
    nounToken: string,
  ): Promise<{ adjective: AdjectiveLemma; noun: { id: number; text: string } } | null> {
    const [adjective, headword] = await Promise.all([
      this.#store.findAdjectiveLemma(adjectiveToken.toLowerCase()),
      this.#store.resolveHeadword(capitalise(nounToken)),
    ]);
    if (adjective === null || headword?.lemma == null || pageSide(headword.pos) !== "noun") return null;
    return { adjective, noun: headword.lemma };
  }

  // Exactly one capitalised word is the noun. Otherwise (all lowercase,
  // or a sentence-initial capital) the noun is the word that is no verb form.
  async #roles(
    words: [string, string],
  ): Promise<{ nounToken: string; verbToken: string; verbCandidates: VerbCandidate[] } | null> {
    const [a, b] = words;
    if (isCapitalised(a) !== isCapitalised(b)) {
      const [nounToken, verbToken] = isCapitalised(a) ? [a, b] : [b, a];
      const verbCandidates = await this.#store.findVerbCandidates(verbToken.toLowerCase());
      // "erste Hilfe", "gute Nacht": no verb at all, so a plain search, not
      // a "Nicht typisch" verdict (final review I1).
      if (verbCandidates.length === 0) return null;
      return { nounToken, verbToken, verbCandidates };
    }
    const [forA, forB] = await Promise.all([
      this.#store.findVerbCandidates(a.toLowerCase()),
      this.#store.findVerbCandidates(b.toLowerCase()),
    ]);
    if ((forA.length > 0) === (forB.length > 0)) return null;
    return forA.length > 0
      ? { nounToken: b, verbToken: a, verbCandidates: forA }
      : { nounToken: a, verbToken: b, verbCandidates: forB };
  }

  // #70's pickVerbLemma, without looking at the noun. #78: the examples are
  // news-heavy, so a first-person form may never be written with its
  // particle verb ("nehme … auf"). Then particle + the form's own lemma
  // ("auf" + "nehmen") is the particle verb, when the lab has that verb.
  // Review finding: a split particle follows a verb that comes before its
  // noun ("legt eine Pause ein", "nehme … teil"). After a verb-final phrase
  // the trailing word is a dangling preposition ("Entscheidung treffen
  // über" is not "übertreffen", "Angst haben vor" not "vorhaben").
  async #verbLemma(
    verbToken: string,
    particle: string | null,
    candidates: VerbCandidate[],
    verbFirst: boolean,
  ): Promise<string | null> {
    if (particle !== null && !verbFirst) return null;
    const verb = pickVerbLemma(verbToken, particle, candidates);
    if (verb !== null || particle === null) return verb;
    const base = pickVerbLemma(verbToken, null, candidates);
    if (base === null) return null;
    const composed = particle + base;
    const known = await this.#store.findVerbCandidates(composed);
    return known.some((c) => baseOf(c.verb) === composed) ? composed : null;
  }

  // #124: the typed noun phrase in the case of the matched pair; only for a
  // usual pair (matchedCase is null otherwise) and a noun whose gender and
  // declension are known.
  // After a two-way preposition, the pair's case is the only right one only
  // when the verb governs the preposition in it ("warten auf").
  async #formCorrection(
    q: string,
    nounToken: string,
    noun: string,
    matchedCase: RequiredCase | null,
    verb: string | null = null,
    preposition: string | null = null,
  ) {
    if (matchedCase === null) return null;
    const grammar = await this.#store.findNounGrammar(noun);
    if (grammar === null) return null;
    const governed =
      verb !== null && preposition !== null && isTwoWay(preposition)
        ? (await this.#store.findGovernedCase(baseOf(verb), preposition)) === matchedCase
        : false;
    const tokens = normalisePhrase(q).split(" ");
    return correctForm(tokens, tokens.indexOf(nounToken), matchedCase, grammar, governed);
  }

  // #123: the typed verb's chance share, read as the judges read the verb:
  // a typed "sich" only as "sich X", otherwise "X", then "sich X".
  async #verbShare(relation: "obj" | "dat" | "obl", verb: string | null, sich: boolean): Promise<number | null> {
    if (verb === null) return null;
    for (const variant of sich ? [`sich ${verb}`] : [verb, `sich ${verb}`]) {
      const share = await this.#store.findVerbShare(relation, variant);
      if (share !== null) return share;
    }
    return null;
  }

  // Same order as the noun page (#60): the typed form, then its lemma.
  async #pairsOf<P>(
    form: string,
    lemmaText: string | null,
    find: (noun: string) => Promise<P[]>,
  ): Promise<{ noun: string; pairs: P[] }> {
    for (const candidate of lookupCandidates(form, lemmaText)) {
      const pairs = await find(candidate);
      if (pairs.length > 0) return { noun: candidate, pairs };
    }
    return { noun: form, pairs: [] };
  }
}
