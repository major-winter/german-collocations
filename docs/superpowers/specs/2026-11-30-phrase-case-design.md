# Case on phrases: "auf die Frage antworten: Akk."

Status: proposed 2026-11-30. Nothing built.
Increment C of three: A = #106, B = #107 (both live), C = this.

## Why

A learner has to read the case of a phrase off its article, and often cannot:
*die Frage* is nominative or accusative, *Menschen helfen* has no article, and
*in* takes the accusative in *in die Schule gehen* but the dative in *in der
Schule lernen*. The data knows the answer for most pairs and does not say it.

## Agreed

- Parts 1 to 3 of the outline: objects and datives, one-case prepositions,
  two-way prepositions. Correcting the check (*die Frage nachgehen*) is later.
- At least 95 % of shown cases right (the bar of A and B). No mark is always
  allowed, a wrong mark is the failure.

Everything else here is a proposal.

## Goals / non-goals / anti-goals

- **Goal:** an open partner shows its case next to its phrase.
- **Non-goals:** correcting or changing the check; subjects; adjective pairs;
  genitive; cases on chips; new pairs, scores or rankings.
- **Anti-goals:** never take a case from the parser alone; never mark a phrase
  whose own article contradicts the mark; never guess for a bare noun.

## Evidence (2026-11-30, 3M sentences, lab database, read-only)

**Article forms can be trusted.** In two-way phrases with a determiner, the case
read from its written form (*dem, der, im* = dative; *die, das, ins* =
accusative; *den* by number) agrees with the parser in 974,766 of 975,992
tokens where it gives a case: 99.9 %. They are not fully independent: *den*
needs the parser's number.

**Two-way prepositions** (15,633 pairs):

| Pairs | Shown phrase | Evidence | Proposal |
|---|---|---|---|
| 11,318 | article | >= 3 uses with a visible case, >= 80 % agree, same as the phrase | mark |
| 977 | bare noun (*unter Druck*) | >= 3, >= 90 % agree | mark |
| 331 | article | mixed, or against its own phrase | none |
| 71 | bare | mixed | none |
| 2,936 | any | fewer than 3 visible uses | none |

The mixed ones are real mixtures (*ins Land kommen* 53 Akk. to 24 Dat.) or
misread attachments.

**One-case prepositions:** 16,434 pairs; 22 phrases do not start with the
preposition or contradict it (*seiner Meinung nach*, *wie vom Erdboden*, *mit die
Erhebung*) and get none. 1,201 pairs have other prepositions (*bis, ab, wegen,
per, während*): no mark.

**Objects cannot be marked from the group.** `obj` also holds subjects of
passives (counted on purpose) and misread subjects: *Antworten bleiben, dieses
Kunststück gelingen, Freunde werden, Euro jubeln*. The verb's masculine singular
objects in active sentences tell them apart, because only they show the
accusative (*den* against *der, dem*):

| Verb's accusative share | Verbs | `obj` pairs | Examples |
|---|---|---|---|
| >= 95 %, >= 5 tokens | 1,582 | 40,680 | treffen, stellen, haben |
| 90 to 95 % | 48 | 565 | betragen, kommen, sterben, zerstören |
| 70 to 90 % | 31 | 175 | bleiben, fallen, vorwerfen |
| < 70 % | 6 | 55 | werden, gelingen, heißen, motivieren |
| < 5 tokens | 876 | 1,771 | impfen, sinken, besiedeln |

At 95 % the good and bad verbs separate almost cleanly; 94.1 % of the object
pairs remain, 93.8 % (40,566) after a check of the shown phrase's own form (*dieser
Film entstehen*; the real rule must not count *unser Team*, as this probe did).
In 100 random marked object pairs Claude doubts 3 (*Frauen gehen, S sperren,
welche Themen beschäftigen*). Not a gate, and close enough to the bar that the
gate below is needed.

**Dative group:** all 953 pairs are datives by #107 (98 of 100 in its sample).

**Coverage:** 70,226 of the 77,467 object, dative and prepositional pairs
(91 %). The fixed phrases learners ask about most are thin: *in Kraft treten*
and *in Anspruch nehmen* get no mark.

## Approaches

1. **The parser's case, by majority.** Simplest. Guesses on bare nouns: *in
   Kraft treten* came out dative 1,189 to 406 and is accusative. Rejected.
2. **Rules in the app, from the shown phrase.** No lab change, and enough for
   one-case prepositions. But *den* needs the number, agreement over all uses
   needs counts, and the object rule needs tokens. All are only in the lab.
3. **The lab decides from written forms, the app shows it (recommended).** One
   optional value per pair. Cost: an export and a nullable column.
4. **A reviewed list, as in A and B.** Right, but 70,000 lines cannot be read.
   It would fit only a short list of bare fixed phrases (see Open question).

## Design

### 1. collocation-lab: `src/colloc/phrase_case.py`, used by `export.py`

`Akkusativ`, `Dativ` or empty, per exported pair, after the phrase is chosen:

- **`dat`:** Dativ.
- **`obl`, one-case preposition:** the fixed case, if the phrase starts with the
  preposition or its fusion (*zum, beim, fürs*) and its determiner does not
  contradict it. The set is the one of #99 and #106 (*ab, bis, entlang* stay
  out).
- **`obl`, two-way:** the table above, counted over all uses of the pair with a
  visible form. A determiner that is not in the list gives no evidence.
- **`obj`:** Akkusativ if the verb (with or without "sich" as its own lemma) has
  >= 5 masculine singular active objects with a determiner and >= 95 % of them in
  -en, and the phrase's own determiner cannot be a nominative masculine or a
  dative (*dieser, der, dem*; *unser* and *euer* are fine). "Masculine" means
  *der* in the exported genders.
- **`nsubj` and everything else:** empty.

No re-parse, reload, rebuild or rescoring: the occurrences are read as they are.
The file gets a tenth column, `phrase_case`. Columns 1 to 9 must be byte-identical
to `export-dative3`; that is the guard.

### 2. App data

Migration `026_add_phrase_case.sql`: a nullable `phrase_case` text column with a
CHECK on the two values. A column and not a table, like #102's two: it describes
the stored phrase and is meaningless without it. Adding a nullable column does
not rewrite `lab_verb_pairs`. The parser accepts 10 columns; 9-column files load
with no case, so the way back works with the new loader.

### 3. Backend and types

`VerbNounPair.phraseCase?: 'Akkusativ' | 'Dativ' | null`, read with the pair.
Optional, as in #94. Passive-agent phrases (#95) keep it: *von einer Kugel
getroffen werden* is Dativ. No change to ranking, filter, chips or check.

### 4. Frontend

Only in the open partner, after its phrase, with the abbreviation of the
Rektion line (same element, same explanation on hover or tap):

    auf die Frage antworten   auf + Akk.   [speaker]
    den Menschen helfen       Dat.         [speaker]
    eine Entscheidung treffen Akk.         [speaker]
    in Kraft treten                        [speaker]

Not on chips: a page shows up to 40, and the mark would be on most of them. The
spoken text does not change. No new colour or component.

## Tests

- **Lab:** each row of the tables; *den* singular and plural; fusions; *ihrer,
  einem, keine*; *unser* neuter; *dieser* masculine; thin, mixed and
  contradicting pairs; a bare noun; a verb on each side of the 95 % cut and with
  4 tokens; *sich* as its own verb; the preposition missing from the phrase.
- **App:** parser with 9 and 10 columns and a bad value; `dbtest` for the column
  and the query; frontend label for both cases, with and without preposition,
  and none.

## Acceptance

1. **Gate (yours), before anything is in the app:** 200 marked pairs with one
   sentence each, seed 108: 60 object, 60 two-way with article, 40 two-way bare,
   20 one-case, 20 dative. Each class must reach 95 %. A class below that ships
   without marks.
2. Columns 1 to 9 identical; pair, example and gender counts unchanged.
3. The 20 headwords of #107: only the mark is new. *treffen + Entscheidung* Akk.,
   *Frage* + *nachgehen* Dat., *antworten auf* Akk., *Schule* + *gehen in* Akk.,
   *Antworten bleiben* none, *in Kraft treten* none.
4. Every check answer is equal before and after (the column is not read there),
   **including inflected forms**, which #107's comparison missed.
5. Same query plans; all suites; screenshots at 360 and 1280 px, light and dark.

## Risks and limits

- **The examples may show another case** than the phrase (*ins Netz stellen* 52
  Akk., 8 Dat.). The mark belongs to the phrase. The gate reads the sentence.
- **A noun in a verb's object group can still be a subject** (*Frauen gehen*):
  the rule judges the verb, not the pair.
- **A two-way phrase may be an adjunct** (*in der Küche verwenden*). Its case is
  right, but it is not governed by the verb. The mark does not claim that.
- **About 9 % show nothing**, and a learner cannot tell "no data" from "no case".
- **Deploy order:** migrate, rebuild, load. The old loader rejects 10 columns.

## Open question

**Bare fixed phrases** (*in Kraft treten, in Anspruch nehmen*) are where a
learner most needs the case and where the corpus cannot show it. I propose to
leave them out here and, if you miss them, add a short reviewed list later as in
A. Including it now means more reading for you.

## Left to the builder

Function names, the exact determiner pattern, SQL or Python for the counting.

## Work order (if approved)

Lab branch off main (`18013da`), then gate 1, then this branch, then decision
#108. Deploy only when asked.
