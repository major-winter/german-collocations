"""Declension rules for the noun table (spec: docs/superpowers/specs/2026-12-03-noun-declension-design.md,
section "Design -> Data: the extractor").

Wiktionary's case cells are only checked, never trusted blindly and never
extended: a wrong form is worse than a missing one, so whenever a rule does
not fit, the function returns no row (or no plural cells).
"""

CASES = ("nominative", "accusative", "dative", "genitive")
NUMBERS = ("singular", "plural")
_UNCHANGED_DATIVE_ENDINGS = ("n", "s", "a", "i", "o", "u", "y")


def case_forms(entry):
    """{(case, number): [forms]} from top-level forms with exactly one case and one number tag.

    Flexion-table rows (with a `source` key) and forms with extra tags
    (archaic, colloquial, ...) are ignored. File order, de-duplicated.
    """
    out = {}
    for f in entry.get("forms") or []:
        if "source" in f:
            continue
        tags = f.get("tags") or []
        if len(tags) != 2:
            continue
        cases = [t for t in tags if t in CASES]
        numbers = [t for t in tags if t in NUMBERS]
        if len(cases) != 1 or len(numbers) != 1:
            continue
        forms = out.setdefault((cases[0], numbers[0]), [])
        if f["form"] not in forms:
            forms.append(f["form"])
    return out


def is_adjectival(entry):
    """True when any form's raw_tags names an adjective declension ("schwache Deklination ...")."""
    return any("Deklination" in r for f in entry.get("forms") or [] for r in f.get("raw_tags") or [])


def dative_plural(plural):
    """The dative plural by grammar: unchanged after n, s, a, i, o, u, y; else plus n."""
    return plural if plural.endswith(_UNCHANGED_DATIVE_ENDINGS) else plural + "n"


def choose_declension(word, article, cells, genitiv, plural):
    """Pick one form per cell. Returns (row, reason); row is None when no rule fits.

    The row is (nom_sg, akk_sg, dat_sg, gen_sg, nom_pl, akk_pl, dat_pl, gen_pl),
    with None for the four plural cells when the noun is singular-only.
    `cells` is case_forms merged over all entries of the app's gender;
    `genitiv` and `plural` are the live noun_forms values (first plural).
    """
    no_plural = (None,) * 4
    nom = cells.get(("nominative", "singular"), [])
    acc = cells.get(("accusative", "singular"), [])
    dat = cells.get(("dative", "singular"), [])
    gen = cells.get(("genitive", "singular"), [])

    candidates = [word, genitiv or "", plural or ""] + nom + acc + dat + gen
    if any(" " in c for c in candidates):
        return None, "space in a form"
    if word not in nom:
        return None, "nominative not listed"
    if not acc or not dat or not gen:
        return None, "singular case missing"

    if article == "die":
        if word not in acc or word not in dat or word not in gen:
            return None, "feminine form differs"
        singular = (word,) * 4
    else:
        if not genitiv:
            return None, "no live genitive"
        if genitiv not in gen:
            return None, "live genitive not listed"
        if genitiv.endswith("ns"):
            d = genitiv[:-1]
            if d not in dat:
                return None, "mixed: dat mismatch"
            a = word if article == "das" else d
            if a not in acc:
                return None, "mixed: acc mismatch"
            singular = (word, a, d, genitiv)
        elif genitiv.endswith("n"):
            if genitiv not in acc or genitiv not in dat:
                return None, "weak: acc/dat mismatch"
            singular = (word, genitiv, genitiv, genitiv)
        elif genitiv.endswith("s"):
            if word not in acc or word not in dat:
                return None, "strong: nominative not among acc/dat"
            singular = (word, word, word, genitiv)
        else:
            return None, "genitive of unknown type"

    if not plural:
        return singular + no_plural, "singular: no plural"
    if not all(plural in cells.get((c, "plural"), []) for c in ("nominative", "accusative", "genitive")):
        return singular + no_plural, "singular: plural not listed"
    dat_pl = dative_plural(plural)
    if dat_pl not in cells.get(("dative", "plural"), []):
        return singular + no_plural, "singular: dative plural mismatch"
    return singular + (plural, plural, dat_pl, plural), "full"
