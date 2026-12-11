// Local editorial tool. Never executes a submission or sends it to a service.
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const app = fileURLToPath(new URL("../", import.meta.url));
function check(ok, message) { if (!ok) throw Error(message); }
function fields(o, allowed) {
  check(o && typeof o === "object" && !Array.isArray(o) &&
    Object.keys(o).every(k => allowed.includes(k)), "Unexpected field or invalid object");
}
function text(s) {
  check(typeof s === "string" && s.trim() && !/[<>\u0000-\u001f\u202a-\u202e\u2066-\u2069]|https?:|@|[0-9٠-٩]{7}/i.test(s), "Expected plain, nonempty text without links or contacts");
  return s.trim();
}
function pair(x) { fields(x, ["ar", "en"]); return { ar: text(x.ar), en: text(x.en) }; }

export function compile(data, catalog) {
  fields(data, ["id", "stage", "ages", "minutes", "title", "source", "pages", "ask", "quiz", "review"]);
  const { id, stage, ages, minutes, pages, quiz, review } = data;
  check(["zombie", "pig", "monkey", "human", "sabiq"].includes(stage), "Invalid stage");
  check(typeof id === "string" && /^[a-z]+-r[1-9]\d{0,5}$/.test(id) && id.startsWith(stage + "-r"), "Invalid reading ID");
  check(["4-8", "9-14", "15+", "all"].includes(ages), "Invalid reading band");
  check(Number.isInteger(minutes) && minutes > 0, "Expected a positive reading time");
  const qid = id.replace("-r", "-story-q");
  check(!Object.values(catalog.stages).some(st => st.readings.some(r => r.id === id) ||
    st.quiz.some(q => q.id === qid)), "ID already in use");
  check(Array.isArray(pages) && pages.length, "Missing pages");
  const lines = pages.map(pair);
  const body = { ar: lines.map(p => p.ar), en: lines.map(p => p.en) };
  const reading = { id, ages, minutes, title: pair(data.title), source: pair(data.source), body };
  if (ages === "4-8") reading.origin = reading.source;
  if (data.ask !== undefined) reading.ask = pair(data.ask);
  fields(quiz, ["q", "options", "correct", "why"]);
  check(Array.isArray(quiz.options) && quiz.options.length >= 2 && quiz.options.length <= 5 &&
    Number.isInteger(quiz.correct) && quiz.correct >= 0 && quiz.correct < quiz.options.length, "Invalid options or correct index");
  const options = quiz.options.map(pair);
  for (const lang of ["ar", "en"]) check(new Set(options.map(o => o[lang])).size === options.length, "Duplicate options");
  const question = { id: qid, readingId: id, type: "comprehension", q: pair(quiz.q), options, correct: quiz.correct, why: pair(quiz.why) };
  fields(review, ["rights", "privacy", "sources", "translation", "audioRights", "proseOnly"]);
  check(["rights", "privacy", "sources", "translation"].every(k => review[k] === true), "Review incomplete");
  const voice = review.audioRights === true && review.proseOnly === true && !/[﴿﴾]/.test(JSON.stringify(body));
  const narration = voice ? { readings: [{ id, stage, ages, title: reading.title, ...body, verse: false }] } : null;
  const target = "window.AKHLAQ_CONTENT.stages." + stage;
  const script = "\n" + target + ".readings.push(" + JSON.stringify(reading) + ");\n" +
    target + ".quiz.push(" + JSON.stringify(question) + ");\n";
  return { reading, question, narration, script };
}

function run() {
  const [, , mode, input] = process.argv;
  check(["check", "narration", "apply"].includes(mode) && input, "Usage: node tools/story.mjs check|narration|apply <reviewed.json>");
  const file = fs.realpathSync(input);
  const rel = path.relative(app, file);
  check(rel.startsWith(".." + path.sep) || path.isAbsolute(rel), "Keep submissions outside app/");
  const data = JSON.parse(fs.readFileSync(file, "utf8").replace(/^\uFEFF/, ""));
  const content = path.join(app, "content/content.js");
  const window = {};
  vm.runInNewContext(fs.readFileSync(content, "utf8"), { window }, { timeout: 5000 });
  const packet = compile(data, window.AKHLAQ_CONTENT);
  const terms = path.join(app, "../publish/private-terms.txt");
  if (fs.existsSync(terms)) {
    const deny = fs.readFileSync(terms, "utf8").split(/\r?\n/).map(x => x.trim().toLowerCase()).filter(x => x && !x.startsWith("#"));
    check(!deny.some(x => packet.script.toLowerCase().includes(x)), "Private text detected");
  }
  const id = packet.reading.id;
  if (mode === "narration") {
    check(packet.narration, "Narration needs separate rights and verse review");
    fs.writeFileSync(path.join(path.dirname(file), id + "-readings.json"), JSON.stringify(packet.narration, null, 2), { flag: "wx" });
  }
  if (mode === "apply") {
    if (packet.reading.ages === "4-8") {
      const image = path.join(app, "assets/stories", id + ".webp");
      const bytes = fs.readFileSync(image);
      check(bytes.length <= 200 * 1024 && bytes.toString("ascii", 0, 4) === "RIFF" &&
        bytes.toString("ascii", 8, 12) === "WEBP", "Expected the reviewed WebP illustration, at most 200 KiB");
    }
    fs.appendFileSync(content, packet.script);
  }
  console.log(mode, id, packet.reading.ages, packet.reading.body.ar.length, "pages");
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try { run(); } catch (e) {
    console.error(e instanceof SyntaxError ? "Invalid JSON" : e.code || e.message);
    process.exitCode = 1;
  }
}
