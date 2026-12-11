import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { readFileSync } from "node:fs";

const source = readFileSync(new URL("../sw.js", import.meta.url), "utf8");
const scope = "https://example.invalid/";
function worker({ bad, denied } = {}) {
  const events = {}, writes = [], requests = [];
  const self = { registration: { scope }, location: new URL(scope), addEventListener: (name, fn) => events[name] = fn };
  const cache = { match: async () => null, put: async key => writes.push(key) };
  const caches = { keys: async () => [], open: async () => { if (denied) throw Error("storage"); return cache; } };
  const fetch = async req => {
    requests.push(req);
    const path = new URL(req.url).pathname;
    const type = bad === path ? "text/html" : path.endsWith(".js") ? "text/javascript" : path.endsWith(".css") ? "text/css" : "text/html";
    return { ok: true, status: 200, type: "basic", headers: new Headers({ "content-type": type }), clone() { return this; } };
  };
  vm.runInNewContext(source, { self, caches, fetch, URL, Response, Request, setTimeout, clearTimeout });
  async function dispatch(name, path, mode) {
    const jobs = [];
    let response;
    events[name]({ request: { url: new URL(path || "", scope).href, method: "GET", mode },
      respondWith: r => response = r, waitUntil: p => jobs.push(p) });
    const result = await response;
    await Promise.all(jobs);
    return result;
  }
  return { dispatch, writes, requests };
}
test("reuse exact versions on install, refresh the document and manifest", async () => {
  const { dispatch, requests } = worker();
  await dispatch("install");
  assert.ok(requests.some(r => r.url.includes("app.js?v=")));
  for (const r of requests) assert.equal(r.cache, r.url.includes("?v=") ? "force-cache" : "reload");
});
test("an HTML response for a critical script rejects the update", async () => {
  await assert.rejects(worker({ bad: "/app.js" }).dispatch("install"), /Incomplete app/);
});
test("the worker ignores API, audio, external pages and unknown navigations", async () => {
  const { dispatch, requests, writes } = worker();
  for (const path of ["api/me", "track.mp3", "other/?x=1", "https://elsewhere.invalid/"]) assert.equal(await dispatch("fetch", path, "navigate"), undefined);
  assert.equal(requests.length, 0);
  await dispatch("fetch", "parents/?x=1", "navigate");
  assert.deepEqual(writes, [scope + "parents/"]);
});
test("unavailable storage still permits online reading", async () => {
  const { dispatch } = worker({ denied: true });
  assert.equal((await dispatch("fetch", "app.js")).status, 200);
  assert.equal((await dispatch("fetch", "", "navigate")).status, 200);
});
