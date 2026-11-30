# Corpus opportunities: the five best features the data can support next

Written 2026-11-29 by the corpus-explorer. Every number below comes from a
query on the dev database or a scan of `data/` on the laptop, run today.
Candidates, not decisions: a chosen one gets a numbered entry in
`docs/decisions.md`.

**Taken, so not proposed here.** The unmerged release branch
`release-treffen-2026-11-29` (chip weight bars #91, verb-forms line #92,
sich split #93, `verb_forms` table #94, passive phrases #95) and the
data-quality design `docs/superpowers/specs/2026-11-28-treffen-data-quality-design.md`
(senses per pair deliberately skipped). `verb_forms` (14,387 rows) exists in
the dev database but not in main's migrations (main stops at 019); nothing
below depends on it except candidate 2, which reuses its extraction method.

## 1. Inventory

Grain = what one row is. "Reads" = the shipped feature on main that uses it
(from `backend/src` and the loaders). Row counts are from the dev database.

| Source | Grain | Rows / size | Class | Read by |
|---|---|---|---|---|
| `words` | one surface word (+ 2 generated columns) | 716,464 / 227 MB | used | headword lookup, search, suggest |
| `collocations` | window pair of surface words | 268,945 / 26 MB | columns unused | FK parent of `collocation_examples`; `significance` is not read (logDice replaced it, #43) |
| `collocation_examples` | pair + sentence id | 748,707 / 54 MB | used | examples on adjacency chips |
| `sentences` | one example sentence | 507,981 / 84 MB | used | examples |
| `lemmas` | one lemma | 569,721 / 65 MB | used | everything lemma-based |
| `word_lemmas` | surface word to lemma, with count | 669,577 / 47 MB | used | check, forms |
| `word_dominant_lemma` | word to its dominant lemma | 623,465 / 58 MB | used | headword lookup |
| `word_pos` | word + POS tag count | 684,896 / 55 MB | used | via view `word_dominant_pos` |
| `lemma_dominant_pos` | lemma to dominant POS + share | 528,192 / 37 MB | used | word class of chips |
| `lemma_frequency` | lemma count | 528,192 / 34 MB | used | logDice |
| `lemma_collocations` | lemma window pair + count | 3,110,047 / 305 MB | used | adjacency groups (logDice), prepositions chip |
| `lemma_adjective_shares` | lemma adj/adv share | 39,654 / 2.8 MB | used | #79 |
| `adjective_attributes` | noun + adjective + count | 444,344 / 44 MB | used | adjective section, check #74 |
| `adjective_attribute_examples` | noun + adjective + sentence | 569,207 / 143 MB | used | adjective examples |
| `lab_verb_pairs` | relation + verb + prep + noun, score, pair_freq | 105,625 / 32 MB | used | noun/verb pages, checks #70, #76 |
| `lab_verb_pair_examples` | pair + rank + sentence | 314,305 / 140 MB | used | pair examples |
| `lab_noun_genders` | noun to article | 7,194 / 0.6 MB | used | #69 article |
| `usage_counts` | per-day counter | 9 | used | #72 |
| `verb_prepositions` | verb + preposition + case + count | 99,547 / 12 MB | **loaded, unused** | nothing since #68 (paused #52); the loader and data stay |
| `verb_forms` (dev only, unmerged) | verb + 3 forms + auxiliary | 14,387 / 1.7 MB | not on main | release branch, #94 |
| `data/deu_news_2025_1M-words,co_n,inv_w,sentences` | Leipzig 1M package | 16 / 8.8 / 245 / 116 MB | used | loaders and `extract-examples` |
| `data/deu_news_2025_1M-sources.txt` | source id, URL, date | 706,724 lines / 93 MB | **on disk only** | nothing; used by probes 4 and 5 below |
| `data/deu_news_2025_1M-inv_so.txt` | sentence id to source id | 1,000,000 lines / 14 MB | **on disk only** | nothing; probes 4 and 5 |
| `data/deu_news_2025_1M-co_s.txt` | sentence-level co-occurrence | 48 MB | on disk only | nothing (`load-data.ts` reads `co_n` only) |
| `data/deu_news_2025_1M-meta,import.sql` | package metadata | 8 KB | on disk only | nothing |
| `data/deu_news_2025_100K-*` (9 files) | the 100K package | about 70 MB | on disk only | superseded by 1M (#37) |
| `data/lab_verb_pairs.tsv`, `lab_verb_pair_examples.tsv`, `lab_noun_genders.tsv`, `.manifest` | lab export | 5 / 44 / 0.1 MB | used | loaders |
| `data/lemma_collocations.tsv`, `word_lemma.tsv`, `word_pos.tsv` | offline spaCy output | 62 / 19 / 14 MB | used | loaders |
| `data/adjective_attribute.tsv`, `..._examples.tsv` | offline spaCy output | 10 / 102 MB | used | loaders |
| `data/sentence_simplicity.tsv` | sentence id + simplicity score | 12 MB | used (offline) | `extract-examples.ts` |
| `data/verb_preposition.tsv` | spaCy verb-prep-case | 2.3 MB | loaded, unused | same as the table |
| `data/verb_argument*.tsv`, `*.pre56.tsv` | old spaCy verb arguments | 23 / 27 / 150 / 174 MB | on disk only | table dropped (#60, migration 015) |

Unclassified sources: none. (`docs/open-items.md` is not in the repo at this
commit; Step 2 used the roadmap, improvement ideas, fluency gap report, the
decision index and the last two weeks of specs.)

## 2. Already claimed (so not proposed)

Shipped or built: verb-noun check (#70), adjective check (#74), prepositional
check (#76), suggestions (#85, #88), article (#69), weight bars (#91), verb
forms (#92, #94), sich split (#93), passive phrases (#95). Proposed or
gated: saved list A1 and gap-fill B (#71, gated to 2026-12-11), senses per
pair (not designed), improvement ideas 2 to 12 (examples rotation, split
umlaut lemmas, speech, recents, glosses, **item 12: case labels**). Decided
against: Open Graph previews, LLM-generated examples, register flags from the
news corpus (gap report section 6). Candidate 1 is the lab-independent half
of improvement item 12 plus a revival of #52; it says so below.

## 3. Candidates, ranked by learner value per unit of work

### 1. Rektion line: "warten auf + Akk." on a verb page (revives #52, serves item 12)

- **Learner sees.** On a verb page, one line under the forms: the verb's
  governed prepositions with their case, e.g. *warten auf + Akk.*,
  *teilnehmen an + Dat.*, *sich freuen auf / über + Akk.*, *leiden unter + Dat.*
  Verbs with no governed preposition (*stehen, liegen, fahren*) show no line.
  The check can later say "richtig, aber: an + Dativ".
- **Level.** A2 to B2. Prepositional verbs and their case are a standard
  B1 syllabus block, and the case is the half of the error the app never shows.
- **Evidence.** `verb_prepositions` has 99,547 rows (Dativ 53,912, Akkusativ
  21,893, empty/other 24k) for 17,933 verbs. Raw top rows are polluted by
  free adjuncts (*liegen in+Dat 3,284*, *stehen in+Dat 6,923*), so rank by
  share of the verb's mass and lift over the preposition's global rate.
  Rule: count >= 20, share >= 0.3, lift >= 1.5. Spot-check on 24 verbs
  (classic prepositional verbs plus free-preposition verbs):
  *achten auf+Akk (68 %), warten auf+Akk (48 %), teilnehmen an+Dat (72 %),
  hoffen auf+Akk (68 %), glauben an+Akk (52 %), erinnern an+Akk (65 %),
  interessieren für+Akk (71 %), verzichten auf+Akk (73 %), sorgen für+Akk (59 %),
  leiden unter+Dat (51 %), verlieben in+Akk (57 %), beschweren über+Akk (45 %),
  freuen über+Akk 36 % and auf+Akk 41 %, helfen bei+Dat (40 %)* are all
  right at rank 1. *stehen, liegen, fahren, legen, beginnen* correctly fail
  the share rule. On a second 31-verb check, 26 are right (*gehören zu+Dat,
  führen zu+Dat, rechnen mit+Dat, stammen aus+Dat, handeln um+Akk,
  verfügen über+Akk, suchen nach+Dat, bitten um+Akk*); 5 are wrong or odd
  (*verletzen bei+Dat 36 %, rücken in+Akk, zahlen für+Akk, tun mit+Dat,
  setzen auf+Akk 31 %*). About 85 % precision.
  Coverage: 479 of 1,350 verbs with data pass the rule; of the 500
  most frequent lab verbs, 114 get a line (23 %) and 480 have some row.
  Case tagging noise is about 10 to 15 % (*erinnern an+Dat 10 %* beside
  *an+Akk 65 %*), so show only the majority case with share >= 0.7 of that
  preposition's rows, else show the preposition alone.
- **Join.** Lab verbs strip "sich " to match: 3,286 of 3,543 lab verbs
  (93 %) match a `verb_prepositions` lemma (2,804 without stripping).
- **Data needed.** Existing table `verb_prepositions` (migration 009, in
  prod already, #68 says the data stays). No migration, no reload.
- **Size.** S to M: one query by `verb_lemma_id`, a small domain function for
  the rule, one line of UI. The query measured 1.9 ms, 178 buffers
  (`EXPLAIN (ANALYZE, BUFFERS)`, verb *warten*, all index scans).
- **VM cost.** None beyond that query; no new rows.
- **Risk.** Case noise (above); reflexive verbs need the strip-and-match;
  *sein/haben*-type noise in the mid-frequency tail. Spot-check about 20 verbs
  with two-way prepositions before shipping (improvement item 12 asks for the same).
- **Depends on / supersedes.** Resumes #52 (paused by #68). Overlaps item 12
  step 2 (case on lab `obl` pairs); this candidate needs no lab change and
  reaches the verb-level line first. Compatible with #92 (sits next to the
  forms line).

### 2. Noun forms and adjective degrees: "der Raum, des Raumes, die Räume"; "gut, besser, am besten"

- **Learner sees.** Under a noun headword: article, genitive singular,
  nominative plural, or "kein Plural". Under an adjective: comparative and
  superlative. The twin of the verb forms line (#92, #94), for the other two
  big word classes.
- **Level.** A1 to B1. Plural and genitive are the first things a learner
  needs about a noun; irregular comparatives (*gut, viel, hoch, nah, groß*)
  are an A2 stumbling block.
- **Evidence.** The German-edition Wiktionary extract used for #94
  (`kaikki.org/dictionary/downloads/de/de-extract.jsonl.gz`) labels these
  forms: a 12 MB range of the 310 MB file held 3,475
  German noun entries with tags `nominative plural`, `genitive singular` and
  so on, and 540 adjective entries. Of the lab's 7,194 nouns, 859 are in
  the slice; 803 (93 %) have a plural, 847 (99 %) a genitive; the missing
  ones are real singulars (*Helium, Linux*). 329 of 540 adjectives (61 %)
  carry comparative and superlative (*gut besser am besten, hoch höher am
  höchsten, groß größer am größten, teuer teurer*; *falsch* has none,
  correctly). Spot-check on the 40 lab nouns in the slice: about 32 right
  (*Raum Räume, Maus Mäuse, Buch Bücher, Stadt Städte, Hand Hände,
  Problem Probleme*). Wrong first-listed forms: *Mensch → Menscher,
  Mutter → Muttern (the nut, homograph), Software → Softwares,
  Januar → Januare*, and a first-wins problem for double plurals (*Wort:
  Worte / Wörter*, genitive *Buchs* before *Buches*). Month names have a
  plural entry nobody uses.
- **Fix for the noise (to design, not measured).** Choose among homograph
  entries by the lab article (`lab_noun_genders`), and keep a plural only
  if that surface form is attested in `words` (the corpus). Not run yet; the
  builder should measure how many of the 859 flip.
- **Data needed.** A new additive table `noun_forms(noun, genitiv, plural)`
  and `adjective_forms(adjective, komparativ, superlativ)`, from a second
  pass of `tools/verb-forms/extract_verb_forms.py` (release branch). Same
  licence note as #94 (CC BY-SA, Impressum already names it).
- **Size.** M. Extractor and loader copy #94; the page needs a forms line on
  the noun and adjective sides.
- **VM cost.** About 8k to 20k rows, under 2 MB, one primary-key lookup.
- **Risk.** Homograph and first-wins errors above; a wrong plural is a wrong
  fact on the page, so spot-check about 25 nouns (the #94 method).
- **Depends on.** The #94 tool and licence; independent of the rest.

### 3. "Feste Wendungen": article-less verb + preposition + noun units, marked and listed

- **Learner sees.** On a verb page, prepositional chips that are fixed
  Funktionsverbgefüge carry a small "feste Wendung" mark (*zur Verfügung
  stehen, in Kraft treten, in Anspruch nehmen, unter Druck setzen*). A
  browsable page "Feste Wendungen" lists them by verb, with examples.
- **Level.** B1 to C1. Nomen-Verb-Verbindungen are an explicit B2/C1 exam
  topic, and the gap report (section 6, alternative 3) wanted a
  "feste Wendung" flag without finding a clean signal. This is the signal.
- **Evidence.** In `lab_verb_pairs` relation `obl`, 16,504 of 33,268 pairs
  are "prep + bare noun" (two tokens in `phrase_noun`); 6,475 are
  contractions (*zur, im, ins, am, ums*). With pair_freq >= 40, the singular
  form and a stop-list of time, unit and place nouns (Prozent, Euro, Jahr,
  Uhr, weekdays, months, Norden ...): **734 pairs over 190 verbs** (883
  before the stop-list). Top: *stehen zur Verfügung 6,323, stellen zur
  Verfügung 3,752, kommen zum Einsatz 2,771, treten in Kraft 1,592, nehmen in
  Anspruch 1,455, rufen ins Leben 1,013, haben zur Folge 603, fallen zum
  Opfer 469, stellen unter Beweis 387*. Spot-check on 20 verbs
  (*stehen, stellen, kommen, nehmen, bringen, geben, setzen, treten, halten,
  legen, gehen, ziehen, sorgen, liegen, haben, machen, lassen, geraten,
  fallen, sich setzen*), top five each (about 95 phrases): about 85 % are
  real fixed units (*in Betracht ziehen, ums Leben kommen, in Vergessenheit
  geraten, außer Acht lassen, auf Eis legen, im Stich lassen, am Laufen
  halten*). Noise: *im Land, im Ort, im Stil, auf Platz, geben im Bereich,
  stattfinden am August, sterben am Mai* (a date that lost its number). Without
  the stop-list the top 222 (pair_freq >= 140) are about 65 % clean (*bei Prozent,
  auf Euro, zu Jahren, um Uhr*); without a frequency floor the 60 to 140 band
  is about 50 % (*am Montag, im März, in Höhenlagen*).
- **Data needed.** Existing `lab_verb_pairs`. Flag at query time (S) or a
  curated `fixed_phrases` list built offline from the rule plus a stop-list
  file (M, preferred: reviewable, one row per phrase, no per-request rule).
- **Size.** S for the mark on existing chips; M with the browse page.
- **VM cost.** Mark: none. Page: one indexed read of the flagged rows
  (about 750 rows).
- **Risk.** The stop-list is hand-made; plural-only forms (*Siegen, Ligaspielen*)
  and elided-article adjuncts (*im Semester*) leak in. Needs the 20-verb spot-check
  before and after, as #60 did.
- **Depends on.** #69 (phrase wording), #91 (weight bars; the mark sits beside
  them), #93 (sich rows). Does not touch senses.

### 4. Wortfamilie: compounds of the headword (*Vertrag* → *Mietvertrag, Koalitionsvertrag, Arbeitsvertrag*)

- **Learner sees.** A "Zusammensetzungen" row on a noun page: the most
  frequent compounds that end in the headword, each opening its own page.
- **Level.** A2 to B2. German compounding is the main source of vocabulary
  growth; seeing *-vertrag, -zeit, -haus* as a family is how learners guess
  new words.
- **Evidence.** No collocation table stores word formation, but `lemmas`
  (569,721) and `lemma_frequency` hold it. Over 25 headwords, a naive suffix
  match (`lemma LIKE '%vertrag'`, noun, frequency >= 15) gave 617 candidates
  but 30 % false (*Kontrolle* under *Rolle*, *Nachfrage* under *Frage*,
  *Auswahl* under *Wahl*, *Mithilfe* under *Hilfe*, *Hochzeit* under *Zeit*).
  Requiring the remaining prefix, after an optional Fugen-s/-n/-en/-e, to be a
  noun lemma of frequency >= 10 keeps 432 (70 %) and removes all but
  *Hochzeit, Auswahl, Auslösung*. Examples after the filter: *Vertrag:
  Koalitionsvertrag 458, Mietvertrag 102, Tarifvertrag 61, Arbeitsvertrag 45,
  Friedensvertrag 37; Entscheidung: Personalentscheidung 56,
  Zinsentscheidung 26, Wahlentscheidung 25, Kaufentscheidung 12; Rolle:
  Hauptrolle 254, Schlüsselrolle 75, Führungsrolle 61; Chance: Torchance 78,
  Gewinnchance 15; Schaden: Sachschaden 806, Umweltschaden 26*. About 17
  compounds per headword over the 25, but only 1 to 5 for *Kritik, Meinung,
  Schloss, Antwort, Verantwortung* (0 for *Antwort*, since *Rückantwort*
  is under the threshold). A leading-part view (*Vertrag-* as *Vertragsabschluss*)
  was not probed.
- **Data needed.** A new additive table `noun_compounds(head_lemma_id,
  compound_lemma_id, frequency)`, built offline by SQL or a script from
  `lemmas` and `lemma_frequency`, not by spaCy. No new extraction from the corpus.
- **Size.** S to M.
- **VM cost.** Rows: the 19,477 nouns with frequency >= 15 give a table of
  a few tens of thousands of rows (estimate; the builder measures it). One
  indexed read per page. Do not run the suffix match per request: it is a
  sequential scan of 570k lemmas.
- **Risk.** Residual false compounds (*Hochzeit* → *Zeit*); noun-only,
  so verbs and adjectives get nothing; "Gross-" Swiss spellings fold in.
  Spot-check about 20 head nouns with a real German compound list.
- **Depends on.** Nothing; independent of #91 to #95.

### 5. "Die häufigsten Verbindungen": a core-pair study list across headwords

- **Learner sees.** A page (and a seed for the later saved list) with the
  most frequent verb-noun pairs of the corpus, grouped by verb or by
  frequency band: *spielen eine Rolle, die Möglichkeit haben/bieten, einen
  Beitrag leisten, Entscheidungen treffen, Wert legen, Verantwortung
  übernehmen, Kontakt aufnehmen*.
- **Level.** A2 to B1: "what should I learn first" across words, not within
  one headword (the weight bars #91 only compare chips of one group).
- **Evidence.** Relation `obj` has 43,348 pairs; **967 have pair_freq >= 100**
  (289 verbs, 476 nouns) and 2,462 have >= 50, which carry 42.5 % of all `obj`
  pair mass. Random 50 of the 967: about 84 % are good learner pairs
  (*Entscheidungen treffen, Probleme lösen, Spaß haben, Zugang haben,
  Hinweise erhalten, Wünsche erfüllen, Tests durchführen*), 16 % are news
  noise (*erhalten Euro, halten Prozent, steigen Zahl, haben Einwohner,
  speichern eine Stelle, sehen die Karte*). The top 45 include sports and
  money news (*belegen den Platz 1,418, kosten Euro 1,223, erzielen Tore
  1,083, betragen Euro 1,002*). Filtered by `haben/sein/werden/geben` the
  list loses 142 light-verb pairs, but *haben Angst, haben Spaß* are worth
  keeping, so do not filter the verb.
- **Data needed.** Existing `lab_verb_pairs` and `lab_verb_pair_examples`; a
  stop-list for units and for sport-only nouns (or the topic data from "Not
  ranked, B" below). The list itself is a query: top 300 by pair_freq
  measured 9.0 ms, 1,988 buffers, a sequential scan of 105k rows, so cache
  the response or add an index on `(relation, pair_freq DESC)`.
- **Size.** S.
- **VM cost.** One small cached read; no new storage.
- **Risk.** News bias (a Leipzig news corpus is not a learner corpus): the
  list says "häufig in Nachrichten", not "wichtig für A2". Pair_freq is
  corpus count and does not merge with LL or logDice (CLAUDE.md terms): the
  list ranks by count only and says so.
- **Depends on.** #71 and #72: this is the content the gated A1 list
  and B practice would use first; it is independent of both and can ship
  before 2026-12-11.

## 4. Probed but not ranked

**B. Topic cue per word ("Thema: Sport / Politik / Polizeibericht").**
Passed its probe, ranked sixth. A scan of the 1M package joins each sentence
to its source URL (`inv_so` maps sentence to source, `sources` carries the
URL). First path segment gives a section for 36 % of sentences (sport 91,407,
lokales 71,318, politik 66,779, wirtschaft 29,728, panorama 28,861, kultur
20,027, blaulicht 19,551; 64 % have no recognisable section). Words with at
least 60 sentences in known sections: 1,313 are skewed (share >= 60 % and 2.5
times the section's base rate); **908 are nouns, verbs or adjectives**
(sport 466, politik 212, blaulicht 100, lokales 97, wirtschaft 17). Examples:
*Tor 92 % sport, Spiel 86 %, Trainer 96 %, Sieg 89 %, Kanzler 88 % politik,
Aktie 73 % boerse, Zinsen 61 % wirtschaft, Ermittlungen 55 % blaulicht*; the
police-report register is a clean cluster (*Zeugen, jähriger, Pkw, befuhr,
Verkehrsunfall, Sachschaden, Fahrbahn*). It also disambiguates some homographs
(*Bank*: sport 35 %, wirtschaft 27 %; *Tor*: sport). About 4,600 nouns
have corpus frequency >= 100, so 908 types is under a fifth of frequent
content words, and most mid-frequency words show no skew (*Entscheidung:
sport 38 %, politik 26 %*; *Frage*, *Verfügung*). It needs one offline scan
(10 s on the laptop) and a table `lemma_topics(lemma_id, topic, share)`, and
the gap report called register flags impossible without metadata; this
is a partial answer, labelled as a news topic. Its main use is a filter for
candidate 5 and a sense hint for the later senses decision, so it ranks as
an enabler, not a feature.

## 5. Failed probes

- **Similar nouns by shared verbs ("Ähnliche Wörter": *Chance* → *Gelegenheit,
  Möglichkeit*).** Cosine on log pair_freq of `obj` verbs, minimum 5 shared
  verbs: only **1,280 of 7,964** nouns qualify (those with >= 8 verbs at
  pair_freq >= 3). Of 20 headwords, about 12 give a sensible top-5 (*Chance:
  Gelegenheit, Möglichkeit; Hilfe: Unterstützung, Beratung; Problem:
  Schwierigkeit, Herausforderung; Vertrag: Mietvertrag, Vereinbarung,
  Abkommen; Lösung: Alternative, Ansatz, Variante; Entscheidung: Urteil,
  Beschluss*), but 8 are wrong or odd (*Antwort: Info, Tipp, Nahrung; Kritik:
  Reaktion, Sorge; Rechnung: Mail, Zertifikat; Wahl: Heimspiel, Herz;
  Termin: Treffen, Einzelheit*). Too sparse and about 60 % precision
  for a learner-facing synonym claim; the signal is a distributional
  neighbour, not a synonym. The lab pairs are also too thin per noun for it.
- **Regional variants (Österreich / Schweiz: *Jänner, heuer, Velo, Spital*).**
  The same scan gives country by TLD (de 712,687 sentences, at 138,581, ch
  85,573). Words at least 3 times over-represented and >= 50 % in at or ch:
  332 types (>= 60 sentences); of those 87 (at) and 47 (ch) are nouns, but
  101 (at) and 42 (ch) are proper nouns (*Wien, ÖVP, Salzburg*), and most of
  the rest are institutions (*Landeshauptmann, Obmann, Bundesrat, Nationalrat,
  Franken*) or Swiss ss spelling (*grosse, heisst, liess*). True lexical
  variants are about 20 to 40 words (*Jänner 91 % at, heuer, Lenker 70 %,
  Bub 60 %, Kanton 92 % ch, Spital, Velo 85 %, Entscheid*), with no standard
  German equivalent in the data. Too sparse, and every item needs a hand
  map; not worth a feature.
- **Plural forms from the corpus alone.** `word_lemmas` lists surfaces but
  without number or case (*Wort: Worte 915, Worten 843, Wörter 84*; *Lehrer:
  Lehrer 454, Lehrern 70*), so the plural cannot be picked without a labelled
  source; this is why candidate 2 uses Wiktionary.
- **Noun + preposition ("Interesse an", "Angst vor").** Not a gap: the lemma
  pairs already carry prepositions as partners (*Interesse: an 469, von 66,
  in 45, für 26*) and the Präpositionen group shows them. Only the case is
  missing, which candidate 1 cannot give (verbs only); noun and adjective
  government would need a new spaCy pass (L) and is not ranked.

## 6. For the product-builder: top three, ready to start in propose mode

Each dispatch carries its evidence and the files to read, so no digging is
repeated. All three are additive and none touches `words`.

### Dispatch 1: Rektion line on verb pages (candidate 1)

> **Propose mode.** Design the "Rektion line" on a verb page: the verb's
> governed prepositions with case (*warten auf + Akk.*, *teilnehmen an +
> Dat.*, *sich freuen auf / über + Akk.*), read from the existing
> `verb_prepositions` table (migration 009, loaded in dev and prod, unused
> since #68; this resumes #52). No migration. Rule measured on the dev
> database: per verb, count >= 20, share of the verb's Dativ+Akkusativ mass
> >= 0.3, log lift over the preposition's global rate >= 1.5; show the
> majority case only if it holds >= 0.7 of that preposition's rows, else the
> bare preposition. Lab verbs strip "sich " to join (93 % match, 3,286 of
> 3,543). Evidence: classic prepositional verbs (*achten, warten, hoffen,
> teilnehmen, glauben, erinnern, interessieren, verzichten, sorgen, leiden,
> verlieben, beschweren*) are right at rank 1; *stehen, liegen, fahren,
> legen* correctly show nothing; about 85 % precision over 55 verb checks; 114 of
> the 500 most frequent lab verbs get a line. Query measured 1.9 ms,
> 178 buffers. Decide: where the line sits next to the #92 forms line and the
> #93 sich rows, how an empty line reads (nothing, not "keine"), and whether
> the check (#76) should say the case on a correct phrase (leave that for a
> follow-up). Do the 20-verb two-way-preposition spot-check
> (*denken an, warten auf, sich freuen auf/über, sich verlieben in*) before
> and after. Read first: `docs/decisions.md` #52, #68, #92 to #94,
> `docs/improvement-ideas.md` item 12, `database/migrations/009_*.sql`,
> `database/scripts/load-verb-prepositions.ts`. Dev note: `verb_forms` is
> in the dev database but not main's migrations; this design does not need it.

### Dispatch 2: Noun forms and adjective degrees (candidate 2)

> **Propose mode.** Design `noun_forms(noun, genitiv, plural)` and
> `adjective_forms(adjective, komparativ, superlativ)` from the German
> Wiktionary extract, as the twin of #94's `verb_forms` (same tool pattern
> under `tools/verb-forms/`, same CC BY-SA attribution on the Impressum).
> The page shows "der Raum · des Raumes · die Räume" on a noun and "gut ·
> besser · am besten" on an adjective, or "kein Plural". Evidence (12 MB
> range of the 310 MB extract): of 859 lab nouns found, 93 % have a plural
> and 99 % a genitive; 61 % of 540 adjectives have both degrees (*gut,
> hoch, groß, teuer* right). Known errors to design against, with examples:
> homographs (*Mutter → Muttern* from the nut), first-wins on double forms
> (*Wort: Worte / Wörter*, *Buchs*), weak nouns (*Mensch → Menscher*),
> months and mass nouns with a plural nobody uses. Decide the choice rule:
> pick the entry whose gender matches `lab_noun_genders`, keep a plural only
> if the surface form is in `words`, list two plurals when both are
> attested. Measure on the full dump how many of the 7,964 lab nouns get
> forms, and spot-check about 25 nouns against a grammar source (the #94
> method). Size M, under 2 MB, one primary-key lookup. Read first: #92 to
> #94, `tools/verb-forms/README.md`, `database/scripts/load-verb-forms.ts`,
> `docs/superpowers/specs/2026-11-28-treffen-data-quality-design.md` part A
> (those files are on the unmerged release branch; verify before relying on them).

### Dispatch 3: Feste Wendungen mark and list (candidate 3)

> **Propose mode.** Design a "feste Wendung" mark for prepositional chips
> that are article-less verb + preposition + noun units, and a "Feste
> Wendungen" list page by verb. Source: `lab_verb_pairs` relation `obl`
> with a two-token `phrase_noun` (preposition or contraction plus bare
> noun), singular form, pair_freq >= 40, minus a stop-list of time, unit and
> place nouns (Prozent, Euro, Jahr, Uhr, weekdays, months, Norden, Süden,
> Bereich ...). On the dev database this gives 734 pairs over 190 verbs
> (883 before the stop-list); about 85 % of the top five for 20 verbs are
> real units (*zur Verfügung stehen/stellen, in Kraft treten, in Anspruch
> nehmen, ums Leben kommen, in Betracht ziehen, außer Acht lassen*). Known
> noise: *im Land, im Ort, auf Platz, am August* (a date that lost its
> number), units (*bei Prozent, auf Euro*). Decide: rule at query time versus
> a reviewed `fixed_phrases` list built offline (recommended: one row per
> phrase, reviewable), the mark's wording and where it sits beside the #91
> weight bar and the #93 sich rows, whether the list page is in the first
> increment, and how the check (#76) could say "feste Wendung" on a hit.
> Spot-check about 20 verbs (*stehen, stellen, kommen, nehmen, bringen,
> setzen, treten, halten, gehen, ziehen*) before and after, as #60 did.
> Read first: `docs/decisions.md` #60, #69, #76, #91, #93;
> `docs/collocation-fluency-gap-report-2026-09-08.md` section 6.

Candidates 4 and 5 are ready for the same treatment once these three are
chosen or declined; their probes are above.

## Could not measure

- Noun-form coverage on the **full** Wiktionary dump (only a 12 MB range was
  fetched, no write beyond the scratchpad); the 93 % and 99 % are for
  859 lab nouns in the slice.
- Whether prod `verb_prepositions` holds the same rows as dev (#68 says the data
  stays; not checked on the VM).
- How many compound nouns the full 570k lemmas give per headword beyond the
  25 probed, and the table size (estimate only).
- `co_s.txt` (sentence-level co-occurrence) and the 100K package were not probed.
- Section for 64 % of sentences (no recognisable URL path), so topic shares
  rest on the 36 % that have one.
- The spot-check verdicts are the explorer's reading of German phrases, not a
  second annotator's.
