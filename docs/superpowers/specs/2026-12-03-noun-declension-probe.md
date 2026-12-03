# Probe: noun declension coverage (2026-12-03)

For `2026-12-03-noun-declension-design.md`. Throwaway script, not committed.
Source: `de-extract.jsonl.gz` from kaikki.org, re-downloaded 2026-12-03
(310,139,416 bytes, Last-Modified 2026-10-30). The dump behind the live
`noun_forms` (#101) was no longer on disk. Inputs: `data/noun_forms.tsv` (6,089
live rows) and `data/lab_noun_genders.tsv`.

## How Wiktionary stores the cases

Every case form is a top-level form with exactly two tags and an `article` key.
For example, `{"form": "Tisch", "tags": ["dative", "singular"], "article":
"dem"}`. The `source` (Flexion table) rows add nothing: coverage was identical
with and without them, so the extractor does not read them.

- **Variants are listed side by side.** Examples: *Tisch / Tische* (dat. sg.),
  *Nachbarn / Nachbar* (acc. and dat. sg.), *Herzen / Herz* (dat. sg.),
  *Nachbarn / Nachbars* (gen. sg.). The genitive-led rule picks the standard
  form in every case checked.
- **Nouns made from adjectives** are not tagged `strong`, `weak` and so on. They
  carry `raw_tags` such as "starke Deklination ohne Artikel" and "schwache
  Deklination mit bestimmtem Artikel", and their forms include the article
  ("die Bekannte"). Detection: any form whose `raw_tags` contain
  "Deklination" → no row.

## Coverage

Targets: the 6,089 live `noun_forms` rows, plus feminine lab nouns without one
(6,658 in all).

| Outcome | Nouns |
|---|---|
| Full table (singular + plural) | 5,472 |
| Singular only: no plural in the #101 line (kein Plural, months, floor) | 799 |
| Singular only: dative plural does not fit the grammar check | 4 (*EM, Gelb, Rot, Quiz*) |
| Singular only: plural missing from this dump's cells | 2 (*Scheck, Städtetag*) |
| No entry of the app's gender (feminine lab nouns without a live row) | 374 |
| Adjectival noun (excluded) | 5 |
| Rule mismatch (no row) | 2 (*H*, *Vereinsname*) |
| **Gets a table** | **6,277 of 6,658 (94.3 %)** |

**Agreement with #101.** Not one live genitive was missing from this dump.
The new dump and the live `noun_forms` agree for every row that gets a table.

**The dative plural grammar check.** First rule: a plural ending in *-n* or
*-s* stays the same, otherwise add *-n*. That rule dropped 18 plurals, all
foreign plurals that end in a vowel (*Euro, Lexika, Boni, Antibiotika*). The
rule was widened to "a plural ending in *-n, -s* or a vowel other than *-e*
stays", which is correct German. With it, 4 plurals drop.

**The 5 excluded nouns made from adjectives:** *EU-Außenbeauftragte,
Integrationsbeauftragte, Schwangere* (right), *Alternative* and *Gläubiger*
(regular nouns that share an entry with an adjectival sense; excluding them
costs a table, never a wrong form). Most nouns of this kind (*Bekannte,
Deutsche, Vorsitzende, Abgeordnete, Jugendliche, Verwandte, Angestellte*) are
not in `lab_noun_genders` at all. *Beamte, Erwachsene, Reisende* have an
article but no `noun_forms` row and are masculine, so they get no table
either.

## Spot-check (31 nouns, all correct)

| Noun | Nom / Akk / Dat / Gen sg. | Plural (Nom / Dat) |
|---|---|---|
| Auto | Auto / Auto / Auto / Autos | Autos / Autos |
| Tisch | Tisch / Tisch / Tisch / Tisches | Tische / Tischen |
| Mann | Mann / Mann / Mann / Mannes | Männer / Männern |
| Kind | Kind / Kind / Kind / Kindes | Kinder / Kindern |
| Frau, Frage, Entscheidung, Bank | unchanged | Frauen, Fragen, Entscheidungen, Banken (auch: Bänke) |
| Mutter | unchanged | Mütter / Müttern |
| Herr | Herr / Herrn / Herrn / Herrn | Herren / Herren |
| Student, Junge, Kunde, Mensch, Nachbar, Bauer | Nom; else *-(e)n* | *-(e)n* |
| Buchstabe | Buchstabe / Buchstaben ×3 | Buchstaben |
| Name, Gedanke, Glaube | Name / Namen / Namen / Namens | Namen |
| Herz | Herz / Herz / Herzen / Herzens | Herzen / Herzen |
| Wort | Wort / Wort / Wort / Wortes | Worte / Worten (auch: Wörter) |
| Zimmer | Zimmer / Zimmer / Zimmer / Zimmers | Zimmer / Zimmern |
| Museum, Medium | … / Museums, Mediums | Museen, Medien |
| Euro (after widening) | Euro / Euro / Euro / Euros | Euro / Euro |
| Montag | Montag / Montag / Montag / Montags | (none; override) |

## Side finding, outside this design

The live #101 line for **Gläubiger** (creditor) shows the plural *die
Gläubige*. That is the plural of *der Gläubige* (believer). The right plural is
*Gläubiger*. This is a #101 data bug and needs its own fix (an override or a
gender/entry check).
