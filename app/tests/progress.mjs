// Run with node --test app/tests/progress.mjs. Exercise the shipped functions
// without exposing profile data or a test API on the browser window.
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { test } from "node:test";
import assert from "node:assert/strict";

const src = readFileSync(new URL("../app.js", import.meta.url), "utf8");
function section(start, end) {
  const i = src.indexOf(start), j = src.indexOf(end, i);
  assert.ok(i >= 0 && j > i);
  return src.slice(i, j);
}
const { fresh, scoreTask, scoreQuiz, mergeProgress } = runInNewContext([
  'const today = () => "2026-01-01";',
  section("const LOWER =", "const C ="),
  section("function fresh()", "function load()"),
  section("function move(a,", "const moveText ="),
  section("function mergeProgress(", "function applyRows("),
  "({fresh, scoreTask, scoreQuiz, mergeProgress})"
].join("\n"));
function device(id) {
  const s = fresh();
  s.read[id] = 1;
  s.bookRead = { [id]: 1 };
  for (const k of [id, "shared"]) {
    s.answered[k] = true;
    scoreQuiz("pig", true, k, s);
    s.tasks[k] = "ok";
    scoreTask("pig", k, s);
  }
  return s;
}
test("two offline profiles converge and repeated pulls cannot double points", () => {
  for (const [a,b] of [["a","b"],["b","a"]]) {
    const s = mergeProgress(device(a), device(b));
    for (let i = 0; i < 3; i++) mergeProgress(device(a), s);
    for (const k of ["read","bookRead","answered","tasks"]) assert.ok(s[k].a && s[k].b);
    assert.equal(s.mix.human, 44);
    assert.equal(s.mix.pig, 11);
    assert.equal(Object.values(s.mix).reduce((a,b) => a+b), 100);
  }
});
test("a first wrong answer is not displaced by a conflicting right answer", () => {
  const s = fresh(), t = fresh();
  s.answered.x = false;
  scoreQuiz("pig", false, "x", s);
  t.answered.x = true;
  scoreQuiz("pig", true, "x", t);
  assert.equal(mergeProgress(t,s).answered.x, false);
  assert.equal(s.mix.human, 34);
});
test("reset wins over a stale copy, consent withdrawal survives conflict", () => {
  const s = fresh(), stale = device("a");
  s.resetAt = 100;
  for (const r of [mergeProgress(stale,s),mergeProgress(s,stale)]) assert.equal(Object.keys(r.tasks).length,0);
  const other = device("b");
  other.aiOn = 100;
  other.aiConsent = 1;
  assert.equal(mergeProgress(stale,other).aiOn, undefined);
});
test("weekly dates overlap on two devices and yield exactly one award", () => {
  const a = fresh(), b = fresh(), id = "week:human-t4";
  a.tr[id] = ["01","02","03","04"].map(d=>"2025-12-"+d);
  b.tr[id] = ["04","05","06","06"].map(d=>"2025-12-"+d);
  assert.equal(mergeProgress(a,b).tasks["human-t4"], undefined);
  a.tr[id].push("2025-12-07");
  const prior = b.mix.human;
  for(let i=0;i<3;i++) mergeProgress(a,b);
  assert.equal(b.tasks["human-t4"], "ok");
  assert.equal(b.tr[id].length,7);
  assert.equal(b.mix.human,prior+2);
  mergeProgress(b,a);
  assert.deepEqual(a.mix,b.mix);
});
