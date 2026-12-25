"""Build the public web-app folder (outputs/public-dist) from outputs/app.
Copies only what the app loads; never docs, tests, sources, screenshots or *.pre-*.js.
Deploy from outputs/server, so the /api Functions go with it (wrangler pinned to an exact version, so a new release is never fetched unasked):
  cd outputs/server && npm run deploy:production     (npx -y wrangler@4.167.0 pages deploy --branch main --commit-dirty=true)
"""
import os, re, shutil, subprocess, sys
try: sys.stdout.reconfigure(errors="replace")
except Exception: pass
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
APP, OUT, PUB = os.path.join(ROOT, "app"), os.path.join(ROOT, "public-dist"), os.path.join(ROOT, "publish")
preview = "--family-preview" in sys.argv
if preview:
    if "--verify-release" in sys.argv: sys.exit("Preview is never a production build")
    OUT = os.path.join(ROOT, "family-preview")
sys.path.insert(0, PUB)
# Keep the production check outside the web root. A public checkout can build
# without the owner's private list but cannot use that build for production.
from pathlib import Path
import hashlib
terms_path = Path(PUB, "private-terms.txt")
stamp = Path(PUB, ".release.sha256")
def private_terms():
    if not terms_path.is_file(): return []
    return [x.strip() for x in terms_path.read_text("utf-8-sig").splitlines()
            if x.strip() and not x.lstrip().startswith("#")]

def release_digest():
    h = hashlib.sha256()
    for name in ("public-dist", "server/functions", "server/src", "server/package.json",
                 "server/wrangler.toml", "publish/build_public.py", "publish/private-terms.txt"):
        base = Path(ROOT, name)
        for f in sorted(base.rglob("*")) if base.is_dir() else [base]:
            if f.is_symlink(): sys.exit("Release contains a symbolic link")
            if not f.is_file(): continue
            h.update(f.relative_to(ROOT).as_posix().encode() + b"\0")
            with f.open("rb") as data:
                h.update(hashlib.file_digest(data, "sha256").digest())
    return h.hexdigest()

if "--verify-release" in sys.argv:
    if not private_terms() or not stamp.is_file() or stamp.read_text("ascii") != release_digest():
        sys.exit("Production check failed: rebuild with private terms and verify again")
    # An untracked draft (including a binary recording) must never ride along.
    tracked = set(subprocess.check_output(["git", "-C", ROOT, "ls-files", "-z"], text=True).split("\0"))
    for f in Path(OUT, "assets").rglob("*"):
        if f.is_file() and "app/" + f.relative_to(OUT).as_posix() not in tracked:
            sys.exit("Production check failed: untracked asset")
    print("Production files match the checked build")
    sys.exit(0)
if not preview: stamp.unlink(missing_ok=True)
import adult_page  # the adult page is generated from index.html (D3)
adult_page.write()

CANON = "https://tazkiya.family/"
FILES = ["mirror/index.html", "mirror/mirror.js", "index.html", "404.html", "age.js", "boot.js", "styles.css", "app.js", "fx.js", "intro.js", "fallback.js", "feedback.js", "sw.js", "manifest.json",
         "content/content.js", "content/content-adult.js", "content/books.js", "adult/index.html", "parents/index.html", "training/index.html", "privacy/index.html"]
MINIFY = ["app.js", "fx.js", "intro.js", "feedback.js", "styles.css"]  # minified on publish only; the source stays readable with no build step

# QR codes for the two public links, drawn once here (no request to any service) and shown in the share sheet
def qr_svgs():
    import qrcode, qrcode.image.svg
    for ed, url in (("kids", CANON), ("adult", CANON + "adult/")):
        q = qrcode.QRCode(error_correction=qrcode.constants.ERROR_CORRECT_M, box_size=10, border=2)
        q.add_data(url); q.make(fit=True)
        m = q.get_matrix(); n = len(m)
        path = "".join(f"M{x} {y}h1v1h-1z" for y, row in enumerate(m) for x, v in enumerate(row) if v)
        svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {n} {n}" shape-rendering="crispEdges">'
               f'<rect width="{n}" height="{n}" fill="#fff"/><path fill="#24364b" d="{path}"/></svg>\n')
        p = os.path.join(APP, "assets", f"qr-{ed}.svg")
        if not os.path.exists(p) or open(p, encoding="utf-8").read() != svg:
            open(p, "w", encoding="utf-8", newline="\n").write(svg)
qr_svgs()

def clear(d):
    # a folder held open by another program (an editor, a preview) must not stop the build: empty what can be emptied
    if not os.path.isdir(d): return
    try: shutil.rmtree(d)
    except OSError:
        shutil.rmtree(d, ignore_errors=True)
clear(OUT)
if os.path.isdir(OUT) and os.listdir(OUT): sys.exit("Build directory is not empty")
os.makedirs(OUT, exist_ok=True)
for f in FILES:
    os.makedirs(os.path.dirname(os.path.join(OUT, f)) or OUT, exist_ok=True)
    shutil.copy2(os.path.join(APP, f), os.path.join(OUT, f))
shutil.copytree(os.path.join(APP, "assets"), os.path.join(OUT, "assets"), dirs_exist_ok=True)

# G1.1: minify with a pinned esbuild (0.28.2: past the dev-server advisory GHSA-67mh-4wv8-2f99, which never applied to minifying); if it is not available the plain files stay (the build never fails for this)
def minify():
    npx = shutil.which("npx") or shutil.which("npx.cmd")
    if not npx: print("minify: npx not found, plain files kept"); return
    saved = 0
    for f in MINIFY:
        src, dst = os.path.join(OUT if preview else APP, f), os.path.join(OUT, f)
        original_size = os.path.getsize(src)
        try:
            r = subprocess.run([npx, "-y", "esbuild@0.28.2", src, "--allow-overwrite", "--minify", "--legal-comments=none", "--charset=utf8", "--outfile=" + dst],
                               capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=180)
            if r.returncode != 0: raise RuntimeError(r.stderr.strip()[:300])
            saved += original_size - os.path.getsize(dst)
        except Exception as e:
            if not preview: shutil.copy2(src, dst)
            print(f"minify: {f} kept plain ({e})")
    print(f"minify: {saved // 1024} KB saved before compression")
# the files loaded on demand get their content hash as their address (?v=), in app.js (FILEV) and in the service worker's
# install list, so a text fix reaches every phone and an unchanged file is not downloaded again (audit, 1 Dec 2026)
def lazy_versions():
    import hashlib
    hv = {}
    for k, f in (("books", "content/books.js"), ("adult", "content/content-adult.js")):
        with open(os.path.join(OUT, f), "rb") as fh: hv[k] = hashlib.sha256(fh.read()).hexdigest()[:10]
    import re
    def sub(f, pat, new):
        p = os.path.join(OUT, f)
        with open(p, encoding="utf-8") as fh: t = fh.read()
        if len(re.findall(pat, t)) != 1: raise SystemExit(f"lazy_versions: {pat!r} not found once in {f}")
        with open(p, "w", encoding="utf-8", newline="\n") as fh: fh.write(re.sub(pat, lambda m: new, t))
    # runs after minify(), which writes app.js afresh from the source: matches the plain and the minified form
    sub("app.js", r'books:\s*"",\s*adult:\s*""', f'books:"{hv["books"]}",adult:"{hv["adult"]}"')
    sub("sw.js", re.escape('"content/content-adult.js", "content/books.js"'), f'"content/content-adult.js?v={hv["adult"]}", "content/books.js?v={hv["books"]}"')
    print(f"lazy files: books {hv['books']}, adult {hv['adult']}")

if preview:
    from family_preview import prepare
    prepare(Path(OUT))
minify()

# The base content file is needed on first open. Its authoring source applies several revisions
# at load time. Ship the resulting data once, and verify that executing the result is equivalent.
def compact_base_content():
    target = os.path.join(OUT, "content", "content.js")
    script = r'''
const fs = require("node:fs");
const vm = require("node:vm");
const assert = require("node:assert/strict");
const file = process.argv[1];
function evaluate(source) {
    const window = {};
    vm.runInNewContext(source, {window}, {timeout: 10000});
    return structuredClone(window);
}
const before = evaluate(fs.readFileSync(file, "utf8"));
assert.deepEqual(Object.keys(before), ["AKHLAQ_CONTENT"]);
const source = "window.AKHLAQ_CONTENT=" + JSON.stringify(before.AKHLAQ_CONTENT) + ";\n";
assert.deepEqual(evaluate(source), before);
fs.writeFileSync(file, source, "utf8");
'''
    subprocess.run(["node", "-e", script, target], check=True, timeout=30)


compact_base_content()
lazy_versions()

# security headers for a static site (Cloudflare Pages). Cloudflare Web Analytics (anonymous visit counts, approved by
# the owner on 23 Nov 2026) is the one outside script, with its beacon endpoint. The one outside image host is Google's, for the
# account holder's own Google picture (owner request, 24 Nov 2026). The app has no inline scripts and loads everything from
# its own origin; inline style attributes are used by the views, hence 'unsafe-inline' for styles only.
CSP = "; ".join([
    "default-src 'self'", "script-src 'self' https://static.cloudflareinsights.com", "style-src 'self' 'unsafe-inline'", "img-src 'self' data: blob: https://lh3.googleusercontent.com",
    "font-src 'self'", "connect-src 'self' https://cloudflareinsights.com", "manifest-src 'self'", "worker-src 'self'", "media-src 'self'",
    "object-src 'none'", "base-uri 'self'", "form-action 'none'", "frame-ancestors 'none'", "upgrade-insecure-requests"])
PERM = "camera=(), microphone=(), geolocation=(), payment=(), usb=(), serial=(), bluetooth=(), hid=(), midi=(), display-capture=(), magnetometer=(), gyroscope=(), accelerometer=()"
# "! Access-Control-Allow-Origin" removes Cloudflare's default "*", so other sites cannot read the files from script (A5)
HEADERS = f"""/*
  ! Access-Control-Allow-Origin
  X-Content-Type-Options: nosniff
  Referrer-Policy: no-referrer
  Content-Security-Policy: {CSP}
  Permissions-Policy: {PERM}
  X-Frame-Options: DENY
  Cross-Origin-Opener-Policy: same-origin
  Cross-Origin-Resource-Policy: same-origin
  Strict-Transport-Security: max-age=31536000
/sw.js
  Cache-Control: no-cache
/index.html
  Cache-Control: no-cache
/
  Cache-Control: no-cache
/manifest.json
  Cache-Control: no-cache
  Content-Type: application/manifest+json
/adult/*
  Cache-Control: no-cache
/parents/*
  Cache-Control: no-cache
/training/*
  Cache-Control: no-cache
/privacy/*
  Cache-Control: no-cache
/assets/*
  Cache-Control: public, max-age=604800
/robots.txt
  Cache-Control: no-cache
/sitemap.xml
  Cache-Control: no-cache
https://:project.pages.dev/*
  X-Robots-Tag: noindex, nofollow
https://:version.:project.pages.dev/*
  X-Robots-Tag: noindex, nofollow
"""
open(os.path.join(OUT, "_headers"), "w", encoding="utf-8").write(HEADERS)
# open to search engines since 23 Nov 2026 (owner's decision): the public pages are listed in the sitemap;
# /api/ stays out (its responses also carry X-Robots-Tag), and the pages.dev copies carry noindex in _headers
SITE = "https://tazkiya.family"
ROBOTS = f"""User-agent: *
Allow: /
Disallow: /api/

Sitemap: {SITE}/sitemap.xml
"""
# lastmod (26 Nov 2026): the newest of the page and, for the app pages, the files that make up what a visitor reads
import datetime
def lastmod(files):
    # the last commit that changed any of the files (a fresh checkout makes every file's mtime "today"); a build from a
    # git-archive export names the repository in TAZKIYA_GIT_DIR (its .git folder); mtime when neither is there
    gd = os.environ.get("TAZKIYA_GIT_DIR") or os.path.join(ROOT, ".git")
    try:
        out = subprocess.run(["git", "--git-dir", gd, "log", "-1", "--format=%cs", "HEAD", "--"] + ["app/" + f for f in files],
                             capture_output=True, text=True, timeout=30).stdout.strip()
        if re.fullmatch(r"\d{4}-\d{2}-\d{2}", out): return out
    except Exception: pass
    ts = max(os.path.getmtime(os.path.join(APP, f)) for f in files)
    return datetime.datetime.fromtimestamp(ts, datetime.timezone.utc).strftime("%Y-%m-%d")
APP_FILES = ["app.js", "content/content.js", "content/content-adult.js", "content/books.js"]
PAGES = [("/", ["index.html"] + APP_FILES), ("/adult/", ["adult/index.html"] + APP_FILES), ("/training/", ["training/index.html"]),
         ("/parents/", ["parents/index.html"]), ("/privacy/", ["privacy/index.html"])]
SITEMAP = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + "".join(
    f"  <url><loc>{SITE}{p}</loc><lastmod>{lastmod(fs)}</lastmod></url>\n" for p, fs in PAGES) + "</urlset>\n"
# IndexNow (26 Nov 2026): Bing, Yandex and the other members fetch this key file to confirm that a ping comes from the site's owner.
# The key is public by design; publish/indexnow.py sends the sitemap's pages after a deploy.
for f in os.listdir(APP):
    if re.fullmatch(r"[0-9a-f]{32}\.txt", f): shutil.copy2(os.path.join(APP, f), os.path.join(OUT, f))
open(os.path.join(OUT, "sitemap.xml"), "w", encoding="utf-8").write(SITEMAP)
open(os.path.join(OUT, "robots.txt"), "w", encoding="utf-8").write(ROBOTS)

if preview:
    from family_preview import isolate
    isolate(Path(OUT))

# privacy gate: no private names, paths or contacts in the public build. Extra private terms (names that must never
# appear) come from publish/private-terms.txt, a local file that is never published (A4)
extra = private_terms()
# generic patterns here; owner and family terms live only in the private terms file
bad = re.compile(r"[A-Z]:\\Users|/Users/|@gmail\.com" +"".join("|" + re.escape(x) for x in extra), re.I)
# the foundation's public name, shown on the training page (owner decision, 23 Nov 2026): only this exact phrase passes
PUBLIC_OK = ["Temessek Foundation for Research, Publishing and Training", "Temessek Foundation", "https://temessek.com/", "temessek-foundation.svg"]
hits = []
for d, _, fs in os.walk(OUT):
    for f in fs:
        p = os.path.join(d, f)
        if f.endswith((".js", ".html", ".json", ".css", ".txt", ".svg")) or f == "_headers":
            t = open(p, encoding="utf-8").read()
            for ok_phrase in PUBLIC_OK: t = t.replace(ok_phrase, "")
            if bad.search(t): hits.append("private text match in " + os.path.relpath(p, OUT))
        elif f.lower().endswith((".jpg", ".jpeg", ".png", ".webp")):
            # images: no EXIF or XMP (camera, place, author, software paths)
            from PIL import Image
            with Image.open(p) as im:
                if len(im.getexif()) or "xmp" in im.info or "XML:com.adobe.xmp" in im.info or "exif" in im.info:
                    hits.append(f"{f}: image metadata (EXIF/XMP)")
if hits: sys.exit("privacy gate failed: " + "; ".join(hits[:10]))
if extra and not preview: stamp.write_text(release_digest(), "ascii")
n = sum(len(fs) for _, _, fs in os.walk(OUT))
print(f"{os.path.basename(OUT)} ready: {n} files ({len(extra)} private terms checked)")
