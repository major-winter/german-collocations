# Wortfamilie: the compounds of a noun on its word page

Status: draft for approval
Date: 2026-11-29
Mode: propose (product-builder). Not built.

## Why

A German noun page answers "what goes with *Vertrag*": verbs, prepositions,
adjectives, forms. It does not show the most productive thing a German noun
does, which is to head compounds: *Koalitionsvertrag, Tarifvertrag,
Arbeitsvertrag, Kaufvertrag*. Compounding is the main way a learner's
vocabulary grows (A2 to B2): seeing *-vertrag*, *-zeit*, *-haus* as a family
is how a learner guesses *Pachtvertrag* without a dictionary, and the
compounds are the words they meet in news text next. Every noun page can have
the row, so it is the one remaining data increment that pays on many lookups,
not on a few verbs.

Why it ranks first among the free candidates (see `docs/roadmap.md`):

- "Check results lead somewhere" is mostly shipped: suggestions are links
  that run their own check (B3, #98). Only the wording for a mistyped verb is
  left, an S polish.
- The per-word page title is shipped (`Word.tsx` sets `<word> – Wortnetz`).
- "Feste Wendungen" is the next candidate, but its top band is only 65 % clean
  without a hand-made stop-list of time, unit and place nouns.
- Compounds need no stop-list, no hand list and no lab change, and measure
  about 95 % clean (below).

Evidence: the corpus-opportunities report (branch
`docs-feature-corpus-opportunities-2026-11-29`, candidate 4) measured the
rule on 25 heads; this spec re-measured it on the dev database on
2026-11-29.

## Goals

- A "Zusammensetzungen" section on a noun page: the most frequent compounds
  ending in the headword, each a link to its own word page, the headword part
  visible inside it (*Miet*<i>vertrag</i>).
- An offline-derived, additive table `noun_compounds`, one indexed read per
  page.
- No new extraction from the corpus: derived from `lemmas`,
  `lemma_dominant_pos`, `lemma_frequency`, already loaded.

## Non-goals

- Leading-part families (*Vertrag-* as *Vertragsabschluss*): not probed; a
  later increment if this one is used.
- Verb and adjective word families, derivations (*Entscheidung* from
  *entscheiden*).
- Splitting the compound a learner searches ("Kauf + Vertrag" on the
  *Kaufvertrag* page). Possible later from the same table.
- Glosses or translations. The app has none.
- Any hand list of false compounds. The rule decides; the residue is named
  below and accepted.

## Anti-goals

- Do not run the suffix match per request (a sequential scan of 570k lemmas).
- Compounds are links to pages, not partners: no weight sizes, no chips that
  open examples, nothing that looks like a collocation score. The frequency
  only orders the row and is not shown (CLAUDE.md: never merge rankings).
- No browser storage, no cookies (#71, #72). Datenschutz unchanged.

## Approaches

1. **Per-request suffix query** (`lemma LIKE '%vertrag'` plus the prefix test
   in SQL). Rejected: a sequential scan and a join per page view.
2. **Offline table derived from the dev database, loaded like #101
   (recommended).** A script on the laptop runs the rule and writes
   `data/noun_compounds.tsv`; a loader reads it into `noun_compounds`.
   Reviewable, repeatable, the same deploy path as `noun_forms`; the VM never
   runs the heavy query.
3. **The same `INSERT ... SELECT` as a migration on the VM.** It took 0.5 s on
   dev, so it would fit, but a migration that needs loaded data breaks a fresh
   database and hides the rule from review. Rejected.

## Design

### The rule (constants named in the export module)

A noun lemma C is a compound of head H when all of these hold:

- C and H have dominant POS NOUN with share >= 0.5.
- C ends with H lower-cased (`Mietvertrag` ends with `vertrag`) and is longer.
- The prefix P left after removing the head, minus one optional Fugen element
  (`s`, `n`, `e`, `en`, `es`, `er`), is, capitalised, a noun lemma of
  frequency >= `MIN_PREFIX_FREQ` = 10 and at least 3 letters.
- C has frequency >= `MIN_COMPOUND_FREQ` = 15; H has frequency >=
  `MIN_HEAD_FREQ` = 50 and at least 4 letters.
- C exists in `words`, so the link never lands on "Keine Ergebnisse". Rows
  that fail are dropped and counted in the manifest.

The prefix-must-be-a-noun test removes *Kontrolle* under *Rolle*, *Nachfrage*
under *Frage*, *Mithilfe* under *Hilfe*: the naive suffix match was 30 %
false.

### Measured today (dev database, the rule above)

- 6,101 rows, 1,623 heads, 6,032 distinct compounds. 628 heads have three or
  more compounds; heads with frequency >= 500 carry 4,364 rows. Under 1 MB.
  Derivation 0.5 s with temp tables.
- Per head, count and first compounds by frequency: *Vertrag* 10
  (Koalitionsvertrag 458, Tarifvertrag 61, Arbeitsvertrag 45, Friedensvertrag
  37, Kaufvertrag 33, Staatsvertrag 33); *Entscheidung* 5 (Personal-, Zins-,
  Wahl-, Gerichts-, Investitionsentscheidung); *Rolle* 9 (Hauptrolle 254,
  Schlüsselrolle 75, Führungsrolle 61, Opferrolle 18); *Chance* 7 (Torchance
  78, Gewinnchance 15); *Recht* 24 (Menschenrecht 269, Grundrecht 120,
  Wahlrecht 78, Urheberrecht 32); *Preis* 22; *Zeit* 59; *Haus* 57; *Spiel*
  46; *Arbeit* 36; *Plan* 19; *Wahl* 17; *Hilfe* 16; *Geld* 13; *Kosten* 7;
  *Lösung* 6; *Problem* 5; *Frage* 4; *Schaden* 3; *Angst* 1.
- No row at all for *Kritik*, *Meinung*, *Antwort* (their compounds are rarer
  than 15): the section is then absent.
- **Spot-check, 22 heads read in full** (the list above): about 95 % of the
  listed compounds are true compounds of the head. False ones seen: *Hochzeit*
  under *Zeit* (prefix *Hoch*), *Auswahl* under *Wahl* (prefix *Aus*),
  *Wildeshaus* (a town). Rare but real: *Bauhaus*, *Gotteshaus*, *Rathaus*
  (kept). Residue about 1 in 20, accepted and named here.

The builder repeats this on the final table for 20 heads (including
*Entscheidung, Frage, Kritik, Vertrag, Rolle*) and puts the clean share in the
decision. If it is under 90 %, the numbers go to the user and the constants
stay as approved.

### Schema (migration 023, additive; the next free number at build time)

```sql
CREATE TABLE noun_compounds (
    head      text    NOT NULL,   -- lemma, like noun_forms.noun: "Vertrag"
    compound  text    NOT NULL,   -- lemma: "Mietvertrag"
    frequency integer NOT NULL,   -- corpus count of the compound lemma
    PRIMARY KEY (head, compound)
);
CREATE INDEX noun_compounds_head_freq ON noun_compounds (head, frequency DESC);
```

Keyed by lemma text like `noun_forms` and `lab_noun_genders` (#69, #101): no
foreign keys into the 570k-row `lemmas`.

### Export and loader

- `database/scripts/export-noun-compounds.ts` (service
  `export-noun-compounds`, `profiles: ['manual']`, in **both** compose files,
  checked one by one with `config --services`) runs the rule as one SQL
  statement against the dev database and writes `data/noun_compounds.tsv`
  and a `.manifest` (row count, constants, dropped count, date), as the lab
  export does. No Python: the rule needs no tagger and no Wiktionary.
- `database/scripts/load-noun-compounds.ts` with a parse module
  `nounCompoundsTsv.ts`: one transaction, `DELETE` then insert, refuse an
  empty file or over 1 % malformed lines (the #94 and #101 pattern), service
  `load-noun-compounds` in both compose files.
- The Fugen and prefix rule also exists as a pure function with unit tests on
  fixtures, so the SQL and the function can be compared on the measured
  heads.

### API

`CollocationResponse.compounds?: { lemma: string; frequency: number }[] | null`
beside `nounForms` (#101): optional in the type, always sent. Only on a noun
page, keyed by the lab lemma that matched. `CollocationStore.findCompounds(
lemma, limit)` is one `SELECT compound, frequency FROM noun_compounds WHERE
head = $1 ORDER BY frequency DESC, compound LIMIT $2` with `COMPOUND_LIMIT` =
24 (a *Zeit* page gets 24 of 59). Fewer than `MIN_SHOWN` = 3 rows, or the
table empty or not loaded: `null`, no section. The builder runs `EXPLAIN
(ANALYZE, BUFFERS)` and records it (CLAUDE.md); expected under 1 ms.

### Frontend

- A section "Zusammensetzungen" after the verb-noun and adjective groups, an
  `h2` in the tracked-caps label of the other relations (#103) with a count;
  the builder adds it to the jump strip if the strip lists every section.
- The compounds as plain links in the Plakat cloud style (the component of the
  not-found "Meinten Sie:" cloud), one size, the head part in the page's
  italic highlight and the prefix in ink. The split is computed on the client
  (`compound.slice(0, -lemma.length)`), a pure function in
  `lib/compoundParts.ts` with tests.
- 12 shown; the rest in a real `<details>` ("12 weitere anzeigen", the #98
  pattern). Each link at least 44 px high below 768 px (#103).
- One muted line under the label, German, the app's tone, e.g. "Wörter, die auf
  *Vertrag* enden." (wording left to the builder).
- No section on a verb, an adjective, an unknown word, or a noun without
  enough rows.

### Impressum and Datenschutz

Only data the app already holds is used and nothing new is stored per
visitor. The builder reads both pages and changes neither unless a sentence
becomes wrong.

## Tests

- Unit (`npm test`): the compound rule (Fugen-s *Arbeitsvertrag*, Fugen-en,
  *Kontrolle* rejected, prefix too short, head too rare, *Hochzeit* accepted
  and commented); `nounCompoundsTsv` parse (malformed line, empty file);
  `compoundParts`.
- Database (`*.dbtest.ts`): migration; the loader replaces rows;
  `findCompounds` orders and limits; a noun without rows gives `null`.
- Service test: `compounds` only on a noun page.
- Frontend: `npm run lint -w frontend`, `npm run build -w frontend`, bundle
  size before and after in the decision.
- `curl` against the dev stack: *Vertrag*, *Zeit*, *Angst* (one row, so no
  section), *Kritik* (none), *treffen* (verb: no field).
- Resolution check over the table: every compound has a `words` row.
- ui-ux-designer screenshots at phone and desktop width before the report.

## Deploy notes

- Migration 023 with the normal migrate service.
- Copy `data/noun_compounds.tsv` and `data/noun_compounds.manifest` (about
  0.2 MB) to the VM; the report gives their checksums.
- Order: migrate, copy files, `load-noun-compounds`, rebuild and restart
  backend and frontend (CLAUDE.md failure class 1; verify with `docker inspect
  ... StartedAt`), then check *Vertrag* and *Angst* live.
- Rollback: the field is optional; an emptied table makes the section vanish.

## Questions for the user

1. Compound floor 15 gives *Entscheidung* only 5 compounds; 10 gives more and
   more noise. Approve 15, or let the builder measure 10 and 8 on the same 20
   heads first?
2. Show the section from 3 compounds (recommended: 628 of 1,623 heads) or
   from 1? A row of one reads as a mistake.
3. Hide the compound frequency (recommended) or show "458 Treffer"?

## Left to the builder

The wording of the line under the label; whether the section joins the jump
strip; the shape of the export SQL (the measured version joins
`generate_series` split positions to the noun set); the size of the fold; the
final spot-check table.
