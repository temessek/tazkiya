import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { compile } from "../tools/story.mjs";

const pair = { ar: "مثال", en: "Example" };
const fixture = {
  id: "human-r900", stage: "human", ages: "4-8", minutes: 2, title: pair, source: pair,
  pages: [pair, { ar: "نهاية", en: "End" }], ask: pair,
  quiz: { q: pair, options: [pair, { ar: "خيار", en: "Alternative" }], correct: 0, why: pair },
  review: { rights: true, privacy: true, sources: true, translation: true }
};
const catalog = () => ({ stages: { human: { readings: [], quiz: [] } } });

test("the imported reading and question work together and cannot replace existing progress", () => {
  const c = catalog(), { script, narration } = compile(fixture, c);
  assert.equal(narration, null);
  vm.runInNewContext(script, { window: { AKHLAQ_CONTENT: c } });
  const { readings, quiz } = c.stages.human;
  assert.equal(readings.length, 1);
  assert.equal(quiz[0].readingId, readings[0].id);
  assert.equal(readings[0].body.en[1], "End");
  assert.equal(readings[0].origin.ar, pair.ar);
  assert.throws(() => compile(fixture, c), /already/);
});
test("reject incomplete, malformed and private submissions", () => {
  for (const patch of [{ ages: "8" }, { id: "human-r0" }, { stage: "pig" }, { pages: [{ ar: "مثال" }] },
    { pages: [{ ...pair, en: "<b>" }] }, { source: { ...pair, ar: "a@example.invalid" } },
    { quiz: { ...fixture.quiz, correct: 2 } }, { quiz: { ...fixture.quiz, options: [pair, pair] } },
    { review: { ...fixture.review, rights: false } }, { privateNotes: true }, { review: {} }])
    assert.throws(() => compile({ ...fixture, ...patch }, catalog()));
});
test("voice handoff needs both checks and preserves page boundaries", () => {
  const review = { ...fixture.review, audioRights: true };
  assert.equal(compile({ ...fixture, review }, catalog()).narration, null);
  review.proseOnly = true;
  const ready = compile({ ...fixture, review }, catalog());
  assert.deepEqual(ready.narration.readings[0].ar, ready.reading.body.ar);
  assert.equal(compile({ ...fixture, review, pages: [{ ...pair, ar: "﴿…﴾" }] }, catalog()).narration, null);
});
