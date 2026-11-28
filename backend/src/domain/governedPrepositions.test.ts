import { test } from "node:test";
import assert from "node:assert/strict";
import {
  governedPrepositions,
  type GovernedPrepositionRow,
} from "./governedPrepositions.ts";

// A table of 1,000,000 attached PPs: a preposition with a prepositionTotal
// of 10,000 has a global rate of 0.01, so a verb whose share is 0.30 has
// lift 30. Tests that need a particular lift pick the total accordingly.
const GLOBAL = 1_000_000;
const row = (
  preposition: string,
  kase: string,
  count: number,
  prepositionTotal = 10_000,
): GovernedPrepositionRow => ({ preposition, case: kase, count, prepositionTotal });

// Padding so a row's share is what the test says: it fills the verb's total.
const filler = (count: number): GovernedPrepositionRow => row("zzz", "Dativ", count, GLOBAL);

test("warten: auf + Akkusativ wins over its Dativ rows and the spread-out rest", () => {
  const result = governedPrepositions("warten", {
    rows: [
      row("auf", "Akkusativ", 1182, 50_000),
      row("auf", "Dativ", 94, 50_000),
      row("in", "Dativ", 352, 300_000),
      row("an", "Dativ", 181, 100_000),
      row("mit", "Dativ", 178, 100_000),
      filler(400),
    ],
    globalTotal: GLOBAL,
  });
  // in: share 0.15 is out; auf: 1276 / 2387 = 0.53
  assert.deepEqual(result, [{ preposition: "auf", case: "Akkusativ" }]);
});

test("freuen: two senses, ordered by count, at most two", () => {
  const result = governedPrepositions("freuen", {
    rows: [
      row("über", "Akkusativ", 350),
      row("auf", "Akkusativ", 420),
      row("für", "Akkusativ", 300),
      filler(50),
    ],
    globalTotal: GLOBAL,
  });
  assert.deepEqual(result, [
    { preposition: "auf", case: "Akkusativ" },
    { preposition: "über", case: "Akkusativ" },
  ]);
});

test("a spread-out verb (stehen) has no line", () => {
  const rows = ["in", "auf", "an", "bei", "mit", "zu", "für", "von", "aus", "nach"].map((p) =>
    row(p, "Dativ", 100, 100_000),
  );
  assert.deepEqual(governedPrepositions("stehen", { rows, globalTotal: GLOBAL }), []);
});

test("denken an: Akkusativ 73 % is above the 0.6 floor", () => {
  const result = governedPrepositions("denken", {
    rows: [row("an", "Akkusativ", 73), row("an", "Dativ", 23), row("an", "", 4)],
    globalTotal: GLOBAL,
  });
  assert.deepEqual(result, [{ preposition: "an", case: "Akkusativ" }]);
});

test("a two-way preposition below the 0.6 floor shows no case (umsetzen in 55 %)", () => {
  const result = governedPrepositions("umsetzen", {
    rows: [row("in", "Akkusativ", 55), row("in", "Dativ", 45)],
    globalTotal: GLOBAL,
  });
  assert.deepEqual(result, [{ preposition: "in", case: null }]);
});

test("verlieben in: 68 % Akkusativ is kept", () => {
  const result = governedPrepositions("verlieben", {
    rows: [row("in", "Akkusativ", 68), row("in", "Dativ", 32)],
    globalTotal: GLOBAL,
  });
  assert.deepEqual(result, [{ preposition: "in", case: "Akkusativ" }]);
});

test("a two-way majority that is neither Dativ nor Akkusativ shows no case", () => {
  const result = governedPrepositions("x", {
    rows: [row("an", "", 80), row("an", "Dativ", 20)],
    globalTotal: GLOBAL,
  });
  assert.deepEqual(result, [{ preposition: "an", case: null }]);
});

test("a fixed-case preposition ignores a stray corpus case (sorgen für, leiden mit)", () => {
  const akk = governedPrepositions("sorgen", {
    rows: [row("für", "Akkusativ", 990), row("für", "Dativ", 10)],
    globalTotal: GLOBAL,
  });
  assert.deepEqual(akk, [{ preposition: "für", case: "Akkusativ" }]);
  const dat = governedPrepositions("leiden", {
    rows: [row("mit", "Akkusativ", 55), row("mit", "Dativ", 45)],
    globalTotal: GLOBAL,
  });
  assert.deepEqual(dat, [{ preposition: "mit", case: "Dativ" }]);
});

test("the locative in (finden in, lift 1.5) is not Rektion; investieren in (lift 3.0) is", () => {
  // share 0.3 over a global rate of 0.2 is lift 1.5; over 0.1 it is 3.0.
  const finden = governedPrepositions("finden", {
    rows: [row("in", "Dativ", 30, 200_000), filler(70)],
    globalTotal: GLOBAL,
  });
  assert.deepEqual(finden, []);
  const investieren = governedPrepositions("investieren", {
    rows: [row("in", "Akkusativ", 30, 100_000), filler(70)],
    globalTotal: GLOBAL,
  });
  assert.deepEqual(investieren, [{ preposition: "in", case: "Akkusativ" }]);
});

test("genitive prepositions are never Rektion (ermitteln wegen)", () => {
  assert.deepEqual(
    governedPrepositions("ermitteln", {
      rows: [row("wegen", "Genitiv", 100, 1_000)],
      globalTotal: GLOBAL,
    }),
    [],
  );
});

test("a reviewed NOT_REKTION pair is dropped, the same preposition on another verb is not", () => {
  const rows = [row("für", "Akkusativ", 100, 1_000)];
  assert.deepEqual(governedPrepositions("benötigen", { rows, globalTotal: GLOBAL }), []);
  assert.deepEqual(governedPrepositions("sorgen", { rows, globalTotal: GLOBAL }), [
    { preposition: "für", case: "Akkusativ" },
  ]);
});

test("thresholds at their edges: count 19/20, share 0.29/0.30, lift 2.9/3.0", () => {
  const keep = (rows: GovernedPrepositionRow[]) =>
    governedPrepositions("x", { rows, globalTotal: GLOBAL }).length;
  // count: 19 of 19 is share 1.0 with a huge lift; only the count floor decides.
  assert.equal(keep([row("auf", "Akkusativ", 19, 1_000)]), 0);
  assert.equal(keep([row("auf", "Akkusativ", 20, 1_000)]), 1);
  // share: 29 of 100 and 30 of 100.
  assert.equal(keep([row("auf", "Akkusativ", 29, 1_000), filler(71)]), 0);
  assert.equal(keep([row("auf", "Akkusativ", 30, 1_000), filler(70)]), 1);
  // lift: share 0.5 over a global rate of 0.5 / 2.9 and of 0.5 / 3.0.
  assert.equal(keep([row("auf", "Akkusativ", 50, (GLOBAL * 0.5) / 2.9), filler(50)]), 0);
  assert.equal(keep([row("auf", "Akkusativ", 50, (GLOBAL * 0.5) / 3), filler(50)]), 1);
});

test("equal counts order by preposition, so the line never flips", () => {
  const result = governedPrepositions("freuen", {
    rows: [row("über", "Akkusativ", 40), row("auf", "Akkusativ", 40), filler(20)],
    globalTotal: GLOBAL,
  });
  assert.deepEqual(result.map((r) => r.preposition), ["auf", "über"]);
});

test("no rows, no line", () => {
  assert.deepEqual(governedPrepositions("x", { rows: [], globalTotal: GLOBAL }), []);
});
