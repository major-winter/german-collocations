# Verb forms tool

Python, stdlib only, offline, laptop only - never in Docker, never on the VM
(same rule as `tools/pos-tagging/`). Decision #94.

It reads the **German edition of Wiktionary** as extracted by
[wiktextract](https://github.com/tatuylonen/wiktextract) and published at
kaikki.org, and writes `verb_forms.tsv`:

    verb  praesens  praeteritum  partizip  hilfsverb
    treffen  trifft  traf  getroffen  haben
    anfangen  fängt an  fing an  angefangen  beide

## Source and licence

`https://kaikki.org/dictionary/downloads/de/de-extract.jsonl.gz` (about 300 MB,
raw wiktextract output of de.wiktionary.org; dump of 2026-10-01 when written).
The text of Wiktionary is available under Creative Commons Attribution-ShareAlike
4.0 (see https://de.wiktionary.org/wiki/Wiktionary:Lizenzbestimmungen). The site
names it on the Impressum page.

The server throttles a single connection to roughly 100 KB/s; eight parallel
`curl -r start-end` range requests are enough.

## Tags the extract uses (verified 2026-11-28)

Per entry (`pos: "verb"`, `lang_code: "de"`), the top-level `forms` without a
`source` key:

| Field | Form entry |
|---|---|
| praesens | `tags == ["present"]`, `pronouns` contains `er` (or `es`) |
| praeteritum | `tags == ["past"]`, `pronouns` contains `ich` / `er` / `es` |
| partizip | `tags == ["participle-2", "perfect"]` |
| hilfsverb | `tags == ["auxiliary", "perfect"]`, form `haben` or `sein`; both -> `beide` |

Entries with `variant`, `obsolete`, `alternative` and similar extra tags are
ignored. The first value in file order wins; a participle equal to the
infinitive (modal *können*) is skipped when another exists.

## Running

    python3 extract_verb_forms.py --input de-extract.jsonl.gz --output ../../data/verb_forms.tsv
    python3 -m unittest test_extract_verb_forms
    docker-compose --profile manual run --build load-verb-forms

Output is about 14k verbs (all German verb lemmas, not only the lab's);
`data/` is gitignored. The loader prints how many of the lab's verbs have no
forms.
