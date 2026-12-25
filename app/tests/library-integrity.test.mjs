import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import path from "node:path";
import { fileURLToPath } from "node:url";

const dir = process.env.AKHLAQ_CONTENT_DIR || fileURLToPath(new URL("../content/", import.meta.url));
const window = {};
for (const f of ["content.js", "content-adult.js", "books.js"]) {
  vm.runInNewContext(fs.readFileSync(path.join(dir, f), "utf8"), { window }, { filename: f, timeout: 5000 });
}
const { AKHLAQ_CONTENT: kids, AKHLAQ_CONTENT_ADULT: adult, AKHLAQ_BOOKS: books } = window;
const defect = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f-\u009f\ufffd]|\[object Object\]|\b(?:undefined|NaN|TODO|FIXME)\b|<\/?[a-z][^>]*>|\$\{|\{\{|\x60{3}|^\s*(?:assistant|system|user|prompt)\s*:|\b(?:window\.AKHLAQ_|console\.log\(|document\.querySelector\()/iu;
function strings(value, key, counts) {
  if (typeof value === "string") {
    counts.strings++;
    assert.doesNotMatch(value, defect, key);
    return;
  }
  if (!value || typeof value !== "object") return;
  if (value.options && Array.isArray(value.options)) {
    counts.questions++;
    assert.ok(Number.isInteger(value.correct) && value.options[value.correct], key);
    for (const lang of ["ar", "en"]) {
      const labels = value.options.map(o => o[lang].trim().normalize("NFC"));
      assert.ok(labels.every(Boolean) && new Set(labels).size === labels.length, key);
    }
  }
  for (const [k, v] of Object.entries(value)) strings(v, key + "/" + (v?.id || k), counts);
}
test("check evaluated text including final overrides, feminine forms, exercises and family prompts", () => {
  const counts = { strings: 0, questions: 0 };
  strings({ kids, adult, books }, "", counts);
  console.log(counts);
});
test("the pharmacy source retains the complete book title in both languages", () => {
  const r = adult.stages.sabiq.readings.find(x => x.id === "as-r4");
  assert.match(r.source.ar, /كتاب ذم الجاه والرياء/);
  assert.match(r.source.en, /Book of Condemning Status and Showing Off/);
});
test("the swing question compares quantities from the same point in the story", () => {
  const q = kids.stages.human.quiz.find(x => x.id === "human-q1");
  assert.equal(q.readingId, "human-r1");
  assert.match(q.q.ar, /اتّفق/);
  for (const o of q.options) {
    assert.match(o.ar, /مر/);
    assert.match(o.en, /times$/);
  }
  assert.equal(q.options[q.correct].en, "Ten times");
  assert.equal(q.options[q.correct].ar, "عشر مرات");
});
test("distinguish the teacher's example from Salma's daily screen time", () => {
  const q = books.find(b => b.id === "book-zombie-2").chapters[1].quiz.find(x => x.id === "book-zombie-2-c2q1");
  assert.match(q.q.ar, /المعلّمة/);
  assert.match(q.q.en, /teacher/);
  assert.equal(q.options[q.correct].en, "Forty-two hours");
  assert.equal(q.options[q.correct].ar, "اثنتين وأربعين ساعة");
  assert.match(q.why.en, /44 hours and 20 minutes/);
  assert.match(q.why.ar, /٤٤ ساعة و٢٠ دقيقة/);
});
test("reject embedded controls and leaked template markers without rejecting quotations", () => {
  for (const s of ["title\x01", "نصّ\uFFFD", "<span>word</span>", "[object Object]", "assistant: draft", "$" + "{title}"])
    assert.match(s, defect);
  for (const s of ["«سؤال»", "﴿…﴾", "[like the one lost in darkness]", "اكتب جملة عن يومك."])
    assert.doesNotMatch(s, defect);
});

test("chapter feedback follows the scene and the promise follows a night of sleep", () => {
  for (const b of books) {
    for (const q of b.chapters.at(-1).quiz) {
      assert.doesNotMatch(q.why.en, /door (?:to|of) the (?:thumb|(?:long|ring|index) finger)/i, q.id);
      assert.doesNotMatch(q.why.ar, /باب (?:الوسطى|البنصر|السبابة|الإبهام)/, q.id);
    }
  }
  const q = books.find(b => b.id === "book-human-adult").chapters[4].quiz[1];
  assert.match(q.options[q.correct].ar, /قبل النوم/);
  assert.match(q.options[q.correct].en, /before bed/);
});


test("teen catalogue is reviewed for ages 13 and 14, including shared reading links", () => {
  const reviewed = {zombie:[5,9,12,15],pig:[5,9,12,15,17],monkey:[5,9,15,16],human:[4,5,9,12,15,18],sabiq:[5,9,12,15]};
  for(const [stage, numbers] of Object.entries(reviewed)){
    const st=kids.stages[stage];
    assert.deepEqual(Array.from(st.readings).filter(r=>r.ages==="15+").map(r=>r.id).sort(),numbers.map(n=>stage+"-r"+n).sort());
    for(const q of st.quiz)assert.ok(st.readings.some(r=>r.id===q.readingId),q.id);
  }
  assert.equal(books.filter(b=>b.ages==="15+").length,5);
  for(const b of books.filter(b=>b.ages==="15+"))assert.equal(b.chapters.length,5);
  assert.doesNotMatch(JSON.stringify(kids.faq),/15\+/);
  const r=kids.stages.sabiq.readings.find(r=>r.id==="sabiq-r9");
  assert.match(r.body.ar.join(" "),/ورافقتها أم/);
  assert.match(r.body.en.join(" "),/with her mother/);
  assert.doesNotMatch(JSON.stringify(kids.stages.monkey.readings),/وصفّق الصوت|the voice clapped|monkey-r12/);
});
test("teen stories protect pupils' private details and avoid sharing passwords", () => {
  const photo=books.find(b=>b.id==="book-human-adult").chapters[4].body;
  assert.match(photo.ar.join(" "),/موافقة كل أسرة/);
  assert.match(photo.en.join(" "),/neither his name nor his mark/);
  const page=books.find(b=>b.id==="book-sabiq-adult").chapters[1].body;
  assert.match(page.ar.join(" "),/من حسابها الخاص/);
  assert.match(page.en.join(" "),/through her own account/);
  assert.doesNotMatch(JSON.stringify(page),/كلمة سر الحساب|account password/);
});
