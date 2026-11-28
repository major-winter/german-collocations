# Noun forms and adjective degrees tool

Python, stdlib only, offline, laptop only - never in Docker, never on the VM
(same rule as `tools/pos-tagging/` and `tools/verb-forms/`). Decision #101.

It reads the **German edition of Wiktionary** (wiktextract, kaikki.org; the
same `de-extract.jsonl.gz` as `tools/verb-forms/`, see its README for the
download and the licence), the corpus's surface counts and the app's own
headwords, and writes two files:

    noun_forms.tsv        noun  genitiv  plural  kein_plural (t | f)
    Wort                  Wortes  Worte / Wörter  f
    Menschheit                                    t

    adjective_forms.tsv   adjective  komparativ  superlativ
    gut                   besser      am besten

Wiktionary lists the forms; the **corpus counts decide** which one the page
shows (first-wins is wrong for 24 % of plurals and 48 % of genitive pairs).
The rule is in the named constants at the top of `extract_noun_forms.py` and in
`docs/superpowers/specs/2026-11-29-noun-forms-and-degrees-design.md`; the hand
lists `NOUN_OVERRIDES` (21 words) and `ADJECTIVE_OVERRIDES` (5) say in comments
why each word is there.

## Inputs

| Flag | File | From |
|---|---|---|
| `--input` | `de-extract.jsonl.gz` | kaikki.org (310 MB) |
| `--words` | `data/deu_news_2025_1M-words.txt` | the Leipzig corpus (id, word, count) |
| `--articles` | `data/lab_noun_genders.tsv` | the lab export (noun, article) |
| `--heads` | `noun_forms_heads.tsv` (kind, lemma, frequency) | one query, below |

The heads file keeps the tool free of a database dependency. From the running
dev stack (the adjective side is every lemma with an attributive adjective
row, whatever its dominant tag: spaCy files *gut, teuer, schwer* under ADV, #79):

    T=$(printf '\t')
    docker exec -i collocations-db psql -U app -d collocations -At -F "$T" -c "
      SELECT 'noun', n.noun, coalesce(lf.frequency, 0)
        FROM lab_noun_genders n
        LEFT JOIN lemmas l ON l.lemma = n.noun
        LEFT JOIN lemma_frequency lf ON lf.lemma_id = l.id
      UNION ALL
      SELECT 'adj', l.lemma, lf.frequency
        FROM lemmas l JOIN lemma_frequency lf ON lf.lemma_id = l.id
       WHERE lf.frequency >= 3
         AND EXISTS (SELECT 1 FROM adjective_attributes aa WHERE aa.adjective_lemma_id = l.id)
      ORDER BY 1, 2" > data/noun_forms_heads.tsv

## Running

    python3 extract_noun_forms.py --input de-extract.jsonl.gz \
        --words ../../data/deu_news_2025_1M-words.txt \
        --articles ../../data/lab_noun_genders.tsv \
        --heads ../../data/noun_forms_heads.tsv \
        --noun-output ../../data/noun_forms.tsv \
        --adjective-output ../../data/adjective_forms.tsv
    python3 -m unittest test_extract_noun_forms
    docker-compose --profile manual run --build load-noun-forms
    docker-compose --profile manual run --build load-adjective-forms

About 15 seconds. `data/` is gitignored; the derived tables are CC BY-SA 4.0
like their source.

## What the rule does (short)

- Only the entry whose gender equals the app's article (`lab_noun_genders`);
  entries of one gender are merged (*Bank, Wort*). Top-level forms tagged
  exactly nominative + plural / genitive + singular. Candidates with a space drop.
- Plural: the most frequent candidate by surface count; a floor
  (`FLOOR_NOUN_FREQUENCY`, `PLURAL_FLOOR_HITS`) hides a plural nobody uses; a
  second plural needs `SECOND_MIN_HITS` hits and `SECOND_MIN_SHARE` of the
  first and must not be another case of the singular; an invariant plural
  (*Euro*) wins over a rare other one. `kein_plural` only where Wiktionary lists
  none.
- Genitive (der / das only): the more frequent of two forms with one stem
  (*Raums / Raumes*); first-wins where the stems differ (*Herrn, Nachbarn*).
- Adjective: both degrees listed and at least `DEGREE_MIN_HITS` corpus hits
  (declined comparative plus the superlative's surface and declined forms);
  never the bare comparative.
