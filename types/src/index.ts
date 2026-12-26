export type CollocationSection = 'noun' | 'verb' | 'adjective' | 'preposition' | 'other';

// searchWord/collocateWord are the literal surface-form tokens (not
// lemmas) that appear in this exact sentence - decision #44 widened
// example sourcing to any surface-form pair mapping to the entry's
// lemma pair, so a sentence's actual words can differ from their own
// lemma text (e.g. "Gedanke"/"Gedankens" for a "Gedanken" entry).
// searchWord is the surface form of the looked-up word; collocateWord
// is the surface form of this entry's partner (CollocationEntry.word,
// which is the partner's lemma, not necessarily this literal spelling).
export interface CollocationExample {
  sentence: string;
  searchWord: string;
  collocateWord: string;
}

export interface CollocationEntry {
  word: string;
  cooccurrence: number;
  significance: number;
  examples: CollocationExample[];
  section: CollocationSection;
}

// Decision #60 (docs/decisions.md): verb-noun pairs from collocation-lab
// (LL-ranked, Stanza-parsed). obj = "Kritik üben", obl = "in der Kritik
// stehen", nsubj = "die Kritik kommt". Decision #107: dat = "der Frage nachgehen".
export type VerbNounRelation = 'obj' | 'dat' | 'obl' | 'nsubj';

// Decision #108: the case a pair's phrase shows ("auf die Frage": auf + Akk.),
// decided offline from its written forms. The preposition is the pair's own
// (null for an object), since a fused "im" does not say it.
export interface PhraseCase {
  preposition: string | null;
  case: 'Akkusativ' | 'Dativ';
}

export interface VerbNounPair {
  relation: VerbNounRelation;
  partner: string;      // the other side's lemma
  chip: string;         // short label on the chip
  chipArticle: string | null; // the article inside `chip`, to show muted; null when none (#69)
  phrase: string;       // shown when the chip is open
  phraseNoun: string;   // the noun as written in `phrase` ("Entscheidungen"), for highlighting
  // Decision #95. 'passive' for an obl pair (von/durch) whose corpus examples are all
  // passive: `phrase` then reads "von einer Kugel getroffen werden". Optional in the type
  // so frontend fixtures written earlier compile; the API always sends both fields.
  voice?: 'active' | 'passive';
  // Decision #105: true on a verb page's article-less preposition + noun unit (zur Verfügung); absent otherwise.
  fest?: true;
  // Decision #108: null when the corpus does not settle it. Optional in the type so frontend
  // fixtures written earlier compile; the API always sends it.
  phraseCase?: PhraseCase | null;
  reflexive?: boolean;  // the lab verb is "sich ..."; the "(sich)"/"sich" in `chip` can be styled without parsing
  score: number;
  frequency: number;
  examples: CollocationExample[];
}

// Decision #94: the verb's labelled forms, from the German Wiktionary.
export interface VerbForms {
  praesens: string;     // er/sie/es: "trifft", "fängt an"
  praeteritum: string;  // "traf", "fing an"
  partizip: string;     // "getroffen", "angefangen"
  hilfsverb: 'haben' | 'sein' | 'beide';
}

export interface VerbNounPairs {
  side: 'noun' | 'verb'; // the searched word's side
  lemma: string;         // the lab lemma that matched, or the dominant lemma text when none did
  article: string | null; // the headword's der/die/das on a noun page, when known (#69)
  pairs: VerbNounPair[]; // up to 10 per relation, each relation best-first
  // Verb side only (#94); null on a noun page or when unknown. Optional in the
  // type so frontend fixtures written before #94 still compile; the API always sends it.
  forms?: VerbForms | null;
  // Decision #137: true on a noun page whose practice (/ueben/:word) has a round.
  // Optional like forms; the API always sends it.
  practice?: boolean;
  // Decision #139: true when /ueben/:word/praepositionen has a round, on noun and verb pages.
  prepositionPractice?: boolean;
}

// Decision #99: a preposition a verb governs ("warten auf + Akk."); the case is
// null when the corpus does not settle it. The label text is the frontend's.
export interface GovernedPreposition {
  preposition: string;
  case: 'Akkusativ' | 'Dativ' | null;
}

// Decision #101: a noun's genitive and plural, from the German Wiktionary,
// chosen by corpus count. genitiv is null for feminine nouns; plural is null
// when Wiktionary lists none (keinPlural) or the corpus does not vouch for one.
// plural may hold two forms joined by " / " ("Worte / Wörter").
export interface NounForms {
  genitiv: string | null;
  plural: string | null;
  keinPlural: boolean;
}

// Noun declension (Decision #121, spec docs/superpowers/specs/2026-12-03-noun-declension-design.md):
// the four cases as bare noun forms ("Auto", "Autos"; the frontend adds the article). plural is
// null for a singular-only noun.
export interface CaseForms {
  nominativ: string;
  akkusativ: string;
  dativ: string;
  genitiv: string;
}

export interface NounDeclension {
  singular: CaseForms;
  plural: CaseForms | null;
}

// Decision #104: a noun that ends in the headword ("Koalitionsvertrag" under
// "Vertrag"). The frequency only orders the list; the app does not show it.
export interface NounCompound {
  lemma: string;
  frequency: number;
}

// Decision #101: "besser" / "am besten".
export interface AdjectiveForms {
  komparativ: string;
  superlativ: string;
}

// Decision #126: an adverb with a verb ("strikt ablehnen"), from the reviewed
// list. On a verb page the examples' searchWord is the verb as written,
// collocateWord the adverb.
export interface AdverbVerbPair {
  adverb: string;      // as written ("näher", "am besten")
  phrase: string;      // "strikt ablehnen", "sich regelmäßig treffen", "fest überzeugt"
  reflexive: boolean;  // the lab verb is "sich ..."
  score: number;       // LL; weighs the chip inside its group only
  frequency: number;
  examples: CollocationExample[];
}

export interface AdverbVerbPairs {
  lemma: string;          // the verb, without "sich"
  pairs: AdverbVerbPair[]; // best first, at most 10
}

// Decision #130: a separable particle verb of the page's base verb
// ("aufnehmen" = "auf" + "nehmen"). The frequency only orders the list.
export interface ParticleVerb {
  verb: string;
  particle: string;
  frequency: number;
}

export interface ParticleVerbFamily {
  base: string;          // the headword on a base verb's page, its base verb on a particle verb's page
  verbs: ParticleVerb[]; // most frequent first, at most 24, never the headword
}

export interface CollocationResponse {
  word: string;
  collocations: CollocationEntry[];
  // null when the searched word is neither a noun nor a verb.
  verbNounPairs: VerbNounPairs | null;
  // Decision #101: the noun page's forms, and an adjective page's degrees;
  // null elsewhere and where the tables have no row. Optional in the type so
  // frontend fixtures written before #101 still compile; the API always sends them.
  nounForms?: NounForms | null;
  // Noun declension (Decision #121, spec docs/superpowers/specs/2026-12-03-noun-declension-design.md):
  // a noun page's case table; null elsewhere and where the table has no row.
  // Optional like nounForms; the API always sends it.
  declension?: NounDeclension | null;
  adjectiveForms?: AdjectiveForms | null;
  // Decision #104: a noun page's compounds, most frequent first, at most 24;
  // null elsewhere and when there are fewer than three. Optional in the type so
  // frontend fixtures written before #104 still compile; the API always sends it.
  compounds?: NounCompound[] | null;
  // Decisions #99, #106: the prepositions the verb, noun or adjective takes,
  // at most two; [] for a word without a clear one.
  rektion: GovernedPreposition[];
  // Decision #126: a verb page's adverbs; null elsewhere and when it has none.
  // Optional in the type so fixtures written earlier compile; the API always sends it.
  adverbVerbs?: AdverbVerbPairs | null;
  // Decision #130: a verb page's particle-verb family; null elsewhere and when
  // it has none. Optional like adverbVerbs; the API always sends it.
  particleVerbs?: ParticleVerbFamily | null;
}

export type WordSuggestion = { word: string; frequency: number; score: number };

// Decision #85: GET /api/suggest?q=<prefix>, at most 6 lemmas, best first.
export type WordClass = 'noun' | 'verb' | 'adjective' | 'adverb' | 'name' | 'other';
export interface LemmaSuggestion {
  lemma: string;                         // dictionary form; /wort/<lemma> opens it
  wordClass: WordClass;
  article: 'der' | 'die' | 'das' | null; // nouns the lab knows (#69); null otherwise, never guessed
}


// Decisions #70, #74: "Passt das zusammen?" - one checked phrase.
export interface CheckPhrase {
  phrase: string;      // as a learner says it ("sich Mühe geben", "starker Regen")
  nounWord: string;    // the noun as written in `phrase`, for colouring
  partnerWord: string; // the verb (without "sich") or adjective as written in `phrase`
}

// #123: 'notConfirmed' - the noun has data, but too little to call the
// pair usual or wrong. Its suggestions are the noun's common partners, not
// corrections.
export type CheckVerdict = 'usual' | 'unusual' | 'notConfirmed' | 'noData';

// Decision #124: a usual pair typed in another case: the typed words and
// the same words in the case the pair takes ("auf der Antwort" -> "auf die
// Antwort", Akkusativ). Null when the form is right or cannot be judged.
export interface CheckFormCorrection {
  typed: string;
  corrected: string;
  case: 'Akkusativ' | 'Dativ';
}

export type CollocationCheck =
  | { parsed: false }
  | {
      parsed: true;
      phrase: string;        // the query, whitespace-normalised, as typed
      noun: string;          // the noun page to open
      verbTyped: string;     // the verb token as typed ("macht")
      verb: string | null;   // the lab verb lemma, null when unknown
      relation: 'obj' | 'dat'; // 'dat' only when usual as a dative object (#107)
      verdict: CheckVerdict;
      matched: CheckPhrase | null;  // the matched pair as written, only when usual
      formCorrection: CheckFormCorrection | null; // #124
      suggestions: CheckPhrase[];
    }
  // Decision #74: adjective + noun ("schwerer Regen"), from the #54 data.
  | {
      parsed: true;
      phrase: string;          // the query, whitespace-normalised, as typed
      noun: string;            // the noun page to open (the noun's lemma)
      adjectiveTyped: string;  // the adjective token as typed ("schwerer")
      adjective: string;       // its lemma ("schwer")
      relation: 'amod';
      verdict: CheckVerdict;
      matched: CheckPhrase | null;
      suggestions: CheckPhrase[];
    }
  // Decision #76: a verb with a prepositional noun ("an einer Sitzung
  // teilnehmen"), from the lab's obl pairs.
  | {
      parsed: true;
      phrase: string;            // the query, whitespace-normalised, as typed
      noun: string;              // the noun page to open
      verbTyped: string;         // the verb token as typed ("teilnehmen")
      verb: string | null;       // the lab verb lemma, null when unknown
      prepositionTyped: string;  // as typed ("zur")
      preposition: string;       // its lemma ("zu")
      relation: 'obl';
      verdict: CheckVerdict;
      otherPreposition: boolean; // unusual because the verb takes another preposition with this noun
      matched: CheckPhrase | null;
      formCorrection: CheckFormCorrection | null; // #124
      suggestions: CheckPhrase[];
    };

// Decision #137: verb-gap practice for a noun, GET /api/practice/:word. The
// sentence is before + answer + after. Graded in the browser, so a typed
// answer never leaves it.
export interface VerbGap {
  verb: string;      // the infinitive asked for ("treffen"), one of the practice's `verbs`
  before: string;
  answer: string;    // the verb as the sentence writes it ("getroffen")
  after: string;
  nounWord: string;  // the noun as the sentence writes it, for highlighting
  phrase: string;    // "eine Entscheidung treffen", shown with the answer
  particle: string | null; // "mit" for "mitteilen" (#140), null when the verb is not separable
}

export interface GapVerb {
  verb: string;
  forms: string[];   // the infinitive and its forms; a separable verb's also as "teilt mit"
}

export interface VerbGapPractice {
  noun: string;      // the lab noun
  gaps: VerbGap[];   // best pair first; one verb can have several sentences
  verbs: GapVerb[];  // every usual object verb of the noun, best first
}

// Decision #139: preposition-gap practice for a noun or a verb,
// GET /api/practice/:word/prepositions. Graded in the browser like #137.
export interface PrepositionGap {
  verb: string;         // "stehen", "sich wehren"
  before: string;
  answer: string;       // as the sentence writes it: "in", "zur", "Bei"
  after: string;
  nounWord: string;
  phrase: string;       // "in der Kritik stehen", shown with the answer
  preposition: string;  // the lemma: "zu" for "zur"
  case: 'Akkusativ' | 'Dativ' | null; // the case `phrase` shows (#108)
  alsoUsual: string[];  // other prepositions the check calls usual for this verb and noun
}

export interface PrepositionGapPractice {
  word: string;         // the lab noun or verb
  gaps: PrepositionGap[]; // best pair first; one pair can have several sentences
}
