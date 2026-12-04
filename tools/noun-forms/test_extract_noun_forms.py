"""Tests on entry shapes copied from the kaikki.org German extract (2026-10 dump)."""

import unittest

import extract_noun_forms as x


def noun_entry(word, gender, plural=(), genitive=(), other=(), tags=()):
    """A wiktextract noun entry: top-level forms plus a Flexion-table row that must be ignored."""
    forms = [{"form": word, "tags": ["nominative", "singular"], "article": "x"}]
    forms += [{"form": g, "tags": ["genitive", "singular"]} for g in genitive]
    forms += [{"form": p, "tags": ["nominative", "plural"]} for p in plural]
    forms += [{"form": o, "tags": ["dative", "singular"]} for o in other]
    forms.append({"form": "Flexionszeile", "tags": ["nominative", "plural"], "source": "Flexion:" + word})
    return {"word": word, "pos": "noun", "lang_code": "de", "tags": [gender, *tags], "forms": forms}


def adjective_entry(word, comparative=(), superlative=(), positive_only=False):
    forms = [{"form": word, "tags": ["positive"]}]
    if not positive_only:
        forms += [{"form": c, "tags": ["comparative"]} for c in comparative]
        forms += [{"form": s, "tags": ["superlative"]} for s in superlative]
    forms.append({"form": word + "er", "tags": ["positive", "nominative"], "source": "Flexion:" + word})
    return {"word": word, "pos": "adj", "lang_code": "de", "forms": forms}


def nouns(*entries):
    return [x.parse_noun_entry(e) for e in entries]


def adjectives(*entries):
    return [x.parse_adjective_entry(e) for e in entries]


class NounTests(unittest.TestCase):
    def test_wort_has_two_plurals_most_frequent_first_and_the_corpus_picks_the_genitive(self):
        entries = nouns(
            noun_entry("Wort", "neuter", plural=["Wörter"], genitive=["Worts", "Wortes"], other=["Worte"]),
            noun_entry("Wort", "neuter", plural=["Worte"], genitive=["Wortes"]),
        )
        counts = {"Wörter": 85, "Worte": 917, "Wortes": 300, "Worts": 2, "Wort": 5000}
        self.assertEqual(x.choose_noun("Wort", "das", entries, counts, 5000), ("Wortes", "Worte / Wörter", False))

    def test_bank(self):
        entries = nouns(noun_entry("Bank", "feminine", plural=["Bänke"]), noun_entry("Bank", "feminine", plural=["Banken"]))
        counts = {"Banken": 551, "Bänke": 62}
        self.assertEqual(x.choose_noun("Bank", "die", entries, counts, 900), (None, "Banken / Bänke", False))

    def test_mutter_second_plural_too_rare(self):
        entries = nouns(noun_entry("Mutter", "feminine", plural=["Mütter"]), noun_entry("Mutter", "feminine", plural=["Muttern"]))
        counts = {"Mütter": 188, "Muttern": 3}
        self.assertEqual(x.choose_noun("Mutter", "die", entries, counts, 900), (None, "Mütter", False))

    def test_herr_second_plural_is_another_case_of_the_singular(self):
        entries = nouns(noun_entry("Herr", "masculine", plural=["Herren", "Herrn"], genitive=["Herrn"], other=["Herrn"]))
        counts = {"Herren": 2000, "Herrn": 900}
        self.assertEqual(x.choose_noun("Herr", "der", entries, counts, 3000), ("Herrn", "Herren", False))

    def test_junge_keeps_jungs(self):
        entries = nouns(noun_entry("Junge", "masculine", plural=["Jungen", "Jungs"], genitive=["Jungen"]))
        counts = {"Jungen": 500, "Jungs": 120}
        self.assertEqual(x.choose_noun("Junge", "der", entries, counts, 700), ("Jungen", "Jungen / Jungs", False))

    def test_euro_invariant_plural_wins(self):
        entries = nouns(noun_entry("Euro", "masculine", plural=["Euros", "Euro"], genitive=["Euros"]))
        counts = {"Euro": 90000, "Euros": 40}
        self.assertEqual(x.choose_noun("Euro", "der", entries, counts, 90000), ("Euros", "Euro", False))

    def test_menschheit_has_no_plural_by_wiktionary(self):
        entries = nouns(noun_entry("Menschheit", "feminine"))
        self.assertEqual(x.choose_noun("Menschheit", "die", entries, {}, 800), (None, None, True))

    def test_pfand_other_gender_is_refused(self):
        entries = nouns(noun_entry("Pfand", "neuter", plural=["Pfänder"], genitive=["Pfandes"]))
        self.assertIsNone(x.choose_noun("Pfand", "der", entries, {"Pfänder": 40}, 60))

    def test_mensch_ignores_the_neuter_entry(self):
        entries = nouns(
            noun_entry("Mensch", "masculine", plural=["Menschen"], genitive=["Menschen"]),
            noun_entry("Mensch", "neuter", plural=["Menscher"], genitive=["Menschs", "Menschens"]),
        )
        counts = {"Menschen": 9000, "Menscher": 1}
        self.assertEqual(x.choose_noun("Mensch", "der", entries, counts, 9000), ("Menschen", "Menschen", False))

    def test_no_entry_is_refused(self):
        self.assertIsNone(x.choose_noun("Flurgebiet", "das", [], {}, 30))

    def test_form_of_stubs_are_dropped(self):
        stub = noun_entry("Wörter", "neuter", plural=["Wörter"], tags=["form-of"])
        self.assertIsNone(x.parse_noun_entry(stub))

    def test_medium_and_praxis_overrides(self):
        medium = nouns(noun_entry("Medium", "neuter", plural=["Medien", "Media"], genitive=["Mediums"]))
        counts = {"Medien": 5000, "Media": 649}
        self.assertEqual(x.choose_noun("Medium", "das", medium, counts, 6000), ("Mediums", "Medien", False))
        praxis = nouns(noun_entry("Praxis", "feminine", plural=["Praktiken", "Praxen"]))
        counts = {"Praktiken": 300, "Praxen": 60}
        self.assertEqual(x.choose_noun("Praxis", "die", praxis, counts, 4000), (None, "Praxen", False))

    def test_glaeubiger_and_latte_overrides(self):
        # Real shapes and counts (2026-10 dump, 1M corpus): a second entry of
        # each word carries another lexeme's plural, and the corpus picks it.
        glaeubiger = nouns(
            noun_entry("Gläubiger", "masculine", plural=["Gläubiger"], genitive=["Gläubigers"]),
            noun_entry("Gläubiger", "masculine", plural=["Gläubige"]),
        )
        counts = {"Gläubiger": 104, "Gläubige": 65, "Gläubigers": 2}
        self.assertEqual(x.choose_noun("Gläubiger", "der", glaeubiger, counts, 150), ("Gläubigers", "Gläubiger", False))
        latte = nouns(
            noun_entry("Latte", "feminine", plural=["Latten"], genitive=["Latte"]),
            noun_entry("Latte", "feminine", plural=["Latte"], genitive=["Latte"]),
        )
        counts = {"Latte": 128, "Latten": 4}
        self.assertEqual(x.choose_noun("Latte", "die", latte, counts, 140), (None, "Latten", False))

    def test_months_and_weekdays_have_no_plural_but_a_genitive(self):
        juni = nouns(noun_entry("Juni", "masculine", plural=["Junis"], genitive=["Juni", "Junis"]))
        counts = {"Junis": 34, "Juni": 9000}
        genitive, plural, kein_plural = x.choose_noun("Juni", "der", juni, counts, 9000)
        self.assertEqual((plural, kein_plural), (None, False))
        self.assertEqual(genitive, "Junis")
        sonntag = nouns(noun_entry("Sonntag", "masculine", plural=["Sonntage"], genitive=["Sonntags", "Sonntages"]))
        counts = {"Sonntage": 400, "Sonntags": 700, "Sonntages": 3}
        self.assertEqual(x.choose_noun("Sonntag", "der", sonntag, counts, 5000), ("Sonntags", None, False))

    def test_a_plural_under_the_floor_is_silent_not_kein_plural(self):
        entries = nouns(noun_entry("Verbrauch", "masculine", plural=["Verbräuche"], genitive=["Verbrauchs", "Verbrauches"]))
        counts = {"Verbräuche": 1, "Verbrauchs": 50, "Verbrauches": 10}
        self.assertEqual(x.choose_noun("Verbrauch", "der", entries, counts, 1500), ("Verbrauchs", None, False))

    def test_a_rare_noun_without_corpus_evidence_takes_the_first_plural(self):
        entries = nouns(noun_entry("Chor", "masculine", plural=["Chöre", "Chore"], genitive=["Chors"]))
        self.assertEqual(x.choose_noun("Chor", "der", entries, {}, 20), ("Chors", "Chöre", False))

    def test_raum_corpus_picks_the_more_frequent_genitive(self):
        entries = nouns(noun_entry("Raum", "masculine", plural=["Räume"], genitive=["Raumes", "Raums"]))
        self.assertEqual(x.choose_noun("Raum", "der", entries, {"Raums": 300, "Raumes": 200, "Räume": 900}, 2000)[0], "Raums")
        self.assertEqual(x.choose_noun("Raum", "der", entries, {"Raums": 20, "Raumes": 200, "Räume": 900}, 2000)[0], "Raumes")

    def test_abstieg_the_zero_hit_first_form_loses(self):
        entries = nouns(noun_entry("Abstieg", "masculine", plural=["Abstiege"], genitive=["Abstieges", "Abstiegs"]))
        counts = {"Abstiegs": 120, "Abstiege": 30}
        self.assertEqual(x.choose_noun("Abstieg", "der", entries, counts, 400)[0], "Abstiegs")

    def test_weak_noun_genitive_is_first_wins_not_the_corpus(self):
        entries = nouns(noun_entry("Nachbar", "masculine", plural=["Nachbarn"], genitive=["Nachbarn", "Nachbars"]))
        counts = {"Nachbarn": 3000, "Nachbars": 40}
        self.assertEqual(x.choose_noun("Nachbar", "der", entries, counts, 3000)[0], "Nachbarn")

    def test_feminine_has_no_genitive(self):
        entries = nouns(noun_entry("Frage", "feminine", plural=["Fragen"], genitive=["Frage"]))
        self.assertEqual(x.choose_noun("Frage", "die", entries, {"Fragen": 5000}, 8000), (None, "Fragen", False))

    def test_a_plural_with_a_space_is_dropped(self):
        entries = nouns(noun_entry("Schwangere", "feminine", plural=["die Schwangeren"]))
        self.assertEqual(x.choose_noun("Schwangere", "die", entries, {}, 100), (None, None, False))

    def test_the_override_lists_keep_their_size(self):
        self.assertEqual(len(x.NOUN_OVERRIDES), 23)  # Medium, Praxis, Gläubiger, Latte, 12 months, 7 weekdays
        self.assertEqual(len(x.ADJECTIVE_OVERRIDES), 5)
        for word in ["Medium", "Praxis", "Gläubiger", "Latte", "Januar", "März", "Dezember", "Montag", "Sonntag"]:
            self.assertIn(word, x.NOUN_OVERRIDES)
        for word in ["viel", "wenig", "gern", "bald", "oft"]:
            self.assertIn(word, x.ADJECTIVE_OVERRIDES)


class AdjectiveTests(unittest.TestCase):
    def test_gut_hoch_nah_are_shown(self):
        gut = adjectives(adjective_entry("gut", ["besser"], ["am besten"]))
        counts = {"beste": 900, "besten": 4000, "bessere": 300}
        self.assertEqual(x.choose_adjective("gut", gut, counts), ("besser", "am besten"))
        hoch = adjectives(adjective_entry("hoch", ["höher"], ["am höchsten"]))
        self.assertEqual(x.choose_adjective("hoch", hoch, {"höchsten": 2000}), ("höher", "am höchsten"))
        nah = adjectives(adjective_entry("nah", ["näher"], ["am nächsten"]))
        self.assertEqual(x.choose_adjective("nah", nah, {"nächsten": 3000, "nächste": 1000}), ("näher", "am nächsten"))

    def test_tot_and_russisch_are_hidden_by_the_evidence_rule(self):
        tot = adjectives(adjective_entry("tot", ["toter"], ["am totesten"]))
        self.assertIsNone(x.choose_adjective("tot", tot, {"toter": 800, "toten": 1000}))
        russisch = adjectives(adjective_entry("russisch", ["russischer"], ["am russischsten"]))
        # "russischer" is also "ein russischer Soldat": the bare comparative never counts.
        self.assertIsNone(x.choose_adjective("russisch", russisch, {"russischer": 4000, "russischen": 9000}))

    def test_the_declined_comparative_is_evidence(self):
        e = adjectives(adjective_entry("alt", ["älter"], ["am ältesten"]))
        self.assertEqual(x.choose_adjective("alt", e, {"ältere": 1, "älteren": 1}), ("älter", "am ältesten"))
        self.assertIsNone(x.choose_adjective("alt", e, {"älter": 500, "ältere": 1}))

    def test_the_most_frequent_variant_wins_then_file_order(self):
        e = adjectives(adjective_entry("dunkel", ["dunkler", "dünkler"], ["am dunkelsten"]))
        counts = {"dunklere": 5, "dunkleren": 5, "dünklere": 0, "dunkelsten": 50}
        self.assertEqual(x.choose_adjective("dunkel", e, counts), ("dunkler", "am dunkelsten"))
        e = adjectives(adjective_entry("früh", ["früher"], ["am frühesten", "am frühsten"]))
        self.assertEqual(x.choose_adjective("früh", e, {"frühsten": 30, "frühesten": 3}), ("früher", "am frühsten"))
        self.assertEqual(x.choose_adjective("früh", e, {"frühsten": 3, "frühesten": 3}), ("früher", "am frühesten"))

    def test_one_hit_of_the_superlative_is_enough_by_design(self):
        # The -sten surface counts twice (surface and declined form): one hit of
        # "trostlosesten" is evidence, one hit of a declined comparative is not.
        e = adjectives(adjective_entry("trostlos", ["trostloser"], ["am trostlosesten"]))
        self.assertEqual(x.choose_adjective("trostlos", e, {"trostlosesten": 1}), ("trostloser", "am trostlosesten"))
        self.assertIsNone(x.choose_adjective("trostlos", e, {"trostlosere": 1}))

    def test_a_bare_positive_entry_has_no_row(self):
        e = adjectives(adjective_entry("ganz", positive_only=True))
        self.assertIsNone(x.choose_adjective("ganz", e, {"ganze": 9000, "ganzen": 9000, "ganzesten": 9}))

    def test_overrides_are_written_regardless_of_the_corpus(self):
        entries = iter([])
        noun_rows, adjective_rows = x.build(entries, {}, {"noun": {}, "adj": {}}, {})
        self.assertEqual(noun_rows, [])
        self.assertIn(("viel", "mehr", "am meisten"), adjective_rows)
        self.assertIn(("gern", "lieber", "am liebsten"), adjective_rows)

    def test_only_the_apps_adjectives_get_rows(self):
        entry = adjective_entry("gut", ["besser"], ["am besten"])
        parsed = [("adj", "gut", x.parse_adjective_entry(entry))]
        counts = {"beste": 5, "besten": 5}
        _, rows = x.build(iter(parsed), {}, {"noun": {}, "adj": {}}, counts)
        self.assertNotIn("gut", [r[0] for r in rows])
        _, rows = x.build(iter(parsed), {}, {"noun": {}, "adj": {"gut": 900}}, counts)
        self.assertIn(("gut", "besser", "am besten"), rows)


class BuildTests(unittest.TestCase):
    def test_a_feminine_noun_with_a_hidden_plural_has_no_row(self):
        entry = ("noun", "Verzweiflung", x.parse_noun_entry(noun_entry("Verzweiflung", "feminine", plural=["Verzweiflungen"])))
        rows, _ = x.build(iter([entry]), {"Verzweiflung": "die"}, {"noun": {"Verzweiflung": 900}, "adj": {}}, {})
        self.assertEqual(rows, [])

    def test_rows_are_tab_separated_fields(self):
        entry = ("noun", "Menschheit", x.parse_noun_entry(noun_entry("Menschheit", "feminine")))
        rows, _ = x.build(iter([entry]), {"Menschheit": "die"}, {"noun": {"Menschheit": 900}, "adj": {}}, {})
        self.assertEqual(rows, [("Menschheit", "", "", "t")])


if __name__ == "__main__":
    unittest.main()
