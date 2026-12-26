import { test } from "node:test";
import assert from "node:assert/strict";
import type { Request, Response } from "express";
import type { VerbGapPractice } from "@collocations/types";
import { createPracticeHandler } from "./practiceHandler.ts";

function fakeResponse() {
  const sent: [number, unknown][] = [];
  let code = 0;
  const res = {
    status(value: number) { code = value; return res; },
    json(body: unknown) { sent.push([code, body]); return res; },
  };
  return { res: res as unknown as Response, sent };
}
const request = (word: string) => ({ params: { word } }) as unknown as Request;
const practice: VerbGapPractice = { noun: "Frage", gaps: [], verbs: [] };

test("a practice is sent with 200", async () => {
  const { res, sent } = fakeResponse();
  await createPracticeHandler({ practise: async () => practice })(request("Frage"), res);
  assert.deepEqual(sent, [[200, practice]]);
});

test("a word without a practice gets one 404", async () => {
  const { res, sent } = fakeResponse();
  await createPracticeHandler({ practise: async () => null })(request("Rolle"), res);
  assert.deepEqual(sent.map(([status]) => status), [404]);
});

test("a blank word gets one 400 and is never looked up", async () => {
  const { res, sent } = fakeResponse();
  await createPracticeHandler({ practise: () => assert.fail("looked up") })(request(" "), res);
  assert.deepEqual(sent.map(([status]) => status), [400]);
});

test("a failure is one 500 without details", async (context) => {
  context.mock.method(console, "error", () => {});
  const { res, sent } = fakeResponse();
  await createPracticeHandler({ practise: async () => { throw new Error("db down"); } })(request("Frage"), res);
  assert.deepEqual(sent, [[500, { error: "internal server error" }]]);
});
