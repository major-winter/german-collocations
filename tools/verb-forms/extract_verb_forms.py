"""Extract German verb forms from the German Wiktionary (kaikki.org extract).

Offline, laptop only, stdlib only (decision #94). Reads the wiktextract
JSONL of the German-language edition (`de-extract.jsonl.gz`, see README.md)
and writes verb_forms.tsv: verb, praesens (er/sie/es), praeteritum,
partizip, hilfsverb (haben | sein | beide).

Only the entry's own top-level `forms` are read (the ones without a
`source` key); the Flexion-table rows repeat them with more tags.
"""

import argparse
import gzip
import json
import sys

THIRD_PERSON = {"er", "es"}  # "er, sie, es"; impersonal verbs list only "es"


def _first_person_or_third(form):
    pronouns = set(form.get("pronouns", []))
    return bool(pronouns & (THIRD_PERSON | {"ich"}))


def merge_entries(entries):
    """Group entries by word. Several entries of one word (one per sense
    group) are merged: the first value of each form wins, the auxiliaries
    are the union."""
    merged = {}
    for entry in entries:
        word = entry["word"]
        m = merged.setdefault(word, {"word": word, "praesens": [], "praeteritum": [], "partizip": [], "aux": set()})
        for form in entry.get("forms", []):
            if "source" in form:
                continue
            tags = form.get("tags", [])
            text = form["form"]
            pronouns = set(form.get("pronouns", []))
            if tags == ["present"] and pronouns & THIRD_PERSON:
                m["praesens"].append(text)
            elif tags == ["past"] and _first_person_or_third(form):
                m["praeteritum"].append(text)
            elif sorted(tags) == ["participle-2", "perfect"]:
                m["partizip"].append(text)
            elif sorted(tags) == ["auxiliary", "perfect"] and text in ("haben", "sein"):
                m["aux"].add(text)
    return merged


def row_of(m):
    """(verb, praesens, praeteritum, partizip, hilfsverb), or None when a field is missing."""
    word = m["word"]
    if not (m["praesens"] and m["praeteritum"] and m["partizip"] and m["aux"]):
        return None
    # A modal verb lists its replacement infinitive ("können") as a participle too.
    participles = [p for p in m["partizip"] if p != word] or m["partizip"]
    aux = "beide" if len(m["aux"]) == 2 else next(iter(m["aux"]))
    return (word, m["praesens"][0], m["praeteritum"][0], participles[0], aux)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--input", required=True, help="de-extract.jsonl.gz")
    parser.add_argument("--output", default="verb_forms.tsv")
    args = parser.parse_args()

    opener = gzip.open if args.input.endswith(".gz") else open
    entries = []
    with opener(args.input, "rt", encoding="utf-8") as handle:
        for line in handle:
            if '"pos": "verb"' not in line or '"lang_code": "de"' not in line:
                continue
            entry = json.loads(line)
            if entry.get("pos") == "verb" and entry.get("lang_code") == "de" and entry.get("forms"):
                entries.append({"word": entry["word"], "forms": entry["forms"]})

    merged = merge_entries(entries)
    written = 0
    with open(args.output, "w", encoding="utf-8") as out:
        for word in sorted(merged):
            row = row_of(merged[word])
            if row and all("\t" not in field and field for field in row):
                out.write("\t".join(row) + "\n")
                written += 1
    print(f"{len(merged)} verbs read, {written} written to {args.output}", file=sys.stderr)


if __name__ == "__main__":
    main()
