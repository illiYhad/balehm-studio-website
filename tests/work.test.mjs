import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { hasText, localImage, matchesQuery, safeHttps, visibleFields, workDetails } from "../lib/work.ts";
import { SAMPLE_WORK } from "../lib/work-sample.ts";
import { NO_LINK_STATUS, PORTFOLIO, WORK_DETAILS } from "../lib/content.ts";
import { th } from "../lib/i18n/th.ts";
import { en } from "../lib/i18n/en.ts";

const L = (t, e = t) => ({ th: t, en: e });

test("real WORK_DETAILS is empty: no detail pages, cards link as before", () => {
  assert.deepEqual(WORK_DETAILS, {});
  assert.deepEqual(workDetails(WORK_DETAILS, null), {});
  assert.equal(PORTFOLIO.length, 6);
  assert.deepEqual(PORTFOLIO.map((w) => w.slug), ["aiko", "pattaya", "praksa", "boonsai", "luminary", "zodiac"]);
});

test("sample only exists when passed in (dev); every sample text starts with the example prefix", () => {
  assert.deepEqual(Object.keys(workDetails({}, SAMPLE_WORK)), ["sample"]);
  const texts = [SAMPLE_WORK.problem, SAMPLE_WORK.note, ...SAMPLE_WORK.did, ...SAMPLE_WORK.result];
  for (const x of texts) {
    assert.match(x.th, /^ตัวอย่าง:/);
    assert.match(x.en, /^Example:/);
  }
  assert.equal(SAMPLE_WORK.name.th, "ผลงานตัวอย่าง");
});

test("empty fields are not shown", () => {
  assert.deepEqual(visibleFields({ slug: "x" }), []);
  assert.deepEqual(visibleFields({ slug: "x", problem: L(" "), did: [L("")], result: [], gallery: [], link: "", codeUrl: "", note: L("") }), []);
  assert.deepEqual(visibleFields({ slug: "x", problem: L("a"), result: [L("r")] }), ["problem", "result"]);
  assert.deepEqual(visibleFields({ slug: "x", link: "https://a.example", codeUrl: "https://b.example" }), ["link", "code"]);
  assert.deepEqual(visibleFields(SAMPLE_WORK), ["problem", "did", "result", "gallery", "link", "code", "note"]);
});

test("a real entry with no visible field is dropped; slug must equal its key", () => {
  assert.deepEqual(workDetails({ a: { slug: "a" } }, null), {});
  assert.deepEqual(Object.keys(workDetails({ a: { slug: "b", problem: L("x") } }, null)), []);
  assert.deepEqual(Object.keys(workDetails({ a: { slug: "a", problem: L("x") } }, null)), ["a"]);
});

test("links must be https, images local", () => {
  assert.equal(safeHttps("https://x.example/a"), true);
  for (const bad of ["http://x", "javascript:alert(1)", "", undefined, "https://a b"]) assert.equal(safeHttps(bad), false);
  assert.equal(localImage("/pf/a.jpg"), true);
  for (const bad of ["//evil.example/a.jpg", "https://x/a.jpg", "../a.jpg", "/a/../b", "", undefined]) assert.equal(localImage(bad), false);
  assert.equal(hasText(L("a")), true);
  assert.equal(hasText(L(" ", "")), false);
});

test("search matches name or description, ignores case, empty matches all", () => {
  assert.equal(matchesQuery("", "A", "B"), true);
  assert.equal(matchesQuery("  boon", "Boonsai Apartment", "x"), true);
  assert.equal(matchesQuery("เว็บที่พัก", "บุญใส", "เว็บที่พัก · ห้องว่าง"), true);
  assert.equal(matchesQuery("zzz", "Boonsai", "x"), false);
});

test("status labels exist for all 6 statuses in TH and EN; closed/internal never link out", () => {
  for (const s of ["live", "demo", "prototype", "closed", "internal", "legacy"]) {
    assert.ok(th.work.status[s] && en.work.status[s], s);
  }
  assert.deepEqual(NO_LINK_STATUS, ["closed", "internal"]);
  assert.deepEqual(Object.keys(th.work.detail).sort(), Object.keys(en.work.detail).sort());
  assert.ok(th.work.want && en.work.want && th.work.prefill && en.work.prefill);
});

test("sample is loaded only through a development-only dynamic import; sitemap uses real details only", () => {
  const page = readFileSync(new URL("../app/[lang]/work/[slug]/page.tsx", import.meta.url), "utf8");
  assert.match(page, /process\.env\.NODE_ENV === "development" \? \(await import\("@\/lib\/work-sample"\)\)/);
  assert.ok(!/^import .*work-sample/m.test(page));
  assert.match(page, /export const dynamicParams = false/);
  const sm = readFileSync(new URL("../app/sitemap.ts", import.meta.url), "utf8");
  assert.match(sm, /workDetails\(WORK_DETAILS, null\)/);
  assert.ok(!/work-sample|SAMPLE/.test(sm));
});

const built = existsSync(new URL("../.next/BUILD_ID", import.meta.url));
test("production build has no sample page, no sample text and no sample in the sitemap", { skip: !built && "no build output" }, () => {
  const root = new URL("../.next/", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");
  const walk = (d) => readdirSync(d).flatMap((n) => { const p = join(d, n); return statSync(p).isDirectory() ? walk(p) : [p]; });
  for (const dir of ["server", "static"]) {
    for (const f of walk(join(root, dir))) {
      if (!/\.(html|js|rsc|json|txt|xml|body)$/.test(f) && !/sitemap/.test(f)) continue;
      const s = readFileSync(f, "utf8");
      assert.ok(!s.includes("ผลงานตัวอย่าง") && !s.includes("Sample work"), f);
      assert.ok(!/\/work\/sample/.test(s), f);
    }
  }
  for (const f of ["th/work/sample.html", "en/work/sample.html"]) assert.equal(existsSync(join(root, "server/app", f)), false, f);
});

test("work text needs BOTH languages (K-BTS-SEO.1-S1): one language hides the field in both", () => {
  const th1 = { th: "ไทยอย่างเดียว", en: "" };
  const en1 = { th: "", en: "English only" };
  const blank = { th: " ", en: "\t" };
  const both = { th: "ครบ", en: "Complete" };
  assert.equal(hasText(th1), false);
  assert.equal(hasText(en1), false);
  assert.equal(hasText(blank), false);
  assert.equal(hasText(both), true);
  assert.deepEqual(visibleFields({ slug: "x", problem: th1, note: en1 }), []);
  assert.deepEqual(visibleFields({ slug: "x", did: [th1, en1], result: [blank] }), []);
  assert.deepEqual(visibleFields({ slug: "x", did: [th1, both] }), ["did"]);
  assert.deepEqual(visibleFields({ slug: "x", problem: both }), ["problem"]);
});

test("a work whose every field has one language only gets no detail page", () => {
  const onlyTh = { slug: "a", problem: { th: "ก", en: "" }, did: [{ th: "ข", en: "" }], result: [{ th: "ค", en: "" }], note: { th: "ง", en: "" } };
  const onlyEn = { slug: "b", problem: { th: "", en: "a" }, did: [{ th: "", en: "b" }] };
  assert.deepEqual(workDetails({ a: onlyTh, b: onlyEn }, null), {});
  const mixed = { slug: "c", problem: { th: "ก", en: "" }, result: [{ th: "ผล", en: "Result" }] };
  assert.deepEqual(Object.keys(workDetails({ c: mixed }, null)), ["c"]);
  assert.deepEqual(visibleFields(mixed), ["result"]);
});
