import { test } from "node:test";
import assert from "node:assert/strict";
import { isOwnForm, ownFormsFirst } from "./ownForm.ts";

test("an -er umlaut look-alike is not the noun's form", () => {
  assert.equal(isOwnForm("Sturm", "Stürmer"), false);
  assert.equal(isOwnForm("Jann", "Jänner"), false);
});

test("real -er umlaut plurals of the closed class are", () => {
  assert.equal(isOwnForm("Haus", "Häuser"), true);
  assert.equal(isOwnForm("Krankenhaus", "Krankenhäuser"), true);
  assert.equal(isOwnForm("Gott", "Götter"), true);
  assert.equal(isOwnForm("Buch", "Bücher"), true);
  assert.equal(isOwnForm("Schloss", "Schlösser"), true);
  assert.equal(isOwnForm("Kraut", "Kräuter"), true);
  assert.equal(isOwnForm("Naturdenkmal", "Naturdenkmälern"), true);
});

test("a different noun that only looks like one is demoted", () => {
  assert.equal(isOwnForm("Stand", "Ständer"), false);
  assert.equal(isOwnForm("Behalt", "Behälter"), false);
});

test("other inflected forms are", () => {
  assert.equal(isOwnForm("Eltern", "Elter"), true);
  assert.equal(isOwnForm("Elter", "Eltern"), true);
  assert.equal(isOwnForm("Bus", "Busse"), true);
  assert.equal(isOwnForm("Nagel", "Nägel"), true);
  assert.equal(isOwnForm("Stadt", "Städte"), true);
  assert.equal(isOwnForm("Firma", "Firmen"), true);
  assert.equal(isOwnForm("Sturm", "Sturm"), true);
  assert.equal(isOwnForm("Sturm", "Stürme"), true);
});

test("ownFormsFirst moves look-alikes last and keeps the rest in order", () => {
  const examples = [
    { sentence: "a", verbSurface: "x", nounSurface: "Stürmer" },
    { sentence: "b", verbSurface: "x", nounSurface: "Sturm" },
    { sentence: "c", verbSurface: "x", nounSurface: "Stürmer" },
    { sentence: "d", verbSurface: "x", nounSurface: "Stürme" },
  ];
  assert.deepEqual(ownFormsFirst("Sturm", examples).map((e) => e.sentence), ["b", "d", "a", "c"]);
});

test("ownFormsFirst never drops an example", () => {
  const only = [{ sentence: "a", verbSurface: "x", nounSurface: "Stürmer" }];
  assert.deepEqual(ownFormsFirst("Sturm", only), only);
});
