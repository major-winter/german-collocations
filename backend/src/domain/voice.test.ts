import { test } from "node:test";
import assert from "node:assert/strict";
import { isPassiveAgent, participleOf, type PairExample } from "./voice.ts";

function ex(sentence: string, verbSurface: string, nounSurface = "Kugel"): PairExample {
  return { sentence, verbSurface, nounSurface };
}

const passive3 = [
  ex("Er wurde von einer Kugel getroffen.", "getroffen"),
  ex("Der Mann ist von einer Kugel getroffen worden.", "getroffen"),
  ex("Sie wurden von Kugeln getroffen.", "getroffen"),
];

test("von with three passive examples is a passive agent", () => {
  assert.equal(isPassiveAgent("von", "treffen", passive3), true);
});

test("durch with two passive examples is a passive agent", () => {
  assert.equal(isPassiveAgent("durch", "zerstören", [
    ex("Das Haus wurde durch einen Brand zerstört.", "zerstört"),
    ex("Es werden durch Feuer zerstört.", "zerstört"),
  ]), true);
});

test("two passive examples of three still make a passive agent", () => {
  assert.equal(isPassiveAgent("von", "treffen", [
    passive3[0],
    passive3[1],
    ex("Von 91 Schüssen trafen drei Kugeln ihr Ziel.", "trafen"),
  ]), true);
  assert.equal(isPassiveAgent("von", "treffen", [
    ex("Schmidt starb, von fünf Kugeln tödlich getroffen.", "getroffen"),
    passive3[0],
    passive3[1],
  ]), true);
});

test("one passive example of two, or of three, is not enough", () => {
  assert.equal(isPassiveAgent("von", "treffen", [
    passive3[0],
    ex("Die Kugel traf ihn.", "traf"),
  ]), false);
  assert.equal(isPassiveAgent("von", "treffen", [
    passive3[0],
    ex("Die Kugel traf ihn.", "traf"),
    ex("Sie trafen ihn.", "trafen"),
  ]), false);
});

test("a pair with one example is not passive", () => {
  assert.equal(isPassiveAgent("von", "treffen", passive3.slice(0, 1)), false);
});

test("only von and durch are agents", () => {
  assert.equal(isPassiveAgent("in", "treffen", passive3), false);
  assert.equal(isPassiveAgent("", "treffen", passive3), false);
});

test("a reflexive verb is never passive", () => {
  assert.equal(isPassiveAgent("von", "sich treffen", passive3), false);
});

test("the infinitive after wird is not a participle", () => {
  assert.equal(isPassiveAgent("von", "treffen", [
    ex("Er wird von ihr treffen wollen.", "treffen"),
    ex("Sie werden von uns treffen.", "treffen"),
  ]), false);
});

test("participleOf is the most common verb surface, lower-cased", () => {
  assert.equal(participleOf(passive3), "getroffen");
  assert.equal(participleOf([ex("a", "Getroffen"), ex("b", "getroffen"), ex("c", "traf")]), "getroffen");
});
