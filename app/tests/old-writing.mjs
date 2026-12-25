// The first journal's writing (until 24 Dec 2026): read again, saved as text, and carried by the backup both ways.
// Real browser, invented text. Usage (from outputs/app): node tests/old-writing.mjs [folder for screenshots]
import http from "node:http";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), SHOTS = process.argv[2] || "";
const require = createRequire(import.meta.url);
function playwright() {
  const spots = ["playwright", "playwright-core"];
  const npx = path.join(process.env.LOCALAPPDATA || path.join(os.homedir(), ".npm"), process.env.LOCALAPPDATA ? "npm-cache/_npx" : "_npx");
  if (fs.existsSync(npx)) for (const d of fs.readdirSync(npx)) spots.push(path.join(npx, d, "node_modules/playwright"));
  for (const s of spots) try { return require(s); } catch {}
  throw new Error("Playwright not found");
}
const MIME = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".webp": "image/webp", ".svg": "image/svg+xml", ".woff2": "font/woff2" };
const server = http.createServer((q, r) => {
  let f = path.join(ROOT, decodeURIComponent(new URL(q.url, "http://x").pathname));
  if (f.startsWith(ROOT) && fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, "index.html");
  if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404).end(); return; }
  r.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(r);
});
await new Promise(ok => server.listen(0, "127.0.0.1", ok));
const base = `http://127.0.0.1:${server.address().port}/`;
const browser = await playwright().chromium.launch({ channel: "chrome" }).catch(() => playwright().chromium.launch());
let bad = 0; const ok = (v, m) => { if (!v) bad++; console.log((v ? "ok   " : "FAIL ") + m); };
const T = Date.parse("2026-12-10T10:00:00Z"), tmp = fs.mkdtempSync(path.join(os.tmpdir(), "tz-old-"));
const mix = { zombie: 5, pig: 20, monkey: 30, human: 35, sabiq: 10 };
const prof = (edition, more) => Object.assign({ v: 1, mix, lang: "ar", fs: 19, edition, age: edition === "adult" ? "15+" : "9-14", gender: "m", name: edition === "adult" ? "سالم" : "ليلى", intro: true, tour: true, routeTour: true, guide: true }, more);
const adult = prof("adult", { twV: 2, notes: [{ id: "a1", t: T, d: "2026-12-10", tx: "سطر أول مخترع\nسطر ثان <b>عريض</b>" }, { id: "a2", t: T + 864e5, d: "2026-12-11", tx: "صفحة ثانية" }],
  bless: [{ id: "n20261210", t: T, tx: "نعمة مخترعة", src: "eve" }], chal: [{ id: "c1", t: T, tx: "تحدّ مخترع", f: "pig", done: true }], khabia: [{ id: "k1", t: T, tx: "خبيئة مخترعة" }], twDraft: "مسودة مخترعة" });
const child = prof("kids", { good: [{ id: "g1", t: T, tx: "حسنة من النسخة الأولى", f: "human" }], bad: [{ id: "b1", t: T, tx: "تحدّ من النسخة الأولى" }] }); // before version 2
async function open(store, hash = "#/") {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: "ar", serviceWorkers: "block", acceptDownloads: true });
  const p = await ctx.newPage(); p.setDefaultTimeout(9000); p.errs = []; p.on("pageerror", e => p.errs.push(e.message));
  await p.route("**/api/**", r => r.fulfill({ status: 404, contentType: "application/json", body: "{}" }));
  await p.goto(base + "privacy/"); await p.evaluate(s => Object.entries(s).forEach(([k, v]) => localStorage.setItem(k, typeof v === "string" ? v : JSON.stringify(v))), store);
  await p.goto(base + hash, { waitUntil: "load" }); await p.waitForTimeout(900); await skip(p); return p;
}
const skip = async p => { await p.waitForSelector(".film button", { timeout: 2500 }).catch(() => {}); await p.evaluate(() => [...document.querySelectorAll(".film button")].find(b => /Skip|تخط/.test(b.innerText))?.click()); await p.waitForTimeout(600); };
const text = p => p.locator("#view").innerText();
const raw = (p, id) => p.evaluate(k => JSON.parse(localStorage.getItem(k)), KEY(id));
const settings = async p => { await p.evaluate(() => document.querySelector("[data-act=settings]").click()); await p.waitForSelector(".setsheet", { state: "attached" }); };
const down = async (p, act) => { const [d] = await Promise.all([p.waitForEvent("download"), p.evaluate(a => document.querySelector(`[data-act=${a}]`).click(), act)]); const f = path.join(tmp, Date.now() + "-" + d.suggestedFilename()); await d.saveAs(f); return f; };
const restore = async (p, f) => { await settings(p); await p.setInputFiles("#bkFile", f); await p.waitForSelector("[data-act=bkyes]"); await Promise.all([p.waitForEvent("load"), p.evaluate(() => document.querySelector("[data-act=bkyes]").click())]); await p.waitForTimeout(700); await skip(p); };
const KEY0 = "akhlaq-app-v1", PKEY = KEY0 + ":profiles", KEY = id => (id === "p1" ? KEY0 : KEY0 + ":" + id); // as in app.js
const both = active => ({ [PKEY]: { active, list: ["p1", "p2"] }, [KEY("p1")]: adult, [KEY("p2")]: child });

try {
  let p = await open(both("p1"), "#/old"), t = await text(p);
  ok(["سطر أول مخترع", "صفحة ثانية", "نعمة مخترعة", "تحدّ مخترع", "خبيئة مخترعة", "مسودة مخترعة"].every(x => t.includes(x)), "the adult's pages, lines and draft are shown");
  ok(!t.includes("النسخة الأولى"), "another profile's writing is not shown"); ok(!(await p.locator("#view .nb-tx b").count()), "markup in a page stays text");
  if (SHOTS) await p.screenshot({ path: path.join(SHOTS, "old-adult.png"), fullPage: true });
  const txt = fs.readFileSync(await down(p, "oldsave"), "utf8");
  ok(txt.includes("سطر أول مخترع\r\nسطر ثان") && txt.includes("خبيئة مخترعة") && txt.includes("مسودة مخترعة"), "the text copy holds everything");
  await p.evaluate(() => { location.hash = "#/tadwin"; }); await p.waitForTimeout(500);
  ok(await p.locator('#view a[href="#/old"]').count() === 1, "the journal page has a door to it");
  await settings(p); ok(await p.locator('.setsheet a[href="#/old"]').count() === 1, "so do the settings");
  if (SHOTS) await p.locator('.setsheet a[href="#/old"]').scrollIntoViewIfNeeded(), await p.screenshot({ path: path.join(SHOTS, "old-settings.png") });
  const file = await down(p, "bkexport"), bk = JSON.parse(fs.readFileSync(file, "utf8"));
  ok(bk.old.p1.notes.length === 2 && bk.old.p2.bless.length === 1 && bk.old.p2.chal.length === 1 && !bk.states.p1.notes, "the backup holds every profile's writing, beside the states");
  ok((await raw(p, "p1")).notes.length === 2 && (await raw(p, "p2")).good.length === 1, "nothing on the device changed"); ok(!p.errs.length, "no script errors " + p.errs); await p.context().close();

  p = await open(both("p2"), "#/old"); t = await text(p);
  ok(t.includes("حسنة من النسخة الأولى") && t.includes("تحدّ من النسخة الأولى") && !t.includes("نعمة مخترعة"), "a child's first-version lines open in the child's profile only");
  if (SHOTS) await p.screenshot({ path: path.join(SHOTS, "old-child.png") }); await p.context().close();

  p = await open({ [PKEY]: { active: "p1", list: ["p1"] }, [KEY("p1")]: prof("adult", {}) }, "#/old");
  ok(!(await p.locator(".oldp").count()), "a profile without old writing gets no such page"); await settings(p); ok(!(await p.locator('.setsheet a[href="#/old"]').count()), "and no door in the settings");
  await restore(p, file); await p.evaluate(() => { location.hash = "#/old"; }); await p.waitForTimeout(500); t = await text(p);
  ok(t.includes("سطر أول مخترع") && t.includes("مسودة مخترعة") && (await raw(p, "p2")).bless.length === 1, "a backup brings it to an empty device");
  await restore(p, file); ok((await raw(p, "p1")).notes.length === 2 && (await raw(p, "p1")).bless.length === 1, "restoring twice doubles nothing"); await p.context().close();

  const before = path.join(tmp, "before.json"); fs.writeFileSync(before, JSON.stringify({ app: "tazkiya", v: 1, at: "2026-12-12T10:00:00Z", profiles: { active: "p1", list: ["p1"] }, states: { p1: adult } }));
  p = await open({ [PKEY]: { active: "p1", list: ["p1"] }, [KEY("p1")]: prof("adult", { twV: 2, notes: [{ id: "a1", t: T + 5, tx: "نص آخر بالرقم نفسه" }], twDraft: "مسودة الجهاز" }) });
  await restore(p, before); const r = await raw(p, "p1");
  ok(["نص آخر بالرقم نفسه", "صفحة ثانية", "مسودة مخترعة"].every(x => r.notes.some(e => e.tx === x)) && r.notes.some(e => e.tx.startsWith("سطر أول")) && r.twDraft === "مسودة الجهاز" && new Set(r.notes.map(e => e.id)).size === r.notes.length, "a backup from before 24 Dec joins what the device holds, and loses neither");
  ok(!p.errs.length, "no script errors " + p.errs); await p.context().close();
} catch (e) { bad++; console.log("FAIL " + (e.stack || e)); }
await browser.close(); server.close(); fs.rmSync(tmp, { recursive: true, force: true });
console.log(bad ? `${bad} FAILED` : "all pass"); process.exitCode = bad ? 1 : 0;
