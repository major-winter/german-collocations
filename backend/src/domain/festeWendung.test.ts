import { test } from "node:test";
import assert from "node:assert/strict";
import type { VerbNounRelation } from "@collocations/types";
import { isFesteWendung } from "./festeWendung.ts";

const p = (noun: string, phraseNoun: string, pairFreq = 100, relation: VerbNounRelation = "obl", verb = "stehen", prep = "in") => ({ relation, verb, prep, noun, phraseNoun, pairFreq });

test("a bare preposition + noun unit is a feste Wendung", () => {
  assert.equal(isFesteWendung(p("Verfügung", "zur Verfügung")), true);
  assert.equal(isFesteWendung(p("Kraft", "in Kraft")), true);
  assert.equal(isFesteWendung(p("Acht", "außer Acht")), true);
});

test("the stop-list drops units, time, places and discourse phrases", () => {
  for (const [noun, phrase] of [["Prozent", "bei Prozent"], ["Januar", "am Januar"], ["Beispiel", "zum Beispiel"], ["Bereich", "im Bereich"], ["Jahr", "seit Jahren"]]) {
    assert.equal(isFesteWendung(p(noun, phrase)), false, phrase);
  }
});

test("an article inside the phrase, another relation or a rare pair is not", () => {
  assert.equal(isFesteWendung(p("Kritik", "in der Kritik")), false);
  assert.equal(isFesteWendung(p("Verfügung", "zur Verfügung", 100, "obj")), false);
  assert.equal(isFesteWendung(p("Verbindung", "in Verbindung", 39)), false);
  assert.equal(isFesteWendung(p("Verbindung", "in Verbindung", 40)), true);
  assert.equal(isFesteWendung(p("Haus", "Haus")), false);
});

test("a governed preposition that takes any noun is not a unit (führen zu)", () => {
  assert.equal(isFesteWendung(p("Problem", "zu Problemen", 300, "obl", "führen", "zu")), false);
  assert.equal(isFesteWendung(p("Problem", "zu Problemen", 300, "obl", "kommen", "zu")), true);
});
