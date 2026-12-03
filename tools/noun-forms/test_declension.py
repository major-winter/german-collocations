"""Tests for the declension rules, on entry shapes copied from the kaikki.org German extract."""

import unittest
import tempfile

import extract_noun_forms
from declension import build_declensions, case_forms, choose_declension, dative_plural, is_adjectival


def entry(word, gender, forms, raw_tags=None):
    """A wiktextract noun entry. `forms` is a list of (form, case, number) tuples.

    Every form carries two tags plus an article, as in the real extract. A
    Flexion-table row (with a `source` key) is added and must be ignored.
    """
    out = [{"form": f, "tags": [case, number], "article": "x"} for f, case, number in forms]
    if raw_tags:
        out.append({"form": word + "r", "tags": ["nominative", "singular"], "raw_tags": raw_tags})
    out.append({"form": "Flexionszeile", "tags": ["nominative", "plural"], "source": "Flexion:" + word})
    return {"word": word, "pos": "noun", "lang_code": "de", "tags": [gender], "forms": out}


def sg(nom, acc, dat, gen):
    """Singular forms, each argument a list of forms."""
    rows = []
    for case, forms in (("nominative", nom), ("accusative", acc), ("dative", dat), ("genitive", gen)):
        rows += [(f, case, "singular") for f in forms]
    return rows


def pl(nom, acc, dat, gen):
    rows = []
    for case, forms in (("nominative", nom), ("accusative", acc), ("dative", dat), ("genitive", gen)):
        rows += [(f, case, "plural") for f in forms]
    return rows


def cells_of(word, gender, forms):
    return case_forms(entry(word, gender, forms))


def tisch_cells(dat_pl=("Tischen",)):
    return cells_of(
        "Tisch", "masculine",
        sg(["Tisch"], ["Tisch"], ["Tisch", "Tische"], ["Tisches", "Tischs"])
        + pl(["Tische"], ["Tische"], list(dat_pl), ["Tische"]),
    )


class CaseFormsTests(unittest.TestCase):
    def test_source_rows_and_three_tag_forms_are_ignored(self):
        e = entry("Tisch", "masculine", sg(["Tisch"], ["Tisch"], ["Tisch"], ["Tisches"]))
        e["forms"].append({"form": "Tische", "tags": ["dative", "singular", "archaic"]})
        cells = case_forms(e)
        self.assertEqual(cells[("dative", "singular")], ["Tisch"])
        self.assertNotIn(("nominative", "plural"), cells)

    def test_forms_are_in_file_order_and_de_duplicated(self):
        e = entry("Tisch", "masculine", [("Tisch", "dative", "singular"), ("Tische", "dative", "singular"),
                                         ("Tisch", "dative", "singular")])
        self.assertEqual(case_forms(e)[("dative", "singular")], ["Tisch", "Tische"])


class AdjectivalTests(unittest.TestCase):
    def test_adjectival_noun_is_detected_by_raw_tags(self):
        bekannte = entry("Bekannte", "masculine", sg(["Bekannte"], ["Bekannten"], ["Bekannten"], ["Bekannten"]),
                         raw_tags=["schwache Deklination mit bestimmtem Artikel"])
        student = entry("Student", "masculine", sg(["Student"], ["Studenten"], ["Studenten"], ["Studenten"]))
        self.assertTrue(is_adjectival(bekannte))
        self.assertFalse(is_adjectival(student))


class DativePluralTests(unittest.TestCase):
    def test_dative_plural_by_grammar(self):
        for plural, dat in [("Kinder", "Kindern"), ("Zimmer", "Zimmern"), ("Autos", "Autos"), ("Frauen", "Frauen"),
                            ("Museen", "Museen"), ("Euro", "Euro"), ("Lexika", "Lexika"), ("Boni", "Boni")]:
            self.assertEqual(dative_plural(plural), dat)


class ChooseDeclensionTests(unittest.TestCase):
    def test_strong_noun_drops_the_archaic_dative_e(self):
        self.assertEqual(
            choose_declension("Tisch", "der", tisch_cells(), "Tisches", "Tische"),
            (("Tisch", "Tisch", "Tisch", "Tisches", "Tische", "Tische", "Tischen", "Tische"), "full"),
        )

    def test_weak_noun_never_takes_the_bare_colloquial_form(self):
        cells = cells_of(
            "Nachbar", "masculine",
            sg(["Nachbar"], ["Nachbarn", "Nachbar"], ["Nachbarn", "Nachbar"], ["Nachbarn"])
            + pl(["Nachbarn"], ["Nachbarn"], ["Nachbarn"], ["Nachbarn"]),
        )
        row, reason = choose_declension("Nachbar", "der", cells, "Nachbarn", "Nachbarn")
        self.assertEqual(row, ("Nachbar", "Nachbarn", "Nachbarn", "Nachbarn",
                               "Nachbarn", "Nachbarn", "Nachbarn", "Nachbarn"))
        self.assertEqual(reason, "full")

    def test_mixed_neuter_herz(self):
        cells = cells_of(
            "Herz", "neuter",
            sg(["Herz"], ["Herz"], ["Herzen", "Herz"], ["Herzens"]) + pl(["Herzen"], ["Herzen"], ["Herzen"], ["Herzen"]),
        )
        row, _ = choose_declension("Herz", "das", cells, "Herzens", "Herzen")
        self.assertEqual(row, ("Herz", "Herz", "Herzen", "Herzens", "Herzen", "Herzen", "Herzen", "Herzen"))

    def test_mixed_masculine_name(self):
        cells = cells_of(
            "Name", "masculine",
            sg(["Name"], ["Namen"], ["Namen"], ["Namens"]) + pl(["Namen"], ["Namen"], ["Namen"], ["Namen"]),
        )
        row, _ = choose_declension("Name", "der", cells, "Namens", "Namen")
        self.assertEqual(row, ("Name", "Namen", "Namen", "Namens", "Namen", "Namen", "Namen", "Namen"))

    def _frage_cells(self):
        return cells_of(
            "Frage", "feminine",
            sg(["Frage"], ["Frage"], ["Frage"], ["Frage"]) + pl(["Fragen"], ["Fragen"], ["Fragen"], ["Fragen"]),
        )

    def test_feminine_singular_is_the_nominative_four_times(self):
        row, reason = choose_declension("Frage", "die", self._frage_cells(), None, "Fragen")
        self.assertEqual(row, ("Frage",) * 4 + ("Fragen",) * 4)
        self.assertEqual(reason, "full")

    def test_feminine_whose_live_plural_equals_the_singular_is_singular_only(self):
        # Latte: the live #101 plural "Latte" is wrong (should be Latten); the dative rule would
        # pass because "Latten" is listed, mixing two lexemes in one column.
        cells = cells_of(
            "Latte", "feminine",
            sg(["Latte"], ["Latte"], ["Latte"], ["Latte"])
            + pl(["Latte", "Latten"], ["Latte", "Latten"], ["Latten"], ["Latte", "Latten"]),
        )
        row, reason = choose_declension("Latte", "die", cells, None, "Latte")
        self.assertEqual(row, ("Latte",) * 4 + (None,) * 4)
        self.assertEqual(reason, "singular: feminine plural equals singular")

    def test_feminine_without_a_live_row_is_singular_only(self):
        row, reason = choose_declension("Frage", "die", self._frage_cells(), None, None)
        self.assertEqual(row, ("Frage",) * 4 + (None,) * 4)
        self.assertEqual(reason, "singular: no plural")

    def test_feminine_form_that_differs_gives_no_row(self):
        cells = cells_of("Frau", "feminine", sg(["Frau"], ["Frau"], ["Frau"], ["Frauen"]))
        self.assertEqual(choose_declension("Frau", "die", cells, None, None), (None, "feminine form differs"))

    def test_masculine_without_a_live_genitive_has_no_row(self):
        self.assertEqual(choose_declension("Tisch", "der", tisch_cells(), None, "Tische"),
                         (None, "no live genitive"))

    def test_live_genitive_not_listed_gives_no_row(self):
        self.assertEqual(choose_declension("Tisch", "der", tisch_cells(), "Tischs2", "Tische"),
                         (None, "live genitive not listed"))

    def test_genitive_of_unknown_type_gives_no_row(self):
        cells = cells_of("Foo", "masculine", sg(["Foo"], ["Foo"], ["Foo"], ["Foos", "Foo"]))
        self.assertEqual(choose_declension("Foo", "der", cells, "Foo", None), (None, "genitive of unknown type"))

    def test_weak_mismatch_and_strong_mismatch(self):
        weak = cells_of("Nachbar", "masculine", sg(["Nachbar"], ["Nachbar"], ["Nachbarn"], ["Nachbarn"]))
        self.assertEqual(choose_declension("Nachbar", "der", weak, "Nachbarn", None), (None, "weak: acc/dat mismatch"))
        strong = cells_of("Tisch", "masculine", sg(["Tisch"], ["Tische"], ["Tische"], ["Tisches"]))
        self.assertEqual(choose_declension("Tisch", "der", strong, "Tisches", None),
                         (None, "strong: nominative not among acc/dat"))

    def test_mixed_mismatches(self):
        no_dat = cells_of("Name", "masculine", sg(["Name"], ["Namen"], ["Name"], ["Namens"]))
        self.assertEqual(choose_declension("Name", "der", no_dat, "Namens", None), (None, "mixed: dat mismatch"))
        no_acc = cells_of("Name", "masculine", sg(["Name"], ["Name"], ["Namen"], ["Namens"]))
        self.assertEqual(choose_declension("Name", "der", no_acc, "Namens", None), (None, "mixed: acc mismatch"))

    def test_missing_nominative_or_singular_case(self):
        cells = cells_of("Tisch", "masculine", sg(["Tische"], ["Tisch"], ["Tisch"], ["Tisches"]))
        self.assertEqual(choose_declension("Tisch", "der", cells, "Tisches", None), (None, "nominative not listed"))
        cells = cells_of("Tisch", "masculine", sg(["Tisch"], ["Tisch"], [], ["Tisches"]))
        self.assertEqual(choose_declension("Tisch", "der", cells, "Tisches", None), (None, "singular case missing"))

    def test_no_live_plural_is_singular_only(self):
        row, reason = choose_declension("Tisch", "der", tisch_cells(), "Tisches", None)
        self.assertEqual(row, ("Tisch", "Tisch", "Tisch", "Tisches") + (None,) * 4)
        self.assertEqual(reason, "singular: no plural")

    def test_plural_not_listed_is_singular_only(self):
        row, reason = choose_declension("Tisch", "der", tisch_cells(), "Tisches", "Tischer")
        self.assertEqual(row, ("Tisch", "Tisch", "Tisch", "Tisches") + (None,) * 4)
        self.assertEqual(reason, "singular: plural not listed")

    def test_a_listed_dative_plural_that_breaks_the_rule_drops_the_plural_cells(self):
        cells = cells_of(
            "Quiz", "neuter",
            sg(["Quiz"], ["Quiz"], ["Quiz"], ["Quiz", "Quizzes"]) + pl(["Quizze"], ["Quizze"], ["Quiz"], ["Quizze"]),
        )
        row, reason = choose_declension("Quiz", "das", cells, "Quizzes", "Quizze")
        self.assertEqual(row, ("Quiz", "Quiz", "Quiz", "Quizzes") + (None,) * 4)
        self.assertEqual(reason, "singular: dative plural mismatch")

    def test_a_form_with_a_space_gives_no_row(self):
        cells = cells_of("Bekannte", "masculine", sg(["die Bekannte"], ["Bekannten"], ["Bekannten"], ["Bekannten"]))
        self.assertEqual(choose_declension("Bekannte", "der", cells, "Bekannten", None), (None, "space in a form"))

    def test_build_declensions_uses_the_live_first_plural_and_skips_adjectival_entries(self):
        wort = entry("Wort", "neuter",
                     sg(["Wort"], ["Wort"], ["Wort"], ["Wortes"])
                     + pl(["Worte", "Wörter"], ["Worte", "Wörter"], ["Worten", "Wörtern"], ["Worte", "Wörter"]))
        bekannte = entry("Bekannte", "feminine",
                         sg(["Bekannte"], ["Bekannte"], ["Bekannten"], ["Bekannten"]),
                         raw_tags=["schwache Deklination"])
        tisch = entry("Tisch", "masculine", sg(["Tisch"], ["Tisch"], ["Tisch"], ["Tisches"]))
        raw = {"Wort": [wort], "Bekannte": [bekannte], "Tisch": [tisch]}
        articles = {"Wort": "das", "Bekannte": "die", "Tisch": "die"}
        live = {"Wort": ("Wortes", "Worte / Wörter")}
        rows, reasons = build_declensions(raw, articles, live)
        self.assertEqual(rows, [("Wort", "Wort", "Wort", "Wort", "Wortes",
                                 "Worte", "Worte", "Worten", "Worte")])
        self.assertEqual(reasons["adjectival noun"], 1)
        self.assertEqual(reasons["no entry of the app's gender"], 1)
        self.assertEqual(reasons["full"], 1)

    def test_a_feminine_lab_noun_without_a_live_row_is_singular_only(self):
        e = entry("Frage", "feminine", sg(["Frage"], ["Frage"], ["Frage"], ["Frage"]))
        rows, reasons = build_declensions({"Frage": [e]}, {"Frage": "die"}, {})
        self.assertEqual(rows, [("Frage", "Frage", "Frage", "Frage", "Frage", "", "", "", "")])
        self.assertEqual(reasons["singular: no plural"], 1)

    def test_a_live_masculine_noun_with_no_plural_is_singular_only(self):
        e = entry("Tisch", "masculine", sg(["Tisch"], ["Tisch"], ["Tisch"], ["Tisches"]))
        rows, reasons = build_declensions({"Tisch": [e]}, {"Tisch": "der"}, {"Tisch": ("Tisches", None)})
        self.assertEqual(rows, [("Tisch", "Tisch", "Tisch", "Tisch", "Tisches", "", "", "", "")])
        self.assertEqual(reasons["singular: no plural"], 1)

    def test_read_live_noun_forms_raises_on_a_malformed_line_and_on_an_empty_file(self):
        def read(text):
            with tempfile.NamedTemporaryFile("w", suffix=".tsv", encoding="utf-8") as f:
                f.write(text)
                f.flush()
                return extract_noun_forms.read_live_noun_forms(f.name)
        self.assertEqual(read("Tisch\tTisches\tTische\tf\n"), {"Tisch": ("Tisches", "Tische")})
        with self.assertRaisesRegex(ValueError, ":2:"):
            read("Tisch\tTisches\tTische\tf\nWort\tWortes\tWorte\n")
        with self.assertRaises(ValueError):
            read("")


if __name__ == "__main__":
    unittest.main()
