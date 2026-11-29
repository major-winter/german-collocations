# Prepositions of nouns and adjectives: "Mit Präposition: vor + Dat."

Status: draft for approval. Not built.
Date: 2026-11-29
Increment A of three: A = this, B = dative objects, C = case on phrases.
B and C get their own specs.

## Why

*Angst vor + Dat.*, *Interesse an + Dat.*, *stolz auf + Akk.*: which
preposition a noun or adjective takes, and in which case, is hard to guess
from another language. Verb pages answer it since #99. Noun and adjective
pages do not: *Angst* lists *vor* as an adjacent word without a case, and
*stolz* shows *darauf* under "Sonstige".

## What the user decided

- A ships before B and C, each on its own branch with its own decision.
- Quality bar: at least 85 % of shown prepositions right (the bar of #99) and
  at least 95 % of shown cases right. Below either, it does not ship.

Everything else here is a proposal.

## Goals

- The existing Rektion line of #99 on noun and adjective pages, at most two
  prepositions, no line when there is no reviewed one.
- No re-parse and no spaCy: counts come from the lab's CoNLL-U files on disk.
- No change to any ranking, to verb Rektion, or to the lab database.

## Non-goals

- Participial adjectives (*interessiert an*, *verheiratet mit*): Stanza gives
  them verb lemmas. A known gap, for a later increment.
- *dass*/*zu* complements, examples for the line, the check (#76).
- Verb pages; replacing `verb_prepositions`.

## Anti-goals

- Never guess a case: a wrong one teaches the error this should prevent.
- Never count case on a noun without a visible article. The parser guesses
  there: *in Kraft treten* comes out 1,189 Dativ to 406 Akkusativ.
- No unreviewed line reaches a page.

## Evidence (2026-11-29, 3M sentences, read-only probes)

Counts are of prepositional phrases attached to the head. Share = part of the
head's attached phrases; use = part of all uses of the head.

| Head | Preposition | Count | Share | Use |
|---|---|---|---|---|
| Angst | vor | 832 | 80 % | 25 % |
| Interesse | an | 1,950 | 64 % | 22 % |
| Anspruch | auf | 1,507 | 72 % | 27 % |
| Entscheidung | über | 528 | 26 % | 6 % |
| Frage | nach | 814 | 16 % | 4 % |
| stolz | auf | 459 | 86 % | 29 % |
| abhängig | von | 1,731 | 90 % | 78 % |
| Jahr (wrong) | nach | 1,187 | 32 % | 1 % |

These are from the first probe, before boilerplate removal and the
noun-before-phrase condition below; later counts are slightly lower.

- **#99's thresholds (20 / 30 % / lift 3) do not transfer.** They keep *Jahr
  nach* and *Mensch mit*, and lose *Entscheidung über* and *Frage nach*.
- **A rule alone misses the bar for nouns.** The rule below gives 1,090 noun
  lines on 1,006 nouns and 108 adjective lines on 107 adjectives, plus 29 and
  3 second lines. Read by one reader (Claude), a fresh random sample of 100
  noun lines was about 81 % right (wrong: *Fahrplanwechsel an, Gasthaus zu,
  Lastwagen mit, Achte auf*); adjectives about 88 % (wrong: *schade für, fehl
  an, willkommen auf*). The sample was drawn after the rule was set.
- About 1,230 lines can all be read, so they are.
- The app tags *stolz, wichtig, zufrieden, abhängig* and the other checked
  adjectives ADV (#79), so the page's word class cannot pick them out.

## Approaches

1. **Query-time rule, like #99.** Raw counts on the VM, the rule in
   `domain/`. Consistent with #99, but 81 % on nouns misses the bar, and a
   deny-list of some 200 entries would sit in code.
2. **Offline rule plus a reviewed list (recommended).** The rule proposes on
   the laptop, every proposal gets `keep` or `drop` in a committed file, and
   only kept lines are loaded. About 1,000 rows on the VM, one primary-key
   read, and the review is diffable. Costs an hour or two of reading, and
   again for new candidates after a corpus change.
3. **A hand-written list, no corpus.** Cleanest data, but the source has a
   licence or is memory, and coverage is arbitrary. Rejected.

## Design

### 1. Counts (collocation-lab)

`colloc export-government --out <dir> <conllu>...` streams the files, needs no
database, and writes `head_prepositions.tsv` (no header, sorted):

    word_class  head  prep  count  acc  dat  head_uses  head_pps  prep_pps  class_pps

- `word_class` is `noun` (UPOS NOUN) or `adjective` (UPOS ADJ). Noun lemmas
  keep their case, adjective lemmas are lower-cased.
- An attachment is a NOUN, PROPN or PRON whose head is such a word and which
  has a `case` dependent with UPOS ADP. `prep` is the first one's lemma,
  lower-cased. For a noun head the phrase must follow the head.
- `acc` and `dat` count only attachments with a visible article: a `det` or
  `det:poss` dependent, or a fused preposition (*zur*).
- `head_uses` counts every occurrence of the head, `head_pps` its attachments,
  `prep_pps` the preposition's attachments over all heads of the class,
  `class_pps` all attachments of the class. All are taken before the cut-off.
- Cut-off `count >= 20`: about 10,100 noun and 1,630 adjective rows.
- The lab's own cleaning applies: web boilerplate is skipped
  (`is_boilerplate`; the file's genre is passed as `--genre`, so one run per
  genre would split the counts; therefore a file argument is
  `genre:path`), and an old-spelling lemma takes *ss* when the corpus writes
  it so more often. `modernize_spelling` is SQL over `occurrences`, so its rule
  is restated in Python with a test on *Einfluß* and *Straße*.

### 2. Candidates and review (this repo, laptop only)

`database/src/wordPrepositions.ts` (pure, tested) holds the rule, and
`scripts/export-word-prepositions.ts` reads `data/head_prepositions.tsv` and
the dev database's lemmas. Constants are named in the module:

- **Head:** a corpus lemma with frequency >= 20. A noun's dominant class is
  NOUN; an adjective's is ADJ or ADV, and it is letters only.
- **First line:** count >= 20, use >= 5 %, share >= 15 %, lift >= 3, where
  lift is share / (prep_pps / class_pps), cross-multiplied as in #99.
- **Second line:** use >= 3 %, share >= 10 %, lift >= 5, only for a head with
  exactly one first line. This gives *Frage nach* and *Freude über*.
- **Never:** the genitive prepositions of #99; *seit, ohne, bei, durch, neben,
  außer*; *in* unless its case is Akkusativ (*Einblick in*); any preposition
  outside the fixed-case and two-way sets of #99.
- **Never for nouns:** *von* (mostly stands for a genitive) and *aus* (origin:
  *Athlet aus*); *für* after an institution suffix (*Landesamt für*).
- **Case:** fixed by the preposition as in #99. For a two-way one, the case
  with >= 80 % of `acc + dat` when that sum is >= 3, else none.
- At most two per head, higher count first.

Its output is merged into `database/reviews/word_prepositions.tsv`, committed:

    verdict  word_class  head  prep  case  count

- A new candidate gets the verdict `?`; an existing `keep` or `drop` is never
  overwritten; a candidate whose case changed goes back to `?`; one the rule no
  longer proposes is removed and printed.
- Review standard: **keep** when a learner's dictionary would list the
  preposition with the word, in a sense a learner meets (*Angst vor, Kritik
  an, zuständig für*). **drop** places, dates, events, institutions, *X mit* as
  an attribute (*Lastwagen mit*), and loose *zu* = "about" (*Anhang zu*).
  *zwischen* is kept only where the noun is relational (*Kompromiss
  zwischen*). When in doubt, drop.
- A wrong case is corrected in the file only by dropping the line. The file
  records verdicts, it is not a second data source.

### 3. Table and loader

Migration `024_add_word_prepositions.sql`:

    CREATE TABLE word_prepositions (
        word_class text NOT NULL CHECK (word_class IN ('noun', 'adjective')),
        head text NOT NULL,
        rank smallint NOT NULL,
        preposition text NOT NULL,
        grammatical_case text CHECK (grammatical_case IN ('Akkusativ', 'Dativ')),
        PRIMARY KEY (word_class, head, rank)
    );

- Keyed by lemma text, no foreign keys, like `noun_compounds` (#104). Roughly
  1,000 rows; case is NULL when not settled.
- `load-word-prepositions.ts` copies the shape of `load-noun-compounds.ts`:
  one transaction, DELETE then insert, rollback on an empty or malformed file.
  It loads `keep` rows, ranks per head by count, and **fails on any `?`**.
- `export-word-prepositions` and `load-word-prepositions` services, profile
  `manual`, in `compose.yml` **and** `compose.prod.yml`, each checked
  individually (failure class 2). The export is laptop-only and needs
  `database/reviews/` mounted writable; the loader reads the image's copy
  (`database/Dockerfile` copies all of `database/`).

### 4. Backend

- Port: `findWordPrepositions(wordClass, lemma): Promise<GovernedPreposition[]>`
  on `CollocationStore`, in rank order. Nothing is computed at request time.
- `LookupCollocationsService#findRektion`: a verb page is unchanged. A noun
  page asks with `verbNounPairs.lemma`, the key #101 and #104 use. A page with
  no side asks `adjective` with the dominant lemma, so a row is the signal that
  it is an adjective (as in #101). No lemma on such a page: `[]`.
- The noun lookup must also run when `lemma` is null, so it joins the first
  `Promise.all`, with the noun forms.
- Types: `rektion` keeps its shape; only its comment ("[] on a noun page")
  changes.

### 5. Frontend

Nothing new to draw: `Word.tsx` already renders `data.rektion` on any page.

    die Angst
    die Ängste
    Mit Präposition: vor + Dat.

    stolz
    Steigerung: stolzer · am stolzesten
    Mit Präposition: auf + Akk.

The forms lines stand for what the page shows today. The comment over the
block is widened to nouns and adjectives. The line can repeat a preposition
listed under "Präpositionen"; both stay, since only the line gives a case.

## Tests

- **Lab:** a small CoNLL-U fixture covering a fused preposition, a bare noun
  (no case counted), a phrase before its noun, a boilerplate sentence and an
  old spelling.
- **Rule:** *Angst, Entscheidung, Frage* (two lines), *Jahr* (none), *Einblick
  in* (Akk. only), *Landesamt für* (none), *von* for a noun and an adjective,
  a two-way preposition at 80 % and just under it, `acc + dat` of 2.
- **Review merge:** new, kept, dropped, changed case, vanished.
- **Loader:** a `?` fails and rolls back; ranks follow count.
- **Service and `*.dbtest.ts`:** noun, adjective (tagged ADV), verb unchanged,
  unknown lemma, null lemma, NULL case.

## Acceptance

1. Every candidate is reviewed, and the user reads a random 100 kept lines
   (80 noun, 20 adjective, seed recorded): >= 85 % right prepositions and
   >= 95 % right cases among lines that show one.
2. The before/after table over 20 headwords shows every expected line:
   *Angst vor, Interesse an, Einfluss auf, Antwort auf, Kritik an,
   Entscheidung über, Anspruch auf, Bedarf an, Suche nach, Teilnahme an,
   Erinnerung an, Frage nach*; *stolz auf, abhängig von, zufrieden mit,
   zuständig für, dankbar für*; and no line on *Haus, Jahr, schnell*.
3. The five verb regression headwords of #99 are unchanged.
4. `EXPLAIN (ANALYZE, BUFFERS)` shows a primary-key read.
5. `npm test`, typecheck, lint, build and `test:db` pass, and screenshots at
   360 and 1280 px, light and dark, are looked at.

## Work order

1. `collocation-lab`, branch `backend-feature-export-government`: fixture,
   command, TSV. Its README gets the command.
2. This repo, branch `backend-feature-word-prepositions`: rule and merge,
   export, then **review the file and run acceptance 1**. If it fails, stop
   here: nothing is in the schema yet.
3. Migration, loader, both compose files.
4. Port, adapter, service, comments, acceptance 2 to 5.
5. Decision #106 (it amends #99 and the port of #68), index, counter, roadmap.
6. Deploy, only when asked: migrate, load, rebuild backend and frontend. The
   review file ships in the image, so no data file is copied to the VM; build
   the loader with `--profile manual` (failure class 1).

## Risks and known limits

- **Attachment errors.** The parser may hang a verb's phrase on a noun. The
  thresholds dampen it, and the review catches the rest.
- **One line per lemma, not per sense.** *Freude an* and *Freude über* both
  show without saying how they differ.
- **Low-use governed prepositions are missed:** *Angst um* (2 % of uses),
  *beliebt bei* (2 %), and *reich an* shows without a case. Accepted.
- **Lemma mismatch** between lab and app hides a line, never shows a wrong
  one. The export prints how many rows found no app lemma.

## Left to the builder

Function names and file layout inside these modules, the exact institution
suffix list (start from *-amt, -ministerium, -institut, -zentrum, -schule,
-archiv, -museum, -behörde, -verband, -stiftung*; the review covers the rest),
and the lab command's argument parsing.
