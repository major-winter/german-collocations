# Deklination: a noun in all four cases, with der/die/das and mein-

Status: proposed 2026-12-03, awaiting approval. Builds on #69 (article) and
#101 (noun forms).

## Why

A learner writing a sentence must put a noun into the case the sentence needs
and often cannot: *with my car* is *mit meinem Auto*, *the man's* is *des
Mannes*, *to the children* is *den Kindern*, *the gentleman* in the accusative
is *den Herrn*. Today a noun page shows only the genitive and the plural (#101:
*des Wortes · die Worte / Wörter*). The learner cannot look up the dative
plural, a weak noun's *-n* (*dem Studenten*), or how *mein* changes.

Success: on a noun page the learner finds the form they need for a sentence,
for both a definite article and a possessive, and can trust it.

## Agreed with the user

- **What is taught:** the noun's own endings, shown together with the word in
  front of it, because most of the change (*mein / meines / meinem*) is in that
  word and the noun alone cannot answer "how do I say my car in the Dativ".
- **Words in front: der/die/das plus mein-** (option B). Not only the article
  (A), not a switch over every determiner (C). A short note says that *kein,
  dein, sein, ihr, unser, euer* take the endings of *mein*, and *ein* takes them
  in the singular.
- **Case order: Nominativ, Akkusativ, Dativ, Genitiv** (the user's order).
- **Source: approach 1**, all eight noun forms from the German Wiktionary
  (wiktextract), corpus counts choosing between variants like #101.

Everything below not in this list is a proposal (marked *call*).

## Goals / non-goals / anti-goals

- **Goal:** a noun page with a known article and trusted forms shows a
  declension table: 4 cases × singular and plural, each cell *article + noun*
  and *mein- + noun*.
- **Non-goals:** adjective declension (*mein neues Auto*); a determiner
  switch; filling the ~2,900 nouns without a known article (roadmap item 5,
  separate); proper nouns; plural-only nouns (*Leute*, *Eltern*) unless the lab
  already gives them an article; the archaic dative *-e* (*dem Tische*).
- **Anti-goals:** a wrong form. Where any singular cell is uncertain, show no
  table (the #101 line stays). Never build a noun form by rule alone. Never
  show a table that disagrees with the #101 line above it.

## Approaches considered

1. **All eight forms from Wiktionary** (chosen). Extend
   `tools/noun-forms/extract_noun_forms.py`, which already reads the same
   extract and picks genitive and plural by corpus count. Wiktionary tags every
   form with case and number, so weak and mixed nouns (*Herr, Herz, Name,
   Gedanke*) come out right. Cost: the 310 MB extract has to be downloaded
   again (`tools/verb-forms/README.md`, eight parallel range requests).
2. **Derive by rule from `noun_forms`** (gen + plural → the rest). No new data,
   but the exceptions (*Herz, Name, Gedanke, Buchstabe*) come out wrong, which
   the "wrong is worse than missing" rule forbids. Rejected as the source; kept
   as a one-off spot-check (below).
3. **1 checked against 2, every disagreement reviewed by hand.** The most
   confidence, plus a permanent review pass. Rejected: Wiktionary has been
   reliable for #94 and #101; a spot-check is enough.

## Design

### Data: the extractor (`tools/noun-forms/`)

Extend the existing extractor with a third output, `noun_declensions.tsv`.
The heads, words and articles inputs are the same, plus one new input:
`--live-noun-forms`, the `noun_forms.tsv` that is loaded today.

**Agreement with the #101 line** (*call*). The extract is downloaded again and
may differ from the dump behind the live `noun_forms`. So `noun_forms` is
**not** regenerated or reloaded in this increment. A declension row is written
only where the live file has a row for the noun **and** this pass's genitive
and first plural equal that row's. Otherwise there is no row. The table can
then never disagree with the line above it, and #101 stays as shipped.
One exception (review, minor): a **feminine** noun with no live row (its plural
hidden by the floor) gets a singular-only row, since all four singular cells
are the nominative and nothing can disagree. If the dump behind the live
`noun_forms` is found on disk, the builder uses it instead and the agreement
check should drop nothing; the probe reports which it was.

**Nouns made from adjectives are excluded** (*call*): *der Bekannte / mein
Bekannter*, *Deutsche, Beamte, Angestellte, Erwachsene*. Their own ending
depends on the word in front, so one form per cell would make the *mein-* half
wrong. Rule: an entry with any case form tagged `definite`, `indefinite`,
`strong`, `weak` or `mixed`, or whose nominative singular list holds both the
headword and the headword + *r*, gets no row. The rule has a test. *Bekannte*
and *Deutsche* are on the spot-check list as "no table". Weak nouns (*Junge,
Student*) are not affected. The rule above is a guess about wiktextract's
shape (review point 3): the probe confirms how these entries are really tagged
before the rule is written, on *Bekannte, Deutsche, Vorsitzende, Abgeordnete,
Jugendliche, Verwandte, Reisende, Beamte, Angestellte*. The lab may store the
lemma as *Bekannte* or *Bekannter*; both must be caught.

`_forms_with_tags` already reads `{case, number}` forms (exactly two tags, no
`source` key). Read all eight. Per lab noun with an entry of the app's gender:

- **Singular nominative:** the headword itself (must be among the listed
  nominative singulars, else no row).
- **Genitive singular:** the value `choose_noun` already picks for
  `noun_forms` (masc./neut.); for a feminine noun the listed genitive, which
  must equal the nominative (else no row). The table must agree with the #101
  line, so it reuses that choice, never a second one.
- **Accusative and dative singular** (review point 1): the genitive decides,
  because Wiktionary also lists colloquial bare forms of weak nouns (*dem
  Nachbar, dem Bauer, dem Mensch*).
  - Genitive in *-s / -es* (strong): accusative = dative = the nominative,
    which must be among the listed forms (drops *Tische*, keeps *Tisch*).
  - Genitive in *-n / -en* (weak: *Herrn, Studenten, Nachbarn*): accusative =
    dative = the genitive, both must be listed.
  - Genitive in *-ns / -ens* (mixed: *Herzens, Namens*): dative = genitive
    minus *s* (*Herzen, Namen*), listed. Accusative = the listed form, which
    is the nominative for neuters (*das Herz*) and the *-n* form for masculines
    (*den Namen*).
  - Feminine: all four singular cells are the nominative.
  - Anything else, or a listed form that does not fit: no row, logged.
  No corpus counts here: *Tische* is mostly the plural, so counts would mislead.
- **Plural cells:** the first plural of the live `noun_forms` row (split on
  `" / "`) for nominative, accusative and genitive. An override plural
  (*Medium → Medien*, *Praxis → Praxen*) is that first plural.
- **Dative plural by grammar** (review point 2): a plural ending in *-n* or
  *-s* stays as it is (*Autos, Frauen, Museen, Themen*), otherwise *+n*
  (*Kindern, Zimmern, Wörtern*). The listed dative plural must equal that
  form. A mismatch (*Kommata, Visa*-type foreign plurals) → no plural cells,
  logged for the decision entry. The rule checks Wiktionary; it never replaces
  it.
- **Two plurals** (review point 4): a noun whose #101 line has two plurals
  (*Worte / Wörter, Banken / Bänke*) gets the table for the first, and under the
  plural column a muted line "auch: *Bänke*" (the second plural, unmarked), so
  no meaning is hidden. The second plural gets no cells of its own.
- **No plural:** where the live row has no plural (kein Plural, a month or
  weekday override, or a plural hidden by the corpus floor), the row has the
  singular cells only, and the table shows the singular column only. It says
  nothing about the plural (no "kein Plural" in the table); the #101 line
  already says it where Wiktionary does.
- Every cell is one word with no space; anything else → no row.
- `NOUN_OVERRIDES` keep applying (*Medium → Medien* needs the dative *Medien*
  from Wiktionary's *Medien* entry for that plural; if not listed, no plural
  cells). A new override is allowed only with a reason and a test, like #101.

Output `noun_declensions.tsv`: `noun, nom_sg, akk_sg, dat_sg, gen_sg, nom_pl,
akk_pl, dat_pl, gen_pl` (plural fields empty for a singular-only noun).
Expected size: under 6,100 rows, well under 1 MB.

### Database

Migration `028_add_noun_declensions.sql` (027 is taken), additive, new table (not new columns
on `noun_forms`, *call*, per "additive over modifying"):

```sql
CREATE TABLE noun_declensions (
    noun   text PRIMARY KEY,   -- lemma, like noun_forms.noun
    nom_sg text NOT NULL, akk_sg text NOT NULL,
    dat_sg text NOT NULL, gen_sg text NOT NULL,
    nom_pl text, akk_pl text, dat_pl text, gen_pl text,
    CHECK ((nom_pl IS NULL) = (akk_pl IS NULL)
       AND (nom_pl IS NULL) = (dat_pl IS NULL)
       AND (nom_pl IS NULL) = (gen_pl IS NULL))
);
```

Loader `database/scripts/load-noun-declensions.ts` with a parse module
`database/src/nounDeclensionsTsv.ts` (tested), on the pattern of
`load-noun-forms.ts`: one transaction, `DELETE` then insert, refuse an empty
file or over 1 % malformed lines, report how many lab nouns have no row.
Compose service `load-noun-declensions` in **both** `compose.yml` and
`compose.prod.yml` (check each with `config --services`; failure class 2).

### Backend

- Type `NounDeclension` in the shared types: `{ singular: CaseForms; plural:
  CaseForms | null }`, `CaseForms = { nominativ, akkusativ, dativ, genitiv }`
  (strings). Only noun forms; the article and *mein-* are not stored.
- `CollocationStore.findNounDeclension(lemma)`: one primary-key `SELECT`.
- `LookupCollocationsService`: fetched in the same `Promise.all` as
  `nounForms`, same condition (noun page, keyed by the lab lemma that matched).
  `CollocationResponse.declension`, optional in the type like `nounForms`,
  always sent, `null` when there is no row or no article.

### Frontend

- A pure function in `frontend/src/lib/declension.ts` (tested) builds the rows
  from the article (`der | die | das`, from `verbNounPairs.article`) and the
  `NounDeclension`. The determiners are fixed grammar:

  | | der (m) | die (f) | das (n) | Plural |
  |---|---|---|---|---|
  | Nom | der / mein | die / meine | das / mein | die / meine |
  | Akk | den / meinen | die / meine | das / mein | die / meine |
  | Dat | dem / meinem | der / meiner | dem / meinem | den / meinen |
  | Gen | des / meines | der / meiner | des / meines | der / meiner |

  No article → no table.
- **Placement and look** (shown to the user as a mockup on 2026-12-03): a
  collapsed disclosure "Deklination" right under the #101 forms line, closed by
  default so the hero stays short (except n-Deklination nouns, below); open, a
  table with rows Nominativ /
  Akkusativ / Dativ / Genitiv and columns Singular / Plural, each cell two
  lines, *dem Auto* over *meinem Auto*, serif German content (#82). Under it the
  note: "Wie *mein*: kein, dein, sein, ihr, unser, euer (*eure, eurem*);
  *ein* nur im Singular." (review point 7: *euer* drops its *e*.)
- **n-Deklination** (review point 8, approved by the user 2026-12-03): a
  masculine noun whose accusative singular differs from its nominative
  (*Student, Herr, Name, Nachbar*) gets a small label "n-Deklination" next to
  the summary, and the section is **open by default** for it, because that is
  where the table helps most. All other nouns: closed by default. Computed in
  the frontend from the stored forms; no new data.
- **Endings:**
  **Endings are marked (variant B, chosen by the user from the mockup,
  2026-12-03):** the parts that change are in `--signal` red **and bold**
  (review point 6: colour alone fails colour-blind readers). That means the
  ending of *mein-* after *mein* (*mein**em***), and the noun's ending beyond
  its nominative form: beyond the nominative singular in the singular column
  (*Student**en***, *Auto**s***), beyond the nominative plural in the plural
  column (*Kinder**n***). *der/den/dem* are not marked, deliberately: the
  article is learned as a whole word, *mein-* as stem + ending. A form that does not
  start with its nominative gets no mark. This is computed in the same pure
  function and tested. Mockup:
  `.superpowers/brainstorm/97373-1796279715/content/declension.html` (not
  committed).
  On phone width the two columns fit (longest cells like *meinen
  Entscheidungen* wrap inside the cell); no horizontal scroll.
  ```
  ▸ Deklination
  ▾ Deklination
               Singular          Plural
    Nominativ  das Auto          die Autos
               mein Auto         meine Autos
    Akkusativ  das Auto          die Autos
               mein Auto         meine Autos
    Dativ      dem Auto          den Autos
               meinem Auto       meinen Autos
    Genitiv    des Autos         der Autos
               meines Autos      meiner Autos
  ```
- Impressum: the Wiktionary sentence names "Deklinationsformen" too (licence
  unchanged, CC BY-SA 4.0).

### Coverage probe (before approval, review data point 1)

On the extract, for every live `noun_forms` row: how many get all their cells
under the rules above, and why the rest drop (no two-tag form for a case,
forms only in `source` table rows, acc/dat rule mismatch, dative-plural
mismatch, agreement with #101, adjectival noun). Also how the adjectival nouns
above are tagged. Results go in
`docs/superpowers/specs/2026-12-03-noun-declension-probe.md`. If coverage is
low because the cases sit only in the `source` rows, the extractor reads those
rows too (with the same rules) and the probe is rerun.

### Checks before it ships

- Extractor unit tests on real entry shapes (cut from the downloaded extract):
  a strong noun (*Auto*, *Tisch* with *Tische*), a weak noun (*Herr*,
  *Student*), a mixed noun (*Herz*, *Name*), a feminine noun (*Frage*), a noun
  with no plural, a noun with two plurals (*Wort*), an invariant plural
  (*Zimmer*: dative *Zimmern*).
- **Linguistic spot-check, ~20 headwords** in the dev database: *Auto, Tisch,
  Mann, Frau, Kind, Herr, Student, Junge, Name, Herz, Gedanke, Buchstabe,
  Glaube, Wort, Bank, Mutter, Zimmer, Euro, Museum, Entscheidung, Frage*, plus
  *Nachbar, Bauer, Mensch, Kunde* (must show *-n*, never the bare form), *Bank,
  Mutter* (the "auch:" line), *Medium, Montag* (override and singular-only),
  *Bekannte, Deutsche, Vorsitzende, Abgeordnete* (must show no table). Every
  shown cell right, or the table absent.
- **One-off rule comparison (approach 2 as a check):** derive the eight forms by
  rule from `noun_forms` for every row; list the disagreements with counts;
  read a sample. Expected disagreements are the weak/mixed nouns and dative
  plurals; anything else is an extraction bug to fix before shipping. Recorded
  in the decision entry, not kept as a hand list.
- Coverage reported: rows / lab nouns with an article / `noun_forms` rows.

### Logging

On build: a numbered entry in `docs/decisions.md` (and its index), the roadmap
line, and the extractor README section. Deploy: migration, copy
`noun_declensions.tsv` to `data/` on the VM, build `migrate
load-noun-declensions backend frontend` with `--profile manual`, run the
loader, `up -d` (failure class 1). `load-noun-forms` is not run: `noun_forms`
is unchanged.

## Left to the builder

The exact CSS and disclosure element; the test fixtures; how the extractor
shares `choose_noun`'s result with the new rows; naming inside the code.
