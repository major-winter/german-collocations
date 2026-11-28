# Noun forms and adjective degrees: full-extract probe (candidate 2)

**Date.** 2026-11-29. **Status.** Probe result, not a design. Follows
candidate 2 of `2026-11-29-corpus-opportunities.md` (branch
`docs-feature-corpus-opportunities-2026-11-29`, a0b5a59), which measured a
12 MB range of the 310 MB extract. This note measures the whole file against
the app's own headwords and reads the output by hand.

**Verdict.** Go for nouns (plural and genitive, 6,275 of the lab's 7,194
nouns, about 87 %), with a corpus-based choice rule and a refusal list. Go,
smaller, for adjectives (about 360 of the 1,735 attributive adjectives with at
least 50 occurrences get a trustworthy Komparativ/Superlativ, 21 %; showing
everything Wiktionary has is not safe). Both are additive tables beside
`verb_forms` (#94), under 2 MB, one primary-key lookup each.

## 1. What was probed

- **Source.** `de-extract.jsonl.gz`, 310 MB, already on disk from #94 at
  `/private/tmp/claude-501/-Users-tuanchu-Projekte-german-collocations/ee046f0d-4c53-4c59-bfef-e9572d073a38/scratchpad/dl/de.gz`
  (`gzip -t` clean, so complete; no download needed). It holds 375,321 German
  noun entries and 298,831 adjective entries. About 533k entries of all word
  classes are `form-of` / `alt-of` stubs (an inflected form pointing at its
  lemma); they carry no forms and are dropped. What is left: 121,134 noun
  words (122,343 entries) and 17,997 adjective words. One streaming pass
  (decompress, filter, slice to noun and adjective JSONL, 782 MB) takes about
  a minute on the laptop.
- **App headwords.** From the dev database (read-only): `lab_noun_genders`
  (7,194 nouns; the earlier note says 7,964, the file has 7,194),
  `lab_verb_pairs` (12,191 distinct nouns), noun lemmas with
  `lemma_frequency >= 20` (14,958 capitalised) and `>= 100` (3,945);
  adjective lemmas that appear in `adjective_attributes` (11,050 with
  dominant POS ADJ; 1,735 of them with frequency >= 50; 1,039 of all ADJ with
  >= 100).
- **Corpus counts.** `words.frequency` by surface form (the same numbers as
  `data/deu_news_2025_1M-words.txt`). The first attempt used `word_lemmas`
  counts; it gave 0 for *Daten* (real: 2,315) and *Schlösser* (50), because
  the tagger lemmatises some forms elsewhere. **Use `words.frequency`.**
- **Tags used.** Noun entry: `tags` has the gender; top-level `forms` without
  `source` carry `{nominative|genitive|dative|accusative} + {singular|plural}`
  with `article`. Adjective entry: `forms` with exactly `["comparative"]` and
  `["superlative"]` (the superlative form already reads "am besten"); a bare
  `["positive"]` means Wiktionary lists no degrees (*ganz*, *schwanger*).
- Scripts and intermediate files are in
  `.../scratchpad/nf/` (`extract.py`, `rule.py`, `adj3.py`, `emit.py`,
  `noun_forms.tsv`); only this note is in the repo.

## 2. Coverage against the app's headwords

Rule applied: the entry must have the **same gender as the app's article**
(`lab_noun_genders`); otherwise no row. Plural by the corpus rule of section
4, genitive only for masculine and neuter (feminine and plural genitives are
the nominative; showing them is noise).

### Nouns

| Set | Nouns | Row (entry and gender match) | Plural shown | No plural | Genitive (m/n) |
|---|---:|---:|---:|---:|---:|
| `lab_noun_genders` (the nouns that wear an article) | 7,194 | 6,275 (87.2 %) | 5,499 (76.4 %) | 776 | 3,367 of 3,368 |
| nouns in `lab_verb_pairs` | 12,191 | 9,184 (75.3 %) | 8,003 | 1,181 | 5,036 of 5,051 |
| capitalised NOUN lemmas, frequency >= 20 | 14,958 | 10,901 (72.9 %) | 9,554 | 1,347 | 6,072 of 6,084 |
| capitalised NOUN lemmas, frequency >= 100 | 3,945 | 3,576 (90.6 %) | 2,904 | 672 | 2,057 of 2,060 |

Why a lab noun gets no row (919 of 7,194, 12.8 %): 863 have no Wiktionary
entry (mostly compounds and news words: *Flurgebiet, Schulart, Aktionstag,
Landessynode*), 56 have the other gender (see 3.4). The slice estimate
(93 % plural, 99 % genitive among nouns that were *found*) was biased: it
only counted nouns that the 12 MB range happened to contain. Real coverage of
the lab is 87 % with a row and 76 % with a plural.

"No plural" (776 lab nouns) splits into 421 where Wiktionary lists none
(correct: *Fassungsvermögen, Beschuss, Nachhaltigkeit, Zivilschutz*; 15 of 15
read were right) and 355 where it lists one that the corpus never uses
(section 4, floor).

Two by-products, not part of the ask:

- **Article gap-fill.** 2,909 nouns of `lab_verb_pairs` that have no
  `lab_noun_genders` row (the app shows them without article) have exactly
  one gender in Wiktionary (*Hammer der, Skizze die, Abgrund der,
  Vollbremsung die*; 30 read, all plausible; *Sachverständige* is a
  nominalised adjective, doubtful). A separate small candidate.
- **Compound heads.** 683 of the 919 refused lab nouns have a Wiktionary noun
  as their last component of the same gender; predicting the plural from it
  agrees with Wiktionary for 2,727 of 2,856 testable compounds (95 %, naive
  matching; most misses are hyphenated names and false suffixes like
  *Druck* in *Unterdruck*). Not recommended for v1 (a decomposition decision
  of its own), listed as a follow-up.

### Adjectives

| Set | Adjectives | No entry | Wiktionary lists no degree | Degrees, no corpus evidence | Degrees with evidence (shown) |
|---|---:|---:|---:|---:|---:|
| in `adjective_attributes` | 11,050 | 6,251 | 2,381 | 1,909 | 509 |
| ... with frequency >= 50 | 1,735 | 433 (25 %) | 495 (29 %) | 443 (26 %) | **364 (21 %)** |
| all ADJ with frequency >= 100 | 1,039 | 201 | 294 | 266 | **278 (27 %)** |

"No entry" is mostly participles used as adjectives (*gefördert, gestartet,
angespannt*), age compounds (*56-jährig*), derivations from towns (*Bonner,
Luxemburger*) and misspellings (*grösst*): the corpus lemma is not a
Wiktionary adjective. Without any corpus filter 807 of the 1,735 (47 %) have
both degrees, but the hand-read says a quarter of those are wrong to show
(section 3.2).

## 3. Precision, hand-read

### 3.1 Nouns (about 135 judged)

| Sample | n | Result |
|---|---:|---|
| 45 random lab nouns, frequency >= 30 (seed 7), final rule | 45 | 1 correctly refused (*Pfand*: app says *das*, entry says *der*); 4 correctly with no plural (*Attraktivität, Wahnsinn, Zusammenhalt, Vogelgrippe*); 35 plurals shown: 32 right, 3 doubtful (*Handlungsfähigkeiten, Regen, Sand*: a plural exists but nobody says it); 5 hidden: 3 correct (*Ausnahmezustand, Ausgleich, Werbung*), 2 lost valid plurals (*Erzbischöfe, Erfüllungen*); 0 wrong. |
| 40 random lab nouns, frequency >= 15 (seed 11) | 40 | 35 shown (plural and, for m/n, genitive), all right; 5 hidden, 1 correctly (*Bewusstsein*), 4 lost valid plurals (*Reinigungen, Schauspiele, Großväter, Zunahmen*). |
| 40 random hidden-by-floor nouns | 40 | 28 correct to hide (*Verbrauch, Streit, Verzweiflung, Verantwortung, Islam*), 12 valid plurals lost (*Grundgesetze, Königreiche, Bundesämter, Oberlandesgerichte, Sportvorstände, Golfe, Hinspiele*). |
| 50 named failure-class words | 50 | table below |

Reading: **no wrong plural was shown in the two random samples (0 of 70 shown; 3 doubtful)**;
the cost of the floor is recall: about 30 % of the plurals it hides are valid
(roughly 110 lab nouns, 1.7 % of rows).

Named failure classes, with the rule of section 4:

| Class | Words | Result |
|---|---|---|
| Homograph, same gender | *die Mutter* (Mütter / Muttern, the nut) | **Gender cannot separate them** (both feminine). Rule: first entry plus corpus: *Mütter* 188 vs *Muttern* 3, so `Mütter` only. Right for the person; the nut sense is lost. |
| Homograph, other gender | *Mensch* (der / das, Menscher) | The `das` entry is dropped by the gender match: `Menschen`, `des Menschen`. Right. |
| Double plural, two senses | *Wort* (Worte 917 / Wörter 85), *Bank* (Banken 551 / Bänke 62) | First-wins gives *Wörter* and *Bänke* (the rarer ones). Corpus rule gives *Worte, Wörter* and *Banken, Bänke*. Right. |
| Double plural, false second | *Medium* (Medien / **Media**), *Praxis* (**Praktiken** / Praxen) | Wrong. *Media* is the English word in "Social Media" (649); *Praktiken* is the plural of *Praktik*, which Wiktionary lists under *Praxis*. 2 of the 11 doubles in the lab. |
| Plural spelled like another case | *Herr* (Herren / Herrn), *Junge* (Jungen / Jungs) | A second plural must not equal a dative or accusative singular or the genitive: dropping those fixes *Herr* (`Herren`). *Junge* correctly gets `Jungen, Jungs`. |
| Plural-only | *Eltern, Leute, Kosten, Ferien, Daten* | 28 at frequency >= 20, none in the lab (no article there). Plural right. |
| No plural | *Menschheit, Helium, Linux, Fleisch, Obst, Wahnsinn, Vogelgrippe* | No plural shown. Right. |
| Plural spelled like the singular | *Zimmer, Lehrer, Käfer, Wasser, Wagen, Lager, Euro* | Shown as such. *Euro* needed the rule "the invariant form wins when the other plural is under 10 % of the singular's count" (zehn Euro). |
| Weak nouns | *Mensch, Kunde, Held, Polizist, Student, Bär* | Plural and genitive both `-en`. Right. |
| Mixed declension | *Herr* (des Herrn), *Nachbar* (des Nachbarn / Nachbars), *Herz* (des Herzens) | Genitive: first-wins, because the alternatives do not share a stem. 19 such lab nouns; the 15 that were read are right. |
| Months, days | *Januar, Juni, August, Sonntag* | **Not solved.** The floor hides *Januar, Februar, März, April, Mai* but shows *Junis, Julis, Auguste, Septembers, Sonntage, Freitage* (34, 4, 11 hits: they exist, nobody learns them). Needs a hand list of the 12 months and 7 weekdays, or a tag from the sense gloss; 19 words. |
| Foreign and Latin | *Medium, Datum* (Daten), *Thema* (Themen), *Museum* (Museen) | Right except *Medium / Media*. |
| Nominalised adjectives | *Tatverdächtige, Angehörige, Versicherte, Beamte* | The entry lists the feminine; app article is `der`: refused by the gender match. Right. |

### 3.2 Adjectives (about 215 judged)

| Sample | n | Result |
|---|---:|---|
| 40 random shown (degrees plus corpus evidence) | 40 | 36 clean; 3 marginal (*weihnachtlich, herbstlich, extremistisch*); 1 wrong variant (*verschiedner*, a contracted form listed first). 0 outright wrong. |
| 30 random "degrees, no evidence" | 30 | 12 correctly hidden (*serbisch, britisch, arabisch, jüdisch, sowjetisch, afrikanisch, pflanzlich, heimisch*); 16 valid gradable ones lost (*saftig, logisch, hervorragend, religiös, abstrakt, fatal*). |
| 35 random added by "show unless -isch / -lich / -sch" | 35 | 27 right, **8 wrong or doubtful (23 %)**: *inoffiziell, geraum, routinemäßig, behindert, zerstört, abgeschlossen, rechtsradikal, gemeinnützig*. Not safe. |
| 25 random "Wiktionary lists no degree" | 25 | Right for 24 (*mental, lokal, atomar, demografisch, vergangen*); one gradable miss (*erheblich*). |
| 60 random adjectives, Wiktionary's own forms, no filter | 60 | Of 25 with degrees, 5 to 7 are wrong to show (*russischer, am russischsten*; *serbisch, slowenisch, schwedisch, islamisch*). |
| 24 named words | 24 | table below |

Named failure classes:

| Class | Words | Result |
|---|---|---|
| Irregular | *gut* besser / am besten, *hoch* höher / am höchsten, *nah* näher / am nächsten, *groß* größer, *jung* jünger, *alt* älter, *lang* länger | All right, all pass the evidence rule. |
| Missing from Wiktionary as adjective | *viel, wenig, mehr, gern, oft, erst, letzt, best, meist* | No entry or no degrees. The suppletive ones (*viel mehr am meisten*, *gern lieber am liebsten*) are the hardest A2 cases and need a hand list of about 6 words. |
| Does not compare | *ganz, schwanger, verheiratet, einzig* | No degrees. Right. |
| Degrees listed for a non-gradable | *tot* (toter, am totesten), *blau* (blausten / blauesten), *kaputt, leer, fertig* | Wiktionary lists them. The evidence rule hides all five (0 to 1 hits). Right to hide. |
| Comparative equals a declined positive | *russischer, toter, blauer, leerer* | The surface count of the comparative is **useless as evidence** (it is also "ein russischer Soldat"). Use the declined comparative (*-ere, -eren*) and the superlative surface instead. |
| Variants | *dunkel* (dunkler / dünkler), *düster* (düsterer / düstrer), *früh* (am frühesten / am frühsten), *blau* (am blausten / am blauesten) | Take the most frequent. *dünkler* has 0. |
| Compounds | *familienfreundlich, vielversprechend, aussichtsreich, folgenschwer* | Right. |

## 4. Which rule picks among alternatives

Measured on the lab (6,275 rows):

**Plural.** 250 lab nouns have several plural candidates (4 %).
- First-wins (file order, entries in file order): the first candidate is not
  the most frequent in 48 of the 202 that have corpus evidence (24 %):
  *Wort* → Wörter, *Euro* → Euros, *Star* → Stare, *Schock* → Schocke,
  *Bonus* → Bonus (as the plural), *Karneval* → Karnevale.
- Corpus (`words.frequency`, most frequent first, ignoring candidates spelled
  like a singular form or another case, with a floor): the 0 wrong shown in
  the random samples above. 48 of the 250 have no corpus evidence at all
  (*Chor, Nachlass, Tempo, Quiz*); there it falls back to first-wins and
  shows one.
- **Floor.** For a noun with frequency >= 100 and no plural form with
  >= 3 hits, show none. It hides 355 lab nouns: about 70 % rightly. A
  relative floor (1 % of the singular) was tried and rejected: it hides
  *Uhren, Hauptstädte, Sprecherinnen*.
- **Second form.** Show a second plural only when it has >= 10 hits and >= 5 %
  of the first and is not another case of the singular. 11 lab nouns get two;
  9 are right (*Bank, Wort, Junge, Block, Monitor, Tumor, Labor, Saison,
  Departement*), 2 wrong (*Medium, Praxis*, above). With a 10 % cut-off *Wort*
  (9.3 %) is lost; with 20 % *Bank* (11 %) is lost too.

**Genitive (m/n only).** 1,515 lab nouns (45 % of the m/n) list both an
`-es` and an `-s` form, and Wiktionary lists the less frequent one first in 609 of
the 1,260 with evidence (48 %): *des Abstieges* (0 hits) before *Abstiegs*,
*Alarmes* before *Alarms* (8), *Anfanges* before *Anfangs* (120). First-wins is
wrong for nearly half; the corpus rule picks the frequent one. In 262 both are
common (*Raums / Raumes*); show one. 255 have no evidence and take the first.
Where the candidates do not share a stem (*Herrn / Herren, Bären / Bärs,
Nachbarn / Nachbars*, 19 lab nouns) first-wins is right, and the corpus rule
would be wrong (it counts the plural).

**Adjective.** Evidence = hits of the declined comparative (*-ere, -eren, -erem,
-eres*) plus the superlative surface and its declined forms, at least 2.
Needs only `words.frequency` (a sentence scan for "am ...sten" and "... als"
changed the shown set from 364 to 360). Among alternatives take the most
frequent, then file order.

## 5. Design implications for the product-builder

### 5.1 Tables (additive, like `verb_forms`)

```sql
CREATE TABLE noun_forms (
    noun     text PRIMARY KEY,  -- lemma text, like lab_noun_genders.noun
    genitiv  text,              -- "Raumes"; NULL for feminine and plural-only
    plural   text               -- "Worte / Wörter"; NULL = none or unproven
);
CREATE TABLE adjective_forms (
    adjective  text PRIMARY KEY,
    komparativ text NOT NULL,   -- "besser"
    superlativ text NOT NULL    -- "am besten"
);
```

- **Noun key set and size.** Rows for every lab noun with a match: 6,275
  rows. For the wider set (lab pairs, frequency >= 20, with Wiktionary's
  gender where the lab has none) 12,684 rows, 439 KB as TSV, about 1.5 MB
  in Postgres with the primary key. Adjectives: 509 rows, 20 KB. Both are
  tiny next to the `verb_forms` 14k rows; one primary-key lookup each, no
  join, nothing to EXPLAIN beyond that.
- **Which gender, which article.** Keep the article where it is
  (`lab_noun_genders`, #69). The extractor reads that file and uses its
  article to choose the entry; the table stores no article. The 2,909-noun
  gap-fill would need a `noun_forms.artikel` column; keep it out of v1.
- **Two forms.** One text column, two forms joined by " / " (the corpus
  order), at most two. A second table row per form is not worth it: nothing
  queries by plural.
- Migration `021_add_noun_forms.sql`, loader `load-noun-forms.ts` with the
  same transaction and refusal rules as `load-verb-forms.ts` (empty file,
  over 1 % malformed), a `load-noun-forms` service in `compose.yml` **and**
  `compose.prod.yml` (failure class 2 in CLAUDE.md), parse module with tests.

### 5.2 Extractor (`tools/verb-forms/` becomes `tools/wiktionary-forms/`, or a second script beside it)

- Reuses the #94 pattern (stdlib, offline, one pass over the gz, README, unit
  tests on real entry shapes). Inputs: `de-extract.jsonl.gz`,
  `data/lab_noun_genders.tsv`, `data/deu_news_2025_1M-words.txt`. Outputs
  `noun_forms.tsv`, `adjective_forms.tsv`.
- Skip entries tagged `form-of` / `alt-of`. Keep entries separate by gender;
  do not merge homographs of different gender (*Mutter, Mensch*). Merge
  same-gender entries (*Bank, Wort*): that is where the double plural lives.
- Force the form tags to be exactly two (`nominative` + `plural`), which
  already drops entries tagged `obsolete`, `dated`, `rare`.
- Drop candidates with a space (*die Schwangeren, keine Alternativen* appear as
  plurals of nominalised adjectives).
- The rule of section 4, with the five numbers (floor 3 for frequency >= 100;
  second form 10 hits and 5 %; invariant wins under 10 %) as named constants.
- Run time: about one minute for the gz, seconds for the counts.
- Tests to write first: *Mutter* (two same-gender entries, `Mütter`), *Wort*
  and *Bank* (two forms), *Herr* (genitive `Herrn`, plural `Herren`), *Euro*
  (invariant), *Menschheit* (none), *Eltern* (plural-only), *Pfand* (gender
  mismatch refused), *tot* (degrees hidden), *gut / hoch / nah* (shown),
  *russisch* (hidden).

### 5.3 Licence and attribution

The Impressum names the Wiktionary extract, kaikki.org and CC BY-SA 4.0
already, but the sentence names **"Die Verbformen"**. Change it to "Die
Verbformen, Pluralformen, Genitivformen und Steigerungsformen". The data is
selected and re-ordered from Wiktionary (one form chosen by corpus count), not
re-written; the existing sentence "ausgewählt und neu angeordnet, nicht
inhaltlich verändert" is accurate. No other legal text changes. Share-alike:
the derived TSV and tables are under CC BY-SA too; the repo does not
publish the TSV (`data/` is gitignored).

### 5.4 The frontend line

Same muted style as the forms line (#92) and the Rektion line (#99): a
`<p className="mt-1 flex flex-wrap items-baseline gap-x-2">` with a
`text-xs text-muted-foreground` label and the forms in `type-forms`
(serif, text-lg, muted). Under the noun headword (nouns have neither the forms
line nor the Rektion line, so it is the first line):

```
Substantiv
Plural:  Worte / Wörter          Genitiv:  des Wortes
```

or in one line like the verb line, `des Wortes · die Worte / Wörter`, which
reads like the grammar books (*der Raum, des Raumes, die Räume*). One line,
article included (the article for the genitive follows from the lab's:
der or das gives `des`; feminine shows only `die Banken`). "kein Plural"
only when Wiktionary lists none (421 of 776 no-plural lab nouns); when the
floor hid one, show nothing (silence beats a claim). Adjective:
`besser · am besten` with the label "Steigerung:". No label change for
plural-only nouns beyond "Nur Plural" (rare, 28 nouns at frequency >= 20).

The adjective page does not have a `verbNounPairs.side`, so the backend
has to say the word is an adjective (the `adjective_forms` lookup itself
is the signal: present means show). Frontend work: one helper next to
`rektion.ts`, one row in `Word.tsx`, tests for the join and for the "two
forms" and "none" cases. The port gains `findNounForms(lemma)` and
`findAdjectiveForms(lemma)`; the same lookup pattern as `findVerbForms`.

### 5.5 Failure cases the line must refuse

1. Gender of the entry differs from the app's article (56 lab nouns).
2. No entry (863; compounds).
3. A plural with no corpus hit on a noun with frequency >= 100.
4. A second plural that is a case of the singular, or has < 10 hits or
   < 5 % of the first.
5. Plurals with a space.
6. Adjective degrees without corpus evidence, and any adjective that has
   only a positive form.
7. A comparative that is also the declined positive, judged by the
   comparative surface alone (never use it as evidence).
8. A short hand list, if the product-builder wants no known errors: the
   two false second plurals (*Medium, Praxis*) and the 12 months and 7
   weekdays (plural shown for *Junis, Julis, Auguste, Sonntage*). 21 words;
   an explicit exception to "boring and minimal", to be decided.

## 6. What could not be measured

- Correctness against an external grammar source: the hand-read is by one
  reader (the author), against knowledge, not against the Duden. A
  second reader on the 12 doubtful lab nouns would settle them.
- How often learners use the line (no usage numbers).
- The hidden-by-floor plurals: no way to tell, from this corpus, a plural
  nobody says from one that this news corpus does not need.
- Compound heads (section 2): the 95 % is naive matching, not hand-read beyond
  15 samples.
- Adjectives under frequency 50 and nouns under 20 in the corpus (the long
  tail) were counted for coverage but not hand-read.
- A learner's reading of "des Raums" versus "des Raumes" (both common,
  262 lab nouns): the rule shows the more frequent one.
- The effect on page weight of an extra line on mobile: not rendered.

## 7. Recommendation

**Go**, in two steps: nouns first (the larger value, a safe rule, 87 % of the
lab), adjectives in the same branch only if the product-builder accepts a
21 % coverage and a small hand list for the suppletive A2 words.

### Dispatch for the product-builder

> **Propose mode.** Design the noun forms line and the adjective degrees line
> from the German Wiktionary extract, the twin of #94's `verb_forms`. Read
> `docs/superpowers/specs/2026-11-29-noun-forms-and-degrees-probe.md` first;
> it holds the measurements, the choice rules and the refusal list, so no
> new probing is needed. The extract is on disk at
> `/private/tmp/claude-501/-Users-tuanchu-Projekte-german-collocations/ee046f0d-4c53-4c59-bfef-e9572d073a38/scratchpad/dl/de.gz`
> (re-fetch with eight parallel range requests from
> `kaikki.org/dictionary/downloads/de/de-extract.jsonl.gz` if gone).
> Deliver: (1) `noun_forms(noun PK, genitiv, plural)` and
> `adjective_forms(adjective PK, komparativ, superlativ)`, migration 021,
> loader and compose services in both compose files; (2) the extractor,
> placed beside `tools/verb-forms/`, with the rule of section 4 as named
> constants and tests on *Mutter, Wort, Bank, Herr, Euro, Menschheit,
> Eltern, Pfand, tot, gut, russisch*; (3) the frontend line under the
> headword in the #92 / #99 style: "des Raumes · die Räume" on a noun,
> "besser · am besten" on an adjective, "kein Plural" only when Wiktionary
> lists none; (4) the Impressum sentence widened as in section 5.3; (5) a
> decision entry. Decide: one form or two for double plurals (the probe:
> 9 of 11 right, the 2 wrong are *Medium* and *Praxis*); whether the 6-word
> suppletive adjective list (*viel, wenig, gern, ...*) is worth it; whether
> the 2,909-noun article gap-fill is a second branch. Branch names
> `backend-feature-noun-forms` and `frontend-feature-noun-forms-line`.
> Spot-check 20 headwords (*Entscheidung, Frage, Wort, Bank, Mutter, Mensch,
> Herr, Geld, Haus, Euro, Eltern, gut, hoch, nah, teuer, russisch, tot*) before
> and after, per CLAUDE.md.
