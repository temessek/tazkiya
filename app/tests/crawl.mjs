// Opens every page a reader can reach by links, in each age edition and language, and fails on a script error,
// a missing page, or a page that did not draw. Usage (from outputs/app): node tests/crawl.mjs [baseUrl]
// With no address it serves this folder. Needs Playwright and Chrome or Chromium, like smoke.mjs.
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
const MIME = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".webp": "image/webp", ".png": "image/png", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".mp3": "audio/mpeg", ".jpg": "image/jpeg" };
let base = process.argv[2], server;
if (!base) {
  server = http.createServer((q, r) => {
    let f = path.join(ROOT, decodeURIComponent(new URL(q.url, "http://x").pathname));
    if (!f.startsWith(ROOT)) { r.writeHead(403).end(); return; }
    if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, "index.html");
    if (!fs.existsSync(f)) { r.writeHead(404).end(); return; }
    r.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(r);
  });
  await new Promise(ok => server.listen(0, "127.0.0.1", ok)); base = `http://127.0.0.1:${server.address().port}/`;
}
const { chromium } = playwright();
const browser = await chromium.launch({ channel: "chrome" }).catch(() => chromium.launch());
const STAGES = ["zombie", "pig", "monkey", "human", "sabiq"], t0 = Date.now(), LIMIT = 420000;
let bad = 0;
await Promise.all([["adult", "ar"], ["adult", "en"], ["4-8", "ar"], ["4-8", "en"], ["9-12", "ar"], ["teen", "ar"]].map(async ([who, lang]) => {
  const c = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: lang, serviceWorkers: "block" }), p = await c.newPage();
  let errs = []; p.on("pageerror", e => errs.push(e.message));
  await p.goto(base + "?lang=" + lang, { waitUntil: "load" });
  await p.locator("[data-act=introed]").nth(who === "adult" ? 2 : who === "teen" ? 1 : 0).click();
  await p.waitForTimeout(400);
  if (who === "9-12") await p.evaluate(() => document.querySelectorAll("[data-act=setage]")[1]?.click());
  await p.waitForTimeout(200);
  await p.evaluate(() => document.querySelector("[data-act=whogo]")?.click());
  await p.waitForTimeout(400);
  await p.evaluate(() => [...document.querySelectorAll("button")].find(b => /تخطَّ|Skip/.test(b.innerText))?.click());
  await p.waitForTimeout(300);
  const seen = new Set(), queue = ["#/", "#/me", "#/tasks", "#/library", "#/evening", "#/record", "#/about", "#/sources", "#/faq", ...STAGES.flatMap(s => ["#/stage/" + s, "#/stage/" + s + "/work"])], fail = [];
  while (queue.length && Date.now() - t0 < LIMIT) {
    const h = queue.shift(); if (seen.has(h)) continue; seen.add(h); errs = [];
    await p.evaluate(h => { document.getElementById("view").dataset.crawl = "1"; document.getElementById("view").firstElementChild?.setAttribute("data-old", "1"); location.hash = h; }, h);
    await p.waitForTimeout(120);
    const r = await p.evaluate(() => ({ links: [...document.querySelectorAll('#view a[href^="#/"]')].map(a => a.getAttribute("href")), missing: document.body.dataset.route === "missing", old: !!document.querySelector("#view > [data-old]"), wide: document.documentElement.scrollWidth - document.documentElement.clientWidth }));
    if (errs.length || r.missing || (r.old && h !== "#/")) fail.push(`${h}: ${errs[0] || (r.missing ? "missing page" : "not drawn")}`);
    if (r.wide > 1) fail.push(`${h}: ${r.wide}px wider than the screen`);
    r.links.forEach(x => { if (!seen.has(x)) queue.push(x); });
  }
  if (queue.length) fail.push("time limit, not visited: " + queue.length);
  bad += fail.length; console.log(`${who} ${lang}: ${seen.size} pages, ${fail.length} failures`); fail.slice(0, 12).forEach(f => console.log("  " + f));
  await c.close();
}));
await browser.close(); server?.close();
console.log(bad ? "CRAWL FAILED" : "CRAWL OK"); process.exit(bad ? 1 : 0);
