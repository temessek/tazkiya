// The adult journal keeps unsaved writing: page closed mid-save, offline, a save whose answer was lost, another device.
// Real browser, invented text, and a stand-in for /api/journal that follows server/src/journal.js (revision and last write).
// Usage (from outputs/app): node tests/diary.mjs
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
const server = http.createServer((q, r) => {
  let f = path.join(ROOT, decodeURIComponent(new URL(q.url, "http://x").pathname));
  if (f.startsWith(ROOT) && fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, "index.html");
  if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404).end(); return; }
  r.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(r);
});
await new Promise(ok => server.listen(0, "127.0.0.1", ok));
const base = `http://127.0.0.1:${server.address().port}/`;
const browser = await playwright().chromium.launch({ channel: "chrome" }).catch(() => playwright().chromium.launch());
let bad = 0;
const ok = (v, m) => { if (!v) bad++; console.log((v ? "ok   " : "FAIL ") + m); };
const PASS = "an invented passphrase", KEY = "tazkiya-diary-draft:";

// the server's one row; mode: "on", "down" (never arrives), "lost" (saved, but the answer never comes back)
const vault = () => ({ exists: false, revision: 0, cipher: "", last: "", mode: "on" });
async function device(v, ctx) {
  ctx ||= await browser.newContext({ viewport: { width: 390, height: 844 }, locale: "en", serviceWorkers: "block" });
  const p = await ctx.newPage(); p.setDefaultTimeout(8000); p.errs = []; p.on("pageerror", e => p.errs.push(e.message)); p.on("dialog", d => d.accept());
  await p.route("**/api/**", async r => {
    const u = new URL(r.request().url()).pathname, act = u.split("/").pop(), b = (() => { try { return r.request().postDataJSON() || {}; } catch { return {}; } })();
    const send = (o, status = 200) => r.fulfill({ status, contentType: "application/json", body: JSON.stringify(o) }).catch(() => {});
    if (!u.startsWith("/api/journal/")) return send({}, 404);
    if (act === "status") return send({ scope: "s", salt: "salt-one", exists: v.exists, accepted: v.exists, fresh: true, reading: false });
    if (act === "open") { if (b.initial && !v.exists) Object.assign(v, { exists: true, cipher: b.initial }); return send({ grant: "g", expires: Date.now() + 9e5 }); }
    if (act === "read") return send({ revision: v.revision, cipher: v.cipher });
    if (act === "save") {
      if (v.mode === "down") return r.abort().catch(() => {});
      if (v.last !== b.write && b.revision === v.revision) Object.assign(v, { revision: v.revision + 1, cipher: b.cipher, last: b.write });
      if (v.mode === "lost") return r.abort().catch(() => {}); // committed, no answer
      return v.last === b.write ? send({ revision: v.revision, write: v.last }) : send({}, 409);
    }
    return send({ ok: true, locked: true });
  });
  await p.goto(base + "?lang=en", { waitUntil: "load" });
  if (await p.locator("[data-act=introed]").count()) {
    await p.locator("[data-act=introed]").nth(2).click(); await p.waitForTimeout(400);
    await p.evaluate(() => document.querySelector("[data-act=whogo]")?.click()); await p.waitForTimeout(400);
    await p.evaluate(() => [...document.querySelectorAll("button")].find(b => /Skip/.test(b.innerText))?.click());
  }
  p.ctx = ctx; return p;
}
async function unlock(p) {
  await p.evaluate(() => { location.hash = "#/tadwin"; });
  await p.waitForSelector("#j-pass", { timeout: 15000 });
  // the opening film may cover a returning visit: skip it, as a reader would
  await p.evaluate(() => [...document.querySelectorAll(".film button")].find(b => /Skip/.test(b.innerText))?.click()); await p.waitForFunction(() => !document.querySelector("#view")?.closest("[inert]"));
  await p.fill("#j-pass", PASS);
  if (await p.locator("#j-confirm").count()) { await p.fill("#j-confirm", PASS); await p.check("#j-accept"); }
  await p.click("#j-go"); await p.waitForSelector("#j-text", { timeout: 30000 });
}
const type = async (p, t) => { await p.fill("#j-text", t); await p.waitForFunction(k => Object.keys(localStorage).some(x => x.startsWith(k)), KEY); await p.waitForTimeout(40); };
const saved = p => p.waitForFunction(() => /saved encrypted|saved now/.test(document.getElementById("j-save")?.textContent || ""), null, { timeout: 8000 }).then(() => true, () => false);
const drafts = p => p.evaluate(k => Object.keys(localStorage).filter(x => x.startsWith(k)).map(x => localStorage.getItem(x)), KEY);
const text = p => p.inputValue("#j-text"), count = p => p.locator("#j-pick option").count();

try {
  let v = vault(), p = await device(v), ctx = p.ctx;
  await unlock(p); await type(p, "first line");
  ok(await saved(p) && (await drafts(p)).length === 0, "a confirmed save leaves nothing on the device");

  await type(p, "first line, second thought"); // inside the 300 ms before the save starts
  const left = await drafts(p); await p.close();
  ok(v.revision === 1, "closed before the save began: the server never saw it");
  ok(left.length === 1 && !/second thought/.test(left[0]), "what waits on the device is encrypted");
  p = await device(v, ctx); await unlock(p);
  ok(await text(p) === "first line, second thought", "closed page: the last words are back");
  ok(await count(p) === 1, "closed page: no duplicate page");
  ok(await saved(p) && v.revision === 2 && (await drafts(p)).length === 0, "closed page: then saved to the server, and the device copy removed");

  v.mode = "down"; await type(p, "written with no connection"); await p.waitForTimeout(700);
  ok(/kept encrypted on this device/.test(await p.textContent("#j-save")), "offline: the status says where the text is");
  await p.close(); v.mode = "on"; p = await device(v, ctx); await unlock(p);
  ok(await text(p) === "written with no connection" && await saved(p), "offline then closed: the text is back and saved");

  v.mode = "down"; await type(p, "waiting for the network"); await p.waitForTimeout(600); v.mode = "on";
  await p.evaluate(() => window.dispatchEvent(new Event("online")));
  ok(await saved(p), "back online: saved without another key press");

  v.mode = "lost"; const was = v.revision; await type(p, "sent text"); await p.waitForTimeout(600); await type(p, "sent text and more"); await p.close(); v.mode = "on";
  ok(v.revision === was + 1, "answer lost: the server holds the earlier wording");
  p = await device(v, ctx); await unlock(p);
  ok(await text(p) === "sent text and more" && await count(p) === 1, "answer lost: newest wording back, one page");
  ok(await saved(p), "answer lost: saved");

  v.mode = "down"; await type(p, "words from the phone"); await p.close(); v.mode = "on";
  const q = await device(v); await unlock(q); await type(q, "words from the computer"); await saved(q); await q.ctx.close();
  p = await device(v, ctx); await unlock(p);
  const before = v.revision, merged = await saved(p), clean = (await drafts(p)).length === 0;
  const all = []; for (let i = 0; i < await count(p); i++) { await p.selectOption("#j-pick", String(i)); all.push(await text(p)); }
  ok(all.length === 2 && all.includes("words from the phone") && all.includes("words from the computer"), "two devices: both wordings kept: " + all.join(" | "));
  ok(merged && clean && v.revision >= before, "two devices: saved together, and the device copy removed");

  await p.evaluate(() => { Object.defineProperty(document, "hidden", { configurable: true, get: () => true }); });
  await p.selectOption("#j-pick", "0"); await p.evaluate(() => { const t = document.getElementById("j-text"); t.value = "typed, then another app"; t.dispatchEvent(new Event("input")); document.dispatchEvent(new Event("visibilitychange")); });
  await p.waitForTimeout(200);
  ok(await p.locator("#j-text").count() === 0, "leaving the page still locks the journal at once");
  await p.close(); p = await device(v, ctx); await unlock(p);
  ok(await text(p) === "typed, then another app", "locked in the same instant as the last key: the text is back");
  ok(!p.errs.length, "no script errors " + p.errs.join("; "));
} catch (e) { bad++; console.log("FAIL " + e.message); }
await browser.close(); server.close();
console.log(bad ? "DIARY FAILED" : "DIARY OK"); process.exit(bad ? 1 : 0);
