import unittest

from extract_verb_forms import merge_entries, row_of


def entry(word, forms):
    return {"word": word, "pos": "verb", "lang_code": "de", "forms": forms}


def f(form, tags, pronouns=None, **extra):
    d = {"form": form, "tags": tags}
    if pronouns:
        d["pronouns"] = pronouns
    d.update(extra)
    return d


TREFFEN = entry("treffen", [
    f("treffe", ["present"], ["ich"]),
    f("trifft", ["present"], ["er", "sie", "es"]),
    f("traf", ["past"], ["ich"]),
    f("träfe", ["subjunctive-ii"], ["ich"]),
    f("getroffen", ["participle-2", "perfect"]),
    f("haben", ["auxiliary", "perfect"]),
    # table rows with a source are ignored
    f("getroffen", ["participle", "perfect", "passive"], source="Flexion:treffen"),
])

FAHREN = entry("fahren", [
    f("fährt", ["present"], ["er", "sie", "es"]),
    f("fuhr", ["past"], ["ich"]),
    f("gefahren", ["participle-2", "perfect"]),
    f("sein", ["auxiliary", "perfect"]),
    f("haben", ["auxiliary", "perfect"]),
])


class ExtractTest(unittest.TestCase):
    def test_regular_strong_verb(self):
        self.assertEqual(row_of(merge_entries([TREFFEN])["treffen"]),
                         ("treffen", "trifft", "traf", "getroffen", "haben"))

    def test_both_auxiliaries(self):
        self.assertEqual(row_of(merge_entries([FAHREN])["fahren"])[4], "beide")

    def test_separable_verb_keeps_particle(self):
        e = entry("anfangen", [
            f("fängt an", ["present"], ["er", "sie", "es"]),
            f("fing an", ["past"], ["ich"]),
            f("angefangen", ["participle-2", "perfect"]),
            f("haben", ["auxiliary", "perfect"]),
        ])
        self.assertEqual(row_of(merge_entries([e])["anfangen"]),
                         ("anfangen", "fängt an", "fing an", "angefangen", "haben"))

    def test_modal_prefers_participle_that_is_not_the_infinitive(self):
        a = entry("können", [f("kann", ["present"], ["er", "sie", "es"]), f("konnte", ["past"], ["ich"]),
                             f("können", ["participle-2", "perfect"]), f("haben", ["auxiliary", "perfect"])])
        b = entry("können", [f("kann", ["present"], ["er", "sie", "es"]), f("konnte", ["past"], ["ich"]),
                             f("gekonnt", ["participle-2", "perfect"]), f("haben", ["auxiliary", "perfect"])])
        self.assertEqual(row_of(merge_entries([a, b])["können"])[3], "gekonnt")

    def test_first_variant_wins_and_variants_are_skipped(self):
        e = entry("werden", [
            f("wird", ["present"], ["er", "sie", "es"]),
            f("wurde", ["past"], ["ich"]), f("ward", ["past"], ["ich"]),
            f("geworden", ["participle-2", "perfect"]), f("worden", ["participle-2", "perfect"]),
            f("sein", ["auxiliary", "perfect"]),
            f("wirt", ["variant"], None),
        ])
        self.assertEqual(row_of(merge_entries([e])["werden"]), ("werden", "wird", "wurde", "geworden", "sein"))

    def test_incomplete_entry_gives_no_row(self):
        e = entry("foo", [f("fooet", ["present"], ["er", "sie", "es"])])
        self.assertIsNone(row_of(merge_entries([e])["foo"]))

    def test_impersonal_verb_uses_es(self):
        e = entry("regnen", [f("regnet", ["present"], ["es"]), f("regnete", ["past"], ["es"]),
                             f("geregnet", ["participle-2", "perfect"]), f("haben", ["auxiliary", "perfect"])])
        self.assertEqual(row_of(merge_entries([e])["regnen"])[1:4], ("regnet", "regnete", "geregnet"))


if __name__ == "__main__":
    unittest.main()
