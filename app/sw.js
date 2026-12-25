/* تزكية: عامل الخدمة للعمل دون اتصال والتثبيت (PWA).
 * Pages: network first (with a time limit), falling back to the saved copy offline.
 * Files: versioned shell entries are reused, other files are refreshed in the background; offline, a file asked for with a newer ?v= falls back
 * to the saved copy of the same file. A new version installs quietly and waits: the app shows "a new version is
 * ready" and the user chooses when to switch (SKIP_WAITING), so a page never changes under a reader.
 * The app's page is saved under "./" only: the live server answers /index.html with a redirect to /, and Safari will not
 * show a saved page that came through a redirect ("Response served by service worker has redirections"), so on an
 * iPhone the app failed to open whenever it fell back to its saved page (no network, or a slow one). Every saved page
 * is also served as a fresh copy without its redirect history (clean), which repairs copies saved by older versions.
 * content-adult.js and books.js are listed without ?v= here; build_public.py writes each one's content hash into the
 * published copy (and app.js asks for the same address), so a changed file gets a new address and an unchanged one is kept.
 * Release: bump CACHE, and keep the ?v= numbers below equal to those in index.html (the smoke test checks this). */
const CACHE = "tazkiya-2026-12-25e";
const CORE = [
  "./", "manifest.json", "mirror/", "mirror/mirror.js?v=2", "privacy/", "parents/", "age.js?v=3", "boot.js?v=1", "styles.css?v=124", "app.js?v=156", "fx.js?v=3", "fallback.js?v=5", "content/content.js?v=48",
  "content/content-adult.js", "content/books.js", "feedback.js?v=2",
  "assets/hand.webp", "assets/right-hand-virtues.webp", "intro.js?v=2",
  "assets/intro/s1-fitra.webp", "assets/intro/s2-toddler.webp", "assets/intro/s3-child.webp", "assets/intro/s4-guide.webp",
  "assets/intro/ov-mist.webp", "assets/intro/ov-plate.webp", "assets/intro/ov-knot.webp",
  "assets/grain.png", "assets/icon-180.png", "assets/icon-192.png", "assets/icon-512.png", "assets/icon-maskable-512.png",
  "assets/fonts/plex-400-ar.woff2", "assets/fonts/plex-600-ar.woff2", "assets/fonts/plex-400-la.woff2",
  "assets/fonts/plex-600-la.woff2", "assets/fonts/amiri-400.woff2", "assets/fonts/amiri-700.woff2", "assets/fonts/cormorant-var.woff2",
  // the finger pictures at the exact addresses app.js asks for (ART in app.js), so they show offline
  "assets/vignettes/book-zombie.webp?v=5", "assets/vignettes/book-zombie-2.webp?v=5", "assets/vignettes/book-pig.webp?v=5", "assets/vignettes/book-pig-2.webp?v=5",
  "assets/vignettes/book-monkey.webp?v=5", "assets/vignettes/book-monkey-2.webp?v=5", "assets/vignettes/book-human.webp?v=5", "assets/vignettes/book-human-2.webp?v=5",
  "assets/vignettes/book-sabiq.webp?v=5", "assets/vignettes/book-sabiq-2.webp?v=5", "assets/vignettes/book-monkey-adult.webp?v=1", "assets/vignettes/book-human-adult.webp?v=1",
  "assets/vignettes/sym-zombie.webp?v=5", "assets/vignettes/sym-pig.webp?v=6", "assets/vignettes/sym-monkey.webp?v=5", "assets/vignettes/sym-human.webp?v=5",
  "assets/vignettes/sym-sabiq.webp?v=5",
  "assets/temessek-foundation.svg?v=1"
];
// An exact versioned shell URL names immutable bytes for this release.
const VERSIONED = new Set(CORE.filter(p => p.includes("?v=")).map(p => new URL(p, self.registration.scope).href));
const PAGE_WAIT = 5000; // ms before a slow network gives way to the saved page

// fetched again on every install; any other file whose address (with its ?v=) is already saved by the previous version is
// copied over instead of downloaded again, and files without ?v= are refreshed in the background on first use
const FRESH = new Set(["./", "mirror/", "manifest.json", "privacy/", "parents/"]);
// without these the app cannot open offline, so a failure to save one fails the install and the working version stays
const CRITICAL = /^(\.\/|boot\.js|styles\.css|app\.js|fx\.js|fallback\.js|feedback\.js|content\/content\.js)(\?|$)/;

self.addEventListener("install", e => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    const old = await Promise.all((await caches.keys()).filter(k => k.startsWith("tazkiya-") && k !== CACHE).map(k => caches.open(k)));
    const fromOld = async u => { for (const oc of old) { const r = await oc.match(u); if (r) return r; } return null; };
    const save = async u => {
      const r = FRESH.has(u) ? null : await fromOld(u);
      // The first page already fetched these exact versioned URLs. Reuse the HTTP cache
      // even on first install. Never reuse an unversioned entry point this way.
      if (r) return c.put(u, r);
      const mode = VERSIONED.has(scopeUrl(u)) ? "force-cache" : "reload";
      const response = await fetch(new Request(scopeUrl(u), { cache: mode }));
      if (!response.ok || response.redirected ||
          (/\.js(\?|$)/.test(u) && !/javascript/i.test(response.headers.get("content-type") || "")) ||
          (/\.css(\?|$)/.test(u) && !/text\/css/i.test(response.headers.get("content-type") || "")))
        throw new Error("Incomplete app install");
      return c.put(u, response);
    };
    await Promise.all(CORE.filter(u => CRITICAL.test(u)).map(save));
    // Bound the number of optional responses being copied at once on small phones.
    const queue = CORE.filter(u => !CRITICAL.test(u));
    async function drain() { while (queue.length) await save(queue.shift()).catch(() => null); }
    await Promise.all(Array.from({ length: 4 }, drain));
    // pictures and word timings saved on first use stay saved across versions (offline story pages keep their pictures)
    for (const oc of old) {
      for (const req of await oc.keys()) {
        if (!/\/assets\//.test(new URL(req.url).pathname) || await c.match(req)) continue;
        const r = await oc.match(req); if (r) await c.put(req, r).catch(() => null);
      }
    }
  })());
});

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("tazkiya-") && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener("message", e => { if (e.data && e.data.type === "SKIP_WAITING") self.skipWaiting(); });

const scopeUrl = p => new URL(p, self.registration.scope).href;
const OFFLINE = () => new Response("offline", { status: 503, headers: { "content-type": "text/plain; charset=utf-8" } });
// a response that came through a redirect cannot answer a page load in Safari: give the same bytes as a new response
const clean = r => (r && r.redirected ? r.blob().then(b => new Response(b, { status: r.status, statusText: r.statusText, headers: r.headers })) : r);

// the network's answer, or a rejection after PAGE_WAIT; the request itself goes on, and is the last resort when nothing is saved
function inTime(net) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("slow")), PAGE_WAIT);
    net.then(r => { clearTimeout(timer); resolve(r); }, err => { clearTimeout(timer); reject(err); });
  });
}
function pageFromNetwork(req) { return inTime(fetch(req)); }

// A storage failure must not turn a working network into an offline error.
function savePage(e, key, r) {
  if (r.ok && r.type === "basic" && !r.redirected) {
    const copy = r.clone();
    e.waitUntil(caches.open(CACHE).then(c => c.put(key, copy)).catch(() => null));
  }
}
const savedPage = key => caches.match(key, { cacheName: CACHE }).then(clean).catch(() => null);

self.addEventListener("fetch", e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== self.location.origin) return;
  if (url.pathname.startsWith(new URL(self.registration.scope).pathname + "api/")) return; // the server's answers are never cached
  if (/\.mp3$/.test(url.pathname)) return; // recorded narration: straight from the network, which answers the player's range requests
  if (req.mode === "navigate") {
    // the adult page is the app with the adult edition's preview tags; offline, open the app in that edition
    if (/\/adult\/(index\.html)?$/.test(url.pathname)) {
      const adultOffline = () => Response.redirect(scopeUrl("./?ed=adult"), 302);
      e.respondWith(pageFromNetwork(req).then(r => r.status >= 500 ? adultOffline() : r).catch(adultOffline));
      return;
    }
    // other pages beside the app (the parents page, a missing address): from the network, never saved as the app's page
    const root = new URL(self.registration.scope).pathname;
    if (url.pathname !== root && url.pathname !== root + "index.html") {
      // Only static public pages belong in the offline library. Do not retain arbitrary
      // navigation URLs or their query strings on a shared device.
      if (!/^(parents|training|privacy|mirror)\/(index\.html)?$/.test(url.pathname.slice(root.length))) return;
      const key = url.origin + url.pathname.replace(/index\.html$/, "");
      e.respondWith(fetch(req).then(async r => {
        if (r.status >= 500) return await savedPage(key) || r;
        savePage(e, key, r);
        return r;
      }).catch(async () => await savedPage(key) || OFFLINE()));
      return;
    }
    const net = fetch(req).then(async r => {
      if (r.status >= 500) return await savedPage("./") || r;
      savePage(e, "./", r);
      return r;
    });
    // slow network and no saved page: wait for the network after all rather than answer "offline"
    e.respondWith(inTime(net).catch(() => savedPage("./").then(r => r || net.catch(() => OFFLINE()))));
    return;
  }
  e.respondWith(caches.open(CACHE).then(c => c.match(req).then(hit => ({ c, hit })))
    .catch(() => null).then(pair => {
    if (!pair) return fetch(req);
    const { c, hit } = pair;
    if (hit && VERSIONED.has(req.url)) return hit;
    const net = fetch(req).then(r => { if (r && r.ok && r.type === "basic") e.waitUntil(c.put(req, r.clone()).catch(() => {})); return r; });
    if (hit) { e.waitUntil(net.catch(() => null)); return hit; }
    return net.catch(() => c.match(req, { ignoreSearch: true }).then(r => r || new Response("", { status: 504 })));
  }));
});
