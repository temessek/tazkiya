"""Static demo only. No Functions, migration, feedback, sign-in or analytics."""
import re

def prepare(out):
    p = out / "app.js"
    js = p.read_text("utf8")
    for name in ("accInit","accCheck","shareApp","shareSheet","shareCard","moveGo","moveIn","restoreBackup","apiJson"):
        result = "Promise.resolve({status:503,body:{}})" if name == "apiJson" else "false"
        js, count = re.subn(r"(function " + name + r"\([^\n]*?\) \{)",r"\1 return " + result + ";",js)
        assert count == 1, name
    js = js.replace("https://tazkiya.family/", "/").replace("api/auth/google/start","#/")
    p.write_text(js,"utf8")
    (out/"feedback.js").write_text("/* static preview */","utf8")
    (out/"boot.js").write_text("/* no migration */","utf8")

def isolate(out):
    for p in out.glob("*.txt"):
        p.unlink()
    for p in (out/"assets").glob("qr-*.svg"):
        p.unlink()
    (out/"sitemap.xml").unlink()
    (out/"robots.txt").write_text("User-agent: *\nDisallow: /\n","utf8")
    p = out/"_headers"
    headers = re.sub(r" https://(static\.cloudflareinsights\.com|cloudflareinsights\.com|lh3\.googleusercontent\.com)", "", p.read_text("utf8"))
    p.write_text(headers.replace("/*\n","/*\n  X-Robots-Tag: noindex, nofollow\n",1),"utf8")
    notice = '<aside class="demo"><span lang="ar">تجربة محلية بلا حساب أو مزامنة أو تحليل. استخدم بيانات خيالية فقط.</span><span lang="en">Demo · Saved on this device only. No accounts, sync or analysis. Use fictional details.</span></aside>'
    css = """.demo{display:block;text-align:center;background:#fff1ce;color:#603e12;padding:7px 12px;font:600 14px/1.5 Arial}
    html[lang=ar] .demo [lang=en],html[lang=en] .demo [lang=ar],#shareBtn,[data-act^=share],[data-act^=move],[data-act^=bkimport],[data-act=evegcal],a[href*="api/auth"]{display:none!important}
    body.intro-open .sheet:has([data-act=introed])::after{content:"تجربة محلية · بيانات خيالية فقط";display:block;text-align:center;margin-top:12px;color:#704500;font-size:14px}
    html[lang=en] body.intro-open .sheet:has([data-act=introed])::after{content:"Local demo · Use fictional details only"}"""
    for p in out.rglob("*.html"):
        h = p.read_text("utf8")
        h = re.sub(r'<script type="application/ld\+json">.*?</script>',"",h,flags=re.S)
        h = re.sub(r'<(?:meta|link) [^>]*https://tazkiya\.family[^>]*>',"",h)
        h = h.replace("https://tazkiya.family/","/")
        if p.parent.name!="mirror":
            h=h.replace("<body>","<body>"+notice).replace("</head>","<style>"+css+"</style></head>")
        p.write_text(h,"utf8")
    (out/"privacy/index.html").write_text('<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>Privacy</title><main style="margin:10vh auto;max-width:36em;font:20px/1.8 Arial"><p dir=rtl>تجربة تزكية. تُحفظ بيانات التجربة في هذا المتصفح. استخدم أسماءً وتدوينات خيالية فقط. امسح بيانات الموقع بعد التجربة على جهاز مشترك. لا تسجيل أو مزامنة أو تحليل. اختيارات مرآتي لا تُحفظ.</p>Demo data stays in this browser. Use fictional names and notes. Clear site data after using a shared device. No accounts, sync or analysis. Mirror choices are never saved.<p><a href="/">تزكية · Tazkiya</a></p></main>',"utf8")
    assert not any((out/p).exists() for p in ("functions","_worker.js","_routes.json",".env"))
    assert not any(p.suffix in (".map",".py",".md",".toml",".sql",".log",".mjs",".ts") for p in out.rglob("*"))
