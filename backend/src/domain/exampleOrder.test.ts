import { test } from "node:test";
import assert from "node:assert/strict";
import { inReadingOrder } from "./exampleOrder.ts";

const example = (sentence: string, searchWord = "Mann", collocateWord = "jung") => ({ sentence, searchWord, collocateWord });
const order = (...sentences: string[]) => inReadingOrder(sentences.map((s) => example(s))).map((e) => e.sentence);

test("the shorter sentence comes first (#119)", () => {
  assert.deepEqual(order("Der junge Mann von nebenan kommt heute.", "Der junge Mann kommt heute."), [
    "Der junge Mann kommt heute.",
    "Der junge Mann von nebenan kommt heute.",
  ]);
});

test("sentences of four words or fewer come last, the shorter of them first (#119)", () => {
  assert.deepEqual(order("Innerhalb sehr kurzer Zeit!", "Na junger Mann!", "Das hat er in kurzer Zeit geschafft."), [
    "Das hat er in kurzer Zeit geschafft.",
    "Na junger Mann!",
    "Innerhalb sehr kurzer Zeit!",
  ]);
});

test("five words are enough, also when they are short (#119)", () => {
  assert.deepEqual(order("Na junger Herr Oberbürgermeister!", "Er ist so ein Typ."), [
    "Er ist so ein Typ.",
    "Na junger Herr Oberbürgermeister!",
  ]);
});

test("a dash or a quotation mark on its own is no word, a number is (#119)", () => {
  assert.deepEqual(order("Ja – „ ein Mann“", "Er wird im Mai 2025 zwanzig."), [
    "Er wird im Mai 2025 zwanzig.",
    "Ja – „ ein Mann“",
  ]);
  assert.deepEqual(order("Am 5. Mai um 9.", "Mit einem jungen Mann aus Wien."), [
    "Am 5. Mai um 9.",
    "Mit einem jungen Mann aus Wien.",
  ]);
});

test("equally long sentences: by the text, then by the words, whatever order they arrive in (#119)", () => {
  const a = example("Der Mann ist sehr jung, A.");
  const b = example("Der Mann ist sehr jung, B.");
  const b2 = example("Der Mann ist sehr jung, B.", "Mann", "junge");
  const b3 = example("Der Mann ist sehr jung, B.", "Mannes", "jung");
  for (const given of [[a, b, b2, b3], [b3, b2, b, a], [b2, a, b3, b]]) {
    assert.deepEqual(inReadingOrder(given), [a, b, b2, b3]);
  }
});

test("the given list is left as it is (#119)", () => {
  const given = [example("Der junge Mann von nebenan kommt."), example("Da kommt ein junger Mann.")];
  inReadingOrder(given);
  assert.equal(given[0].sentence, "Der junge Mann von nebenan kommt.");
});
