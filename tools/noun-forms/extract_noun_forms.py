"""Extract noun forms and adjective degrees from the German Wiktionary.

Offline, laptop only, stdlib only (decision #101, twin of #94). Reads the
wiktextract JSONL of the German edition (`de-extract.jsonl.gz`, see README.md),
the app's own words (heads file), and the corpus's surface counts, and writes

  noun_forms.tsv       noun, genitiv, plural, kein_plural (t | f)
  adjective_forms.tsv  adjective, komparativ, superlativ

Wiktionary lists forms; the corpus decides which to show. The rule and its
numbers are in docs/superpowers/specs/2026-11-29-noun-forms-and-degrees-design.md.
A form is never shown only because Wiktionary lists it.
"""

import argparse
import gzip
import json
import sys

from declension import build_declensions

# ---------------------------------------------------------------- the rule

# A noun with a lemma frequency of at least this and no plural form with
# PLURAL_FLOOR_HITS corpus hits shows no plural (Wiktionary lists one that
# nobody uses, or the corpus never needs it).
FLOOR_NOUN_FREQUENCY = 100
PLURAL_FLOOR_HITS = 3
# A plural spelled like the singular (Zimmer, Euro) wins when the other
# plural has under this share of the singular's corpus count (zehn Euro).
INVARIANT_SHARE = 0.10
# A second plural (Worte / Wörter) needs this many hits and this share of
# the first, and must not be another case of the singular.
SECOND_MIN_HITS = 10
SECOND_MIN_SHARE = 0.05
# Adjective degrees need this many corpus hits (declined comparative plus
# the superlative's forms). The bare comparative surface never counts:
# "russischer" is also "ein russischer Soldat".
DEGREE_MIN_HITS = 2
ADJECTIVE_ENDINGS = ("e", "en", "em", "es")

GENDER_ARTICLE = {"masculine": "der", "feminine": "die", "neuter": "das"}

# Hand lists: an explicit exception to "boring and minimal". Each entry is
# here because the corpus rule is known to be wrong for it.
# plural=None shows no plural (and says nothing); a string is shown as is.
_MONTHS = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August",
           "September", "Oktober", "November", "Dezember"]
_WEEKDAYS = ["Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag", "Sonntag"]
NOUN_OVERRIDES = {
    # "Social Media" is the English word, not a second plural.
    "Medium": {"plural": "Medien"},
    # "Praktiken" is the plural of Praktik, which Wiktionary lists under Praxis.
    "Praxis": {"plural": "Praxen"},
    # A second Gläubiger entry carries the forms of der Gläubige (believer),
    # whose plural "Gläubige" outnumbers the invariant "Gläubiger" (creditor)
    # in the corpus (65 vs 104 hits, over the 10 % share).
    "Gläubiger": {"plural": "Gläubiger"},
    # A second Latte entry is the coffee (der/die Latte, plural Latte); the
    # bar of "die Latte hoch legen" takes Latten, which has only 4 hits.
    "Latte": {"plural": "Latten"},
    # The corpus has Junis, Julis, Auguste, Sonntage from rare use; learners
    # do not need them.
    **{name: {"plural": None} for name in _MONTHS + _WEEKDAYS},
}

# Suppletive adjectives that the extract lacks or lists without degrees.
# Written regardless of the corpus.
ADJECTIVE_OVERRIDES = {
    "viel": ("mehr", "am meisten"),
    "wenig": ("weniger", "am wenigsten"),
    "gern": ("lieber", "am liebsten"),
    "bald": ("eher", "am ehesten"),
    "oft": ("öfter", "am häufigsten"),
}


# ----------------------------------------------------------- reading entries

def _unique(items):
    out = []
    for item in items:
        if item not in out:
            out.append(item)
    return out


def _forms_with_tags(entry, case, number):
    """Top-level forms tagged exactly {case, number} (the Flexion-table rows
    carry a `source` key and more tags; `obsolete`, `rare` and the like add
    a third tag and drop out)."""
    out = []
    for form in entry.get("forms") or []:
        tags = form.get("tags", [])
        if "source" not in form and len(tags) == 2 and case in tags and number in tags:
            out.append(form["form"])
    return _unique(out)


def parse_noun_entry(entry):
    """The noun entry's gender article and forms, or None for a stub."""
    tags = entry.get("tags") or []
    if "form-of" in tags or "alt-of" in tags:
        return None
    genders = [GENDER_ARTICLE[t] for t in tags if t in GENDER_ARTICLE]
    if not genders:
        for sense in entry.get("senses") or []:
            genders += [GENDER_ARTICLE[t] for t in sense.get("tags", []) if t in GENDER_ARTICLE]
    singular = _forms_with_tags(entry, "nominative", "singular")
    plural = _forms_with_tags(entry, "nominative", "plural")
    if not (singular or plural):
        return None
    return {
        "article": genders[0] if genders else None,
        "singular": singular,
        "genitive": _forms_with_tags(entry, "genitive", "singular"),
        "plural": plural,
        "other_cases": _forms_with_tags(entry, "dative", "singular")
        + _forms_with_tags(entry, "accusative", "singular"),
    }


def parse_adjective_entry(entry):
    tags = entry.get("tags") or []
    if "form-of" in tags or "alt-of" in tags:
        return None
    forms = [f for f in entry.get("forms") or [] if "source" not in f]
    return {
        "comparative": [f["form"] for f in forms if f.get("tags") == ["comparative"]],
        "superlative": [f["form"] for f in forms if f.get("tags") == ["superlative"]],
    }


# ------------------------------------------------------------- the nouns

def _stem(genitive):
    if genitive.endswith("es"):
        return genitive[:-2]
    if genitive.endswith("s"):
        return genitive[:-1]
    return genitive


def choose_noun(word, article, entries, counts, frequency):
    """(genitiv, plural, kein_plural) for a lab noun, or None when no entry of
    the app's gender exists. genitiv and plural are strings or None."""
    mine = [e for e in entries if e["article"] == article]
    if not mine:
        return None

    singular = _unique([f for e in mine for f in e["singular"]])
    other_cases = {f for e in mine for f in e["other_cases"] + e["genitive"]}
    listed = _unique([f for e in mine for f in e["plural"]])
    candidates = [f for f in listed if " " not in f]
    non_singular = [f for f in candidates if f not in singular]
    # A plural spelled like the singular is kept only when no other candidate
    # is attested: its corpus count is the singular's.
    if (non_singular and len(non_singular) < len(candidates)
            and max(counts.get(f, 0) for f in non_singular)
            < max(PLURAL_FLOOR_HITS, INVARIANT_SHARE * counts.get(word, 0))):
        candidates = [f for f in candidates if f in singular]
    else:
        candidates = non_singular or candidates

    plural = []
    if candidates:
        attested = any(counts.get(f, 0) for f in candidates)
        ordered = sorted(candidates, key=lambda f: -counts.get(f, 0)) if attested else candidates
        top = ordered[0]
        if top in singular:  # an invariant plural
            plural = [top]
        elif frequency >= FLOOR_NOUN_FREQUENCY and counts.get(top, 0) < PLURAL_FLOOR_HITS:
            plural = []
        else:
            plural = [top]
            for form in ordered[1:]:
                hits = counts.get(form, 0)
                if (form not in other_cases and form not in singular
                        and hits >= SECOND_MIN_HITS and hits >= SECOND_MIN_SHARE * counts.get(top, 0)):
                    plural.append(form)
    # Wiktionary itself lists no plural: say so. Where the floor hid one, stay silent.
    kein_plural = not listed

    genitive = None
    if article != "die":
        found = [g for g in _unique([f for e in mine for f in e["genitive"]]) if " " not in g]
        found = [g for g in found if g not in singular] or found
        if found:
            if len({_stem(g) for g in found}) == 1:
                # Same stem (Raums / Raumes): the more frequent; ties and no evidence: first.
                genitive = max(found, key=lambda g: counts.get(g, 0))
            else:
                # Weak and mixed nouns (Herrn, Nachbarn, Herzens): the corpus would count the plural.
                genitive = found[0]

    plural_text = " / ".join(plural) if plural else None
    override = NOUN_OVERRIDES.get(word)
    if override is not None:
        plural_text = override["plural"]
        kein_plural = False
    return genitive, plural_text, kein_plural


# --------------------------------------------------------- the adjectives

def _declined(stem, counts):
    return sum(counts.get(stem + ending, 0) for ending in ADJECTIVE_ENDINGS)


def _superlative_stem(superlative):
    form = superlative[3:] if superlative.startswith("am ") else superlative
    return form[:-2] if form.endswith("en") else form


def choose_adjective(word, entries, counts):
    """(komparativ, superlativ), or None without both degrees or without corpus evidence."""
    comparatives = _unique([f for e in entries for f in e["comparative"]])
    superlatives = _unique([f for e in entries for f in e["superlative"]])
    if not comparatives or not superlatives:
        return None
    # Never the bare comparative surface: only its declined forms count.
    comparative_hits = [(_declined(c, counts), c) for c in comparatives]
    # The superlative's surface ("besten") and its declined forms (beste,
    # bestem, bestes): a single hit of the -sten form is evidence, since
    # "der beste" and "am besten" cannot be read as another word.
    superlative_hits = [
        (counts.get(s[3:] if s.startswith("am ") else s, 0) + _declined(_superlative_stem(s), counts), s)
        for s in superlatives
    ]
    best_comparative = max(comparative_hits, key=lambda x: x[0])  # first wins ties
    best_superlative = max(superlative_hits, key=lambda x: x[0])
    if best_comparative[0] + best_superlative[0] < DEGREE_MIN_HITS:
        return None
    return best_comparative[1], best_superlative[1]


# ---------------------------------------------------------------- the files

def read_entries(path, raw_nouns=None, raw_wanted=None):
    """Yield (pos, word, parsed entry) for German noun and adjective entries.

    When `raw_nouns` is a dict, the raw entries of the nouns in `raw_wanted`
    are also collected into it (one pass over the extract; the declension
    rules need the raw forms)."""
    opener = gzip.open if path.endswith(".gz") else open
    with opener(path, "rt", encoding="utf-8") as handle:
        for line in handle:
            if '"lang_code": "de"' not in line or not ('"pos": "noun"' in line or '"pos": "adj"' in line):
                continue
            entry = json.loads(line)
            if entry.get("lang_code") != "de":
                continue
            if entry.get("pos") == "noun":
                tags = entry.get("tags") or []
                if (raw_nouns is not None and entry["word"] in raw_wanted
                        and "form-of" not in tags and "alt-of" not in tags):
                    raw_nouns.setdefault(entry["word"], []).append(entry)
                parsed = parse_noun_entry(entry)
            elif entry.get("pos") == "adj":
                parsed = parse_adjective_entry(entry)
            else:
                continue
            if parsed is not None:
                yield entry["pos"], entry["word"], parsed


def read_counts(path):
    counts = {}
    with open(path, encoding="utf-8") as handle:
        for line in handle:
            fields = line.rstrip("\n").split("\t")
            if len(fields) == 3 and fields[2].isdigit():
                counts[fields[1]] = counts.get(fields[1], 0) + int(fields[2])
    return counts


def read_heads(path):
    """{'noun': {lemma: frequency}, 'adj': {lemma: frequency}}"""
    heads = {"noun": {}, "adj": {}}
    with open(path, encoding="utf-8") as handle:
        for line in handle:
            fields = line.rstrip("\n").split("\t")
            if len(fields) == 3 and fields[0] in heads:
                heads[fields[0]][fields[1]] = int(fields[2])
    return heads


def read_articles(path):
    articles = {}
    with open(path, encoding="utf-8") as handle:
        for line in handle:
            fields = line.rstrip("\n").split("\t")
            if len(fields) == 2:
                articles[fields[0]] = fields[1]
    return articles


def build(entries, articles, heads, counts):
    """(noun rows, adjective rows), each sorted by headword."""
    nouns, adjectives = {}, {}
    for pos, word, parsed in entries:
        if pos == "noun" and word in articles:
            nouns.setdefault(word, []).append(parsed)
        elif pos == "adj" and word in heads["adj"]:
            adjectives.setdefault(word, []).append(parsed)

    noun_rows = []
    for word in sorted(articles):
        chosen = choose_noun(word, articles[word], nouns.get(word, []), counts, heads["noun"].get(word, 0))
        if chosen is None:
            continue
        genitive, plural, kein_plural = chosen
        if genitive or plural or kein_plural:
            noun_rows.append((word, genitive or "", plural or "", "t" if kein_plural else "f"))

    adjective_rows = {}
    for word, parsed in adjectives.items():
        chosen = choose_adjective(word, parsed, counts)
        if chosen:
            adjective_rows[word] = chosen
    adjective_rows.update(ADJECTIVE_OVERRIDES)
    return noun_rows, [(word, *adjective_rows[word]) for word in sorted(adjective_rows)]


def _write(path, rows):
    with open(path, "w", encoding="utf-8") as out:
        for row in rows:
            if any("\t" in field or "\n" in field for field in row):
                raise ValueError(f"tab or newline in {row!r}")
            out.write("\t".join(row) + "\n")


def read_live_noun_forms(path):
    """{noun: (genitiv or None, plural text or None)} from the live noun_forms.tsv."""
    live = {}
    with open(path, encoding="utf-8") as handle:
        for number, line in enumerate(handle, 1):
            fields = line.rstrip("\n").split("\t")
            if len(fields) != 4:
                raise ValueError(f"{path}:{number}: expected 4 fields, got {len(fields)}")
            live[fields[0]] = (fields[1] or None, fields[2] or None)
    if not live:
        raise ValueError(f"{path}: no rows read")
    return live


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--input", required=True, help="de-extract.jsonl.gz")
    parser.add_argument("--words", required=True, help="deu_news_2025_1M-words.txt (id, word, count)")
    parser.add_argument("--articles", required=True, help="lab_noun_genders.tsv (noun, article)")
    parser.add_argument("--heads", required=True, help="noun_forms_heads.tsv (kind, lemma, frequency; see README)")
    parser.add_argument("--noun-output", default="noun_forms.tsv")
    parser.add_argument("--adjective-output", default="adjective_forms.tsv")
    parser.add_argument("--live-noun-forms", help="the live noun_forms.tsv (read only); required with --declension-output")
    parser.add_argument("--declension-output", help="noun_declensions.tsv (noun + 8 case cells); off by default")
    args = parser.parse_args()
    if args.declension_output and not args.live_noun_forms:
        parser.error("--declension-output needs --live-noun-forms")

    counts = read_counts(args.words)
    articles = read_articles(args.articles)
    heads = read_heads(args.heads)
    raw_nouns = {} if args.declension_output else None
    noun_rows, adjective_rows = build(read_entries(args.input, raw_nouns, articles), articles, heads, counts)
    _write(args.noun_output, noun_rows)
    _write(args.adjective_output, adjective_rows)
    print(f"{len(articles)} lab nouns -> {len(noun_rows)} rows in {args.noun_output}; "
          f"{len(heads['adj'])} adjectives -> {len(adjective_rows)} rows in {args.adjective_output}",
          file=sys.stderr)
    if args.declension_output:
        live = read_live_noun_forms(args.live_noun_forms)
        rows, reasons = build_declensions(raw_nouns, articles, live)
        _write(args.declension_output, rows)
        for reason, n in reasons.most_common():
            print(f"{n:6d}  {reason}", file=sys.stderr)
        print(f"{len(rows)} rows in {args.declension_output}", file=sys.stderr)


if __name__ == "__main__":
    main()
