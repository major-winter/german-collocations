# Verb page data quality: verb forms, passive phrases, example guard, senses (design)

Status: draft for approval
Date: 2026-11-28
Source: the ui-ux-designer audit of `/wort/treffen`
(`docs/superpowers/specs/2026-11-28-frontend-ui-audit-treffen.md`, defect 1
and "Candidates for the product-builder"). No decision numbers are used here;
the builder logs them when each part is approved.

## Why

On `/wort/treffen` a learner sees "von einer Kugel treffen" (not German to
copy), "Der neue Stürmer ..." under *der Sturm*, no *trifft / traf /
getroffen*, and four senses of the verb mixed in one list. The audit sent four
candidates. This document checks each against the dev database (3,543 lab
verbs, 105,625 pairs, 314,305 example rows), says which are real and how
common, ranks them, and designs the ones worth building.

## Verification (dev database, 2026-11-28)

| # | Candidate | Real? | How common |
|---|---|---|---|
| 1 | Passive/agent phrases | Yes | See below: 207 of 2,448 `von`/`durch` obl pairs (8%) have only passive examples. 104 entries in verbs' top-10 obl lists, on 75 of 1,940 verbs with obl pairs. Concentrated on common transitive verbs (*zerstören, verletzen, festnehmen, besetzen, erfassen, aufnehmen, nominieren*). |
| 2 | Example from another lemma | Yes, but rare | Nothing reliable to detect it with except a closed list (below). 36 example rows for *Sturm/Stürmer*, 30 for *Jann/Jänner*; the top of the -er list shows no other wrong noun. Under 0.03% of examples. |
| 3 | Labelled verb forms | Yes, a gap, not a defect | Every verb page. Corpus forms exist (`word_lemmas`: *treffen* has trifft 1603, getroffen 1273, traf 1174, trafen 461) but carry no label. |
| 4 | Sense per pair | Yes | Polysemy is the norm for the verbs learners meet first: 641 verbs have 30+ pairs; the top are *haben* (2,339), *kommen, stehen, werden, erhalten, liegen, finden, führen, geben, machen* (1,007). *stellen* mixes "einen Antrag stellen" (7,939), "Fragen stellen", "die Weichen stellen". |

### 1. Passive phrases, in detail

A pair is "passive-only" when its prep is `von` or `durch` and all its 2-3
stored examples contain *wurde/wurden/worden* with the verb surface as a
participle. Spot-check of the highest-ranked hits (pair_freq >= 15, 3
examples): *durch einen Brand zerstören* (874), *von Truppen besetzen*,
*durch Schüsse verletzen*, *von der Polizei festnehmen*, *von einem Zug
erfassen*, *von einem Gericht verurteilen*, *von einer Kugel treffen*. All are
passive agents; the learner-correct phrase is "... zerstört werden". One false
positive class: idioms (*vom Stapel lassen*, *vom Stapel gelassen wurde*),
which are also passive in the corpus and still better as "vom Stapel gelassen
werden". Not passive and not touched: *auf den FC*, *in der Minute* (a
different problem, a fragment, left to the lab).

### 2. Example from another lemma, in detail

Checked three rules on the 314k rows:

- Surface does not contain the lemma stem: 204 pairs flagged, but nearly all are
  abbreviations (*Dr., Prof., Nr.*) or the next defect.
- Surface's dominant lemma (from the app's spaCy `word_dominant_lemma`) differs
  from the pair's noun: flags 13,801 examples (4%), almost all false positives
  (*Eltern/Elter, Beamten, Mannschaften*). The spaCy lemmas are exactly what #60
  moved away from. **Rejected.**
- Umlaut plural in *-er* (*Stürmer* from *Sturm*) is valid only for a closed
  class of nouns (*Haus, Buch, Land, Mann, Wort, Blatt, Rad, Amt, Gut ...*,
  compounds included). On the 1,815 rows with that shape, all but a handful are
  valid; the exceptions are *Sturm/Stürmer* (36) and *Jann/Jänner* (30).

Conclusion: real, but a few dozen examples. The closed-list rule is the only
cheap and precise one, and it also fixes the *treffen* case on the audit's page.
Not worth its own increment; bundle into part B as one small function.

Larger finding while checking: pairs keyed to the noun lemma **`schliessen`**
(a lab lemmatisation error for *Schloss*): 68 pairs (20 nsubj, 31 obj, 17 obl),
whose phrase reads "das Schloss" but whose partner is `schliessen`, so verb
pages build the chip from the wrong lemma and a *Schloss* noun page does not find
them. Also *Doktor/Professor* with surface *Dr./Prof.* (162 pairs on
Doktor, Professor, Nummer). These belong to the sister repo's export
(`collocation-lab`), not this one; recorded here as a question to the user.

### 4. Senses, in detail

`treffen` mixes four senses (audit table). The lab export has no sense. A
learner-visible solution needs labels from somewhere: a hand-curated file, an
offline LLM pass (the roadmap's unbuilt idea), or clustering of noun
embeddings. All three are new work with a quality risk and, for a curated file,
an upkeep cost; none is a data bug. Ranked last.

## Ranking (daily value per unit of work)

1. **A. Labelled verb forms** (candidate 3). Every verb lookup; the irregular
   forms are what A2-B1 learners need first; the audit's Formenzeile needs it.
   Size **M** (offline script, one table, one port call, a field).
2. **B. Passive phrases and the example guard** (candidates 1, 2, plus a
   `reflexive` flag). Fixes a trust problem on 75 verbs, many common; no
   migration. Size **S-M**.
3. **C. Senses** (candidate 4). Highest ceiling, most work, quality risk.
   Size **L**. Not designed beyond the options below; needs a decision on
   the source of labels.

A and B are independent and ship separately. Neither is gated by #71.

## Goals

- A learner opening a verb page sees *er trifft, er traf, hat getroffen* under
  the headword.
- A pair whose corpus examples are all passive reads as a passive phrase
  (*von einer Kugel getroffen werden*).
- An example shows the pair's own noun, not a lookalike (*Stürmer* under
  *Sturm*).

## Non-goals

- A full conjugation table, moods, or noun declension.
- Detecting passive for `sein`-Passiv, `man`, or non-`von/durch` agents.
- Re-lemmatising in this repo (the lab owns lemmas; see `schliessen` above).
- Sense labels (part C is not built here).

## Anti-goals

- No runtime call to an outside service (#72), no tracking, no storage in the
  browser.
- No `ALTER TABLE` on `words` or the lab tables (additive only).
- Nothing that merges logDice and LL rankings.

## A. Labelled verb forms

### Approaches

1. **Derive labels from corpus forms** (`word_lemmas` plus endings). Free, no
   new source. Reject: ending rules cannot tell *geht* (3sg) from *gehst*, the
   preterite of strong verbs, or the participle of prefixed verbs
   (*verstanden*), and `word_lemmas` is the spaCy table #60 distrusts.
2. **Frontend only, attested forms** (audit move 1). No labels, 0 KB, but it
   cannot say which form is which.
3. **Offline table from Wiktionary (kaikki.org JSONL extract)**, loaded like the
   other TSVs. Recommended. Accurate for irregular verbs, covers separable
   verbs (*fängt an, fing an, angefangen*) and the auxiliary (*hat/ist*).

Recommend 3. Wiktionary text is CC BY-SA; the Impressum or a "Quellen" line must
name it (a learner-facing German sentence, same increment). The builder must
confirm the extract's form tags (third person singular present, preterite,
past participle, auxiliary) and the licence text before relying on it; the
search for this design did not find the tag names documented. Fallback if the
extract is unusable: curate the roughly 300 irregular verbs by hand and show
no line for the rest.

### Design

Migration `020_add_verb_forms.sql` (next free number at the time of writing;
check):

```sql
CREATE TABLE verb_forms (
  verb text PRIMARY KEY,          -- lab lemma without "sich ", as lab_verb_pairs.verb
  praesens text NOT NULL,         -- "trifft", "fängt an"
  praeteritum text NOT NULL,      -- "traf", "fing an"
  partizip text NOT NULL,         -- "getroffen", "angefangen"
  hilfsverb text NOT NULL CHECK (hilfsverb IN ('haben','sein','beide'))
);
```

About 3.5k rows, under 0.5 MB. Loader `database/scripts/load-verb-forms.ts`
(replace in one transaction, same shape as `load-lab-verb-pairs.ts`) reading
`verb_forms.tsv`. The extraction runs offline (Python or Node, on the
laptop), never on the VM, and is committed as a script under `tools/`, with
its README, like `tools/pos-tagging/`. Coverage of the lab's 3,543 verbs is
reported by the loader (rows, verbs without forms).

API (`types/src/index.ts`, additive):

```ts
export interface VerbForms {
  praesens: string;     // "trifft" (er/sie/es)
  praeteritum: string;  // "traf"
  partizip: string;     // "getroffen"
  hilfsverb: 'haben' | 'sein' | 'beide';
}
export interface VerbNounPairs { /* ... */ forms: VerbForms | null } // verb side only
```

`CollocationStore` gains `findVerbForms(lemma: string): Promise<VerbForms | null>`
(one primary-key lookup, after the lab-pair lookup resolved `lemma`;
`sich`-prefix stripped). `LookupCollocationsService.#findLabVerbPairs` fills
`forms` when `side === 'verb'`. Cost: one indexed row per verb page, no
measurable change. The frontend (separate, UI audit move 1) renders "er trifft
· er traf · hat getroffen"; this spec delivers the field.

### Spot-check before shipping (compare to a grammar source)

*treffen, stellen, machen, gehen, fahren* (sein), *anfangen* (separable),
*verstehen* (prefix, no *ge-*), *sich befinden*, *werden* (worden/geworden),
*haben*, *sein*, *bleiben*, *denken, bringen* (mixed), *laufen, kommen,
nehmen, geben, wissen, können*. Compare 20 rows by eye; an `hilfsverb` of
`beide` (*fahren, schwimmen*) is correct, not an error.

### Tests

- Unit: the TSV parser (`database/src/verbFormsTsv.ts`, like
  `labVerbPairsTsv.ts`): good line, short line, bad auxiliary.
- DB test (`lookupCollocations.dbtest.ts`): verb page returns `forms`; a noun
  page returns none; a verb without a row returns `null`; a reflexive verb
  (*sich befinden*) resolves via the stripped lemma.
- Loader report test for coverage.

Size **M**. Deploy: migration, load once (`profiles: manual`), rebuild
backend and frontend, restart (`up -d`, CLAUDE.md failure class 1).

## B. Passive phrases, reflexive flag, example guard

### Approaches

1. **Detect in the lab export** (flag per pair). Best data, but needs a
   collocation-lab change and a re-export, and the lab owns lemmas; larger.
2. **A new table of per-pair flags computed once from the examples** by a
   script. Fast reads but a second source of truth to keep in step with every
   load.
3. **Pure domain function at lookup time** over the pair's already loaded
   examples. No migration, no storage, no loader change, testable like
   `verbNounPhrases.ts`. Recommended: the examples are in memory in
   `toVerbNounPairs` already, and the rule is three lines.

### Design (approach 3)

`backend/src/domain/voice.ts`:

```ts
/** Passive-only: prep von/durch, >= 2 examples, every one has a werden
 *  auxiliary and a verb surface that is not the lemma. */
export function isPassiveAgent(prep: string, verb: string, examples: Example[]): boolean
/** Most common verb surface among the examples, lower-cased ("getroffen"). */
export function participleOf(examples: Example[]): string
```

`phraseOf` (`verbNounPhrases.ts`) takes an optional participle: passive
phrase = `${phraseNoun} ${participle} werden` ("von einer Kugel getroffen
werden"). Reflexive verbs are never marked passive. The chip text is
unchanged on verb pages ("von einer Kugel") and the noun-page chip keeps its
ellipsis ("von … getroffen werden").

Example highlighting: the passive example's verb surface (*getroffen*) is
already what `verbSurface` holds, so highlighting is unchanged.

API additions on `VerbNounPair` (both optional-safe, default false):

```ts
voice: 'active' | 'passive';  // 'passive' only for the rule above
reflexive: boolean;           // lab verb starts with "sich "; frees the UI from parsing "(sich)" out of chip text
```

Frontend (separate): `reflexive` allows the audit's move 3 (split "sich
treffen") and the muted "sich" without string parsing; `voice` lets the reading
panel show a small "Passiv" label if wanted.

Example guard (candidate 2): in `toVerbNounPairs`, order a pair's examples by
`(isOwnForm(noun, nounSurface) ? 0 : 1, rank)`. `isOwnForm` is true when the
surface equals the noun, starts with it (case-sensitive: suffixes *-e, -en,
-n, -s, -es, -er* are all prefix-preserving), or, for umlaut plurals, folds
to it and the noun is on the closed *-er* list (a ~40-word constant, compounds
by suffix match: *Haus, Buch, Land, Mann, Wort, Blatt, Rad, Amt, Gut, Tuch,
Dach, Fach, Glas, Grab, Gras, Holz, Horn, Kind, Lamm, Loch, Tal, Volk,
Wald, Band, Bild, Ei, Geld, Gehalt, Geist, Gott, Nest, Dorf*). The rule only
reorders; it never drops, so a pair with no good example still shows its
rank-1. Demoted examples are not hidden, just last of three; the reading panel
shows the first.

### Spot-check

Same 20 headwords as the earlier lab spot-check (*Entscheidung, Frage,
treffen, stellen, machen, Sturm, Kugel, Brand, Polizei, verletzen, zerstören,
festnehmen, besetzen, haben, geben, Schloss, Doktor, Gott, Nagel, Bus*):
list each page's first-open sentence before and after, and every pair whose
phrase becomes passive. Expect: *treffen* obl *von einer Kugel*, *von Schüssen*
and *vom Blitz* become passive; *in Schwarze, am Kopf, ins Tor* stay;
*Sturm* shows "Neben Jamaika traf der Sturm Kuba ..." first; *Gott/Götter*
and *Nagel/Nägel* are unchanged for the learner (valid forms are not demoted;
the closed list holds *Gott*).

### Tests

- `voice.test.ts`: *von einer Kugel* (3 passive examples) passive; one active
  example, so active; `durch` with 2 examples; a pair with one example is not
  passive; a reflexive verb is never passive; the verb surface equal to the
  lemma (infinitive in "wird ... treffen") does not count.
- `verbNounPhrases.test.ts`: the passive phrase, the noun-page chip.
- `ownForm.test.ts`: Sturm/Stürmer rejected; Haus/Häuser, Krankenhaus/Krankenhäuser,
  Eltern/Elter, Bus/Busse, Nagel/Nägel accepted; stable order for ties.
- DB test: *treffen*'s *von einer Kugel* returns `voice: 'passive'` and the
  phrase; *Sturm* first example contains *Sturm*.

Size **S-M**. No migration. Deploy: rebuild backend and frontend; nothing to
load.

## C. Senses (not designed, options for a later decision)

Options: (a) a curated TSV `lab_pair_senses (relation, verb, prep, noun,
sense)` for the top ~40 verbs by pair count (about 1,200 labels; stable keys,
so labels survive reloads); (b) an offline LLM labelling pass reviewed by
hand; (c) clustering. Any option adds a table and a `sense: string | null` on
`VerbNounPair`, shown as sublabels inside the group card (the audit's move 3
markup). Needs the user to choose the source and the verbs. Do part A and B
first; B's `reflexive` flag already gives the one split the data allows.

## Open points for the user

1. A: is Wiktionary (CC BY-SA, attribution on the Impressum/Quellen) an
   acceptable source, or hand-curate the irregular verbs?
2. B: change the phrase text for passive pairs ("... getroffen werden"), or
   keep the phrase and add a "Passiv" label only?
3. The `schliessen`/*Dr.*/*Prof.* export defects: fix in `collocation-lab` and
   re-export (affects 68 + 162 pairs), or ignore?
4. C: which source of senses, and which verbs first?

## Left to the builder

- The exact `werden` forms and edge rules in `isPassiveAgent` (tested above).
- Whether `participleOf` should read the most common surface or a surface
  that also appears as a participle in `verb_forms` (A's partizip) when A has
  shipped.
- Exact migration number and the extract script's language.
- The German wording of the attribution line.
