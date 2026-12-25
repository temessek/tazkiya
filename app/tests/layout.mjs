// The layout of 25 Dec 2026: the hand first, one page for each finger, tasks for deeds only, one page of progress.
// Real browser, invented reader. Usage (from outputs/app): node tests/layout.mjs [https://address/]
import http from "node:http";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(import.meta.url);
function playwright() {
  const spots = ["playwright", "playwright-core"];
  const npx = path.join(process.env.LOCALAPPDATA || path.join(os.homedir(), ".npm"), process.env.LOCALAPPDATA ? "npm-cache/_npx" : "_npx");
  if (fs.existsSync(npx)) for (const d of fs.readdirSync(npx)) spots.push(path.join(npx, d, "node_modules/playwright"));
  for (const s of spots) try { return require(s); } catch {}
  throw new Error("Playwright not found");
}
const MIME = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".webp": "image/webp", ".svg": "image/svg+xml", ".woff2": "font/woff2" };
let base = process.argv[2], server;
if (!base) {
  server = http.createServer((q, r) => {
    let f = path.join(ROOT, decodeURIComponent(new URL(q.url, "http://x").pathname));
    if (f.startsWith(ROOT) && fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, "index.html");
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404).end(); return; }
    r.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(r);
  });
  await new Promise(ok => server.listen(0, "127.0.0.1", ok)); base = `http://127.0.0.1:${server.address().port}/`;
}
const browser = await playwright().chromium.launch({ channel: "chrome" }).catch(() => playwright().chromium.launch());
let bad = 0;
const mix = { zombie: 5, pig: 20, monkey: 30, human: 35, sabiq: 10 };
async function reader(adult, lang, more) {
  const tag = (adult ? "adult " : "child ") + lang, ok = (v, m) => { if (!v) bad++; console.log((v ? "ok   " : "FAIL ") + tag + ": " + m); };
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: lang, serviceWorkers: "block", reducedMotion: "reduce" });
  const p = await ctx.newPage(), errs = []; p.setDefaultTimeout(20000); p.on("pageerror", e => errs.push(e.message));
  await p.route("**/api/**", r => r.fulfill({ status: 404, contentType: "application/json", body: "{}" }));
  await p.goto(base + "privacy/");
  await p.evaluate(s => localStorage.setItem("akhlaq-app-v1", JSON.stringify(s)), Object.assign({ v: 1, mix, lang, fs: 19, edition: adult ? "adult" : "kids", age: adult ? "15+" : "9-14", gender: "m", name: "سالم", intro: true, tour: true, routeTour: true, guide: true }, more));
  await p.goto(base + "#/", { waitUntil: "load" });
  await p.waitForSelector(".film button", { timeout: 2500 }).catch(() => {}); await p.evaluate(() => [...document.querySelectorAll(".film button")].find(b => /Skip|تخط/.test(b.innerText))?.click()); await p.waitForTimeout(600);
  const go = async h => { await p.evaluate(h => { location.hash = h; }, h); await p.waitForTimeout(350); };
  const n = q => p.locator("#view " + q).count(), at = () => p.evaluate(() => location.hash), HAND = adult ? "#/me" : "#/", TASKS = adult ? "#/" : "#/tasks";
  await p.waitForFunction(a => document.body.dataset.ed === (a ? "adult" : "kids"), adult);
  return { p, ok, go, n, at, HAND, TASKS, errs, end: async () => { ok(!errs.length, "no script errors " + errs.slice(0, 2).join(" | ")); await ctx.close(); } };
}
async function walk(adult, lang) {
  const { p, ok, go, n, at, HAND, TASKS, end } = await reader(adult, lang);
  // the hand
  await go(HAND);
  ok(await n(".cont") === 1 && await n(".hg-row") === 5 && await n(".hg-row.now") === 1 && await n('a.gorow[href="#/record"]') === 1, "the hand page holds the next step, five fingers and the way to the progress");
  ok(!await n(".threeq") && !await n(".stamps") && !await n(".recall") && !await n(".pact") && !await n(".evecard, .evelink"), "and nothing of the meaning, the stamps, the questions or the evening");
  ok(await p.evaluate(() => { const r = document.querySelector("#view .cont").getBoundingClientRect(); return r.bottom < innerHeight - 64; }), "the next step is in the first view, under the hand");
  await p.click("#view .helpq"); await p.waitForSelector("#sheet .threeq");
  ok(await p.locator("#sheet .threeq li").count() === 3, "the ? opens what the hand means, with the three questions");
  await p.click("#sheet [data-act=coachgo]"); await p.waitForSelector(".coach .coach-tx");
  ok(await p.locator(".coach").count() === 1, "and starts the spoken guide from there"); await p.click(".coach [data-co=skip]"); await p.waitForTimeout(400);
  // a tap on a finger
  await p.evaluate(a => document.querySelector(a ? '#view polygon.hit[data-f="middle"], #view polygon.hit[data-s="monkey"]' : '#view polygon.hit[data-s="monkey"]').dispatchEvent(new MouseEvent("click", { bubbles: true })), adult); await p.waitForTimeout(900);
  if (!adult) { ok(await n(".hm-open") === 1, "a tap brings the finger close, with a button to its page"); await p.click("#view .hm-open"); await p.waitForTimeout(400); }
  ok(await at() === "#/stage/monkey", "a finger leads to its page (" + await at() + ")");
  // one page for a finger
  await go("#/stage/pig");
  ok(await n("#fseg a") === 2 && await n("#sec-learn") === 1 && await n(".degs li") === 3 && !await n("#sec-read") && !await n(".mychk"), "the finger opens on its traits, with no tasks in it");
  await p.click("#fseg a:nth-child(2)"); await p.waitForTimeout(400);
  const rd = await p.evaluate(() => ({ h: location.hash, cards: document.querySelectorAll("#sec-read > .rgrid .rcard").length, q: document.querySelectorAll("#view .rc-n").length, roles: document.querySelector("#sec-roles").compareDocumentPosition(document.querySelector("#sec-read")) & 4, seg: document.getElementById("fseg").getBoundingClientRect().top }));
  ok(rd.h === "#/stage/pig/read" && rd.cards > 0 && rd.cards <= 6 && rd.q > 0 && rd.roles, `its stories: role models first, at most six cards (${rd.cards}), each with its number of questions`);
  ok(rd.seg >= 40 && rd.seg < 844, "the two tabs stay in sight");
  ok(await n('#sec-quiz a[href="#/quiz/pig"]') === 1 && await n('a.towork[href="#/stage/pig/work"]') === 1, "then all its questions, and the way to its tasks");
  await go("#/stage/pig/quiz"); ok(await n("#sec-quiz") === 1, "an old link to the questions still arrives");
  // deeds only
  await go("#/stage/pig/work");
  ok(await n(".tiers .trait-t") === 3 && await n(".tiers .mylist > li") === 3 && !await n(".tiers .locked"), "a finger's tasks show one open step for each trait");
  ok(await n("details.fold[data-keep]") === 1 && !await p.evaluate(() => document.querySelector("#view details.fold").open), "the look at oneself is folded");
  await p.click("#view details.fold summary"); await p.waitForTimeout(150);
  await p.click("#view details.fold [data-act=sc]"); await p.waitForTimeout(250);
  ok(await p.evaluate(() => document.querySelector("#view details.fold").open), "and stays open after an answer");
  await p.click("#view .tiers [data-act=tdid]"); await p.waitForTimeout(400);
  ok(await n(".tiers .mylist > li") === 4, "a step done brings the next one");
  // today
  await go(TASKS);
  const td = await p.evaluate(() => { const v = document.getElementById("view"), f = v.querySelector(".tfocus .tf-t").textContent.trim(); return { f, rest: [...v.querySelectorAll(".tf-rest .mylist > li")].map(x => x.textContent), eve: v.querySelectorAll('a[href="#/evening"]').length, rows: v.querySelectorAll('.hg-row[href$="/work"]').length, learn: v.querySelectorAll(".hg-row:not([href$='/work']), .door").length }; });
  ok(td.f && !td.rest.some(x => x.includes(td.f)), "the task on the card is not repeated under it");
  ok(td.eve === 1 && td.rows === 5 && !td.learn, "then the evening once, and five rows that open tasks only");
  await p.fill("#myNew", "مهمة مخترعة"); await p.click("[data-act=myadd]"); await p.waitForTimeout(300);
  ok((await p.locator("#view .tf-rest").innerText()).includes("مهمة مخترعة"), "a task of one's own is added");
  ok(adult ? !await n(".pact") : await n(".pact") === 1, "the family pact is among the children's tasks");
  // a question comes back, on the tasks page only, from a story read three days ago
  await go("#/stage/pig/read");
  await p.evaluate(() => { const id = decodeURIComponent([...document.querySelectorAll("#sec-read .rcard")].find(c => c.querySelector(".rc-n")).getAttribute("href").split("/").pop()), k = "akhlaq-app-v1", s = JSON.parse(localStorage.getItem(k)); s.read = { [id]: Date.now() - 3 * 864e5 }; localStorage.setItem(k, JSON.stringify(s)); });
  await p.goto(base + "?intro=0&n=2" + TASKS); await p.waitForTimeout(900); await go(TASKS);
  ok(await n(".recall [data-act=recall]") >= 2, "a question returns from a story read three days ago");
  if (await n(".recall [data-act=recall]")) { await p.click("#view .recall [data-act=recall]"); await p.waitForTimeout(300); ok(await n(".recall .fb") === 1, "and its answer shows"); }
  await go(HAND); ok(!await n(".recall"), "the hand page stays free of it");
  // progress
  await go("#/record");
  ok(await n(".rec-top > div") === 3 && await n(".hg-row") === 5 && await n(".rec14") === 1 && await n(".stamps") === 1 && !await n("[data-act=bkexport]"), "one page of progress: three numbers, the fingers, two weeks, the stamps, and no backup box");
  await p.click("#view details.fold summary"); await p.waitForTimeout(150); ok(await n("details.rec") === 5, "the detailed record opens under them");
  if (!adult) { await go("#/me"); ok(await at() === "#/" && await n(".hguide") === 1, "#/me leads to the child's hand"); }
  // widths
  for (const w of [320, 390, 768, 1280]) {
    await p.setViewportSize({ width: w, height: 820 }); const wide = [];
    for (const h of [HAND, "#/stage/human", "#/stage/human/read", "#/stage/sabiq", "#/stage/pig/work", TASKS, "#/record"]) { await go(h); const o = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (o > 1) wide.push(h + " +" + o); }
    ok(!wide.length, `nothing wider than a ${w} px screen ${wide.join(", ")}`);
  }
  await end();
}
try {
  await Promise.all([[true, "ar"], [true, "en"], [false, "ar"], [false, "en"]].map(a => walk(...a)));
} catch (e) { bad++; console.log("FAIL " + e.message); }
await browser.close(); server?.close();
console.log(bad ? `${bad} FAILED` : "all pass"); process.exit(bad ? 1 : 0);
