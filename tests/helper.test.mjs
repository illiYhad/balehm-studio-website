import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { BUNDLE_GROUPS, PACKAGE_CARE_DAYS, PACKAGE_PAGES, priceText } from "../lib/content.ts";
import { buildHelperEntries, findAnswer } from "../lib/helper.ts";
import { th } from "../lib/i18n/th.ts";
import { en } from "../lib/i18n/en.ts";

const entriesFor = (d) => {
  const t = d.bundles;
  return buildHelperEntries({
    slugs: PACKAGE_PAGES, groups: BUNDLE_GROUPS, priceText,
    unitText: (i) => t.unit[i.unit], itemName: (i) => t.items[i.id],
    pages: t.detail.pages, durations: t.compare.duration, careDays: PACKAGE_CARE_DAYS, careTemplate: t.compare.careDays,
    keywords: t.helper.keywords, hrefOf: (s) => `/packages/${s}`,
  });
};

for (const [name, d] of [["th", th], ["en", en]]) {
  const entries = entriesFor(d);
  const intents = d.bundles.helper.intents;

  test(`[${name}] prices in answers match content.ts for every item`, () => {
    assert.equal(entries.length, 6);
    for (const p of PACKAGE_PAGES) {
      const e = entries.find((x) => x.slug === p.slug);
      const g = BUNDLE_GROUPS.find((x) => x.group === p.group);
      assert.equal(e.prices.length, g.items.length);
      for (const i of g.items) assert.ok(e.prices.some((line) => line.includes(priceText(i))), `${p.slug} ${i.id}`);
    }
  });

  test(`[${name}] a price question finds the right package; unknown words do not guess`, () => {
    const q = name === "th" ? "ราคา Seminar" : "Seminar price";
    const r = findAnswer(q, entries, intents);
    assert.equal(r.kind, "answer");
    assert.equal(r.fact, "price");
    assert.deepEqual(r.entries.map((e) => e.slug), ["seminar"]);
    for (const bad of ["xyz เรื่องอะไรก็ไม่รู้", "weather tomorrow", "a", ""]) assert.equal(findAnswer(bad, entries, intents).kind, "none", bad);
  });

  test(`[${name}] a fact-only question answers for all packages; missing facts stay empty (shown as a dash)`, () => {
    const r = findAnswer(name === "th" ? "ดูแล" : "support", entries, intents);
    assert.equal(r.kind, "answer");
    assert.equal(r.entries.length, 6);
    assert.equal(entries.find((e) => e.slug === "agency").care, "");
    assert.ok(entries.find((e) => e.slug === "build-day").care.includes("30"));
  });
}

test("TH and EN helper/compare dictionaries have the same keys", () => {
  const keys = (o) => Object.keys(o).sort().join(",");
  assert.equal(keys(th.bundles.helper), keys(en.bundles.helper));
  assert.equal(keys(th.bundles.compare), keys(en.bundles.compare));
  assert.equal(keys(th.bundles.compare.duration), keys(en.bundles.compare.duration));
  for (const k of Object.keys(th.bundles.helper.keywords)) assert.ok(en.bundles.helper.keywords[k]);
});

test("helper code never touches the network and is not called AI/chatbot", () => {
  for (const f of ["../lib/helper.ts", "../components/AnswerHelper.tsx"]) {
    const src = readFileSync(new URL(f, import.meta.url), "utf8").replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "");
    assert.ok(!/\bfetch\s*\(|XMLHttpRequest|sendBeacon|WebSocket|EventSource|from "@\/app\/actions"|"use server"/.test(src), f);
  }
  for (const h of [th.bundles.helper, en.bundles.helper]) {
    const labels = [h.open, h.title, h.label, h.placeholder, h.submit, h.notFound, h.topics].join(" ");
    assert.ok(!/chatbot|แชทบอท|\bAI\b/i.test(labels), "label must not say AI/chatbot");
  }
});

test("compare table has a duration entry per slug and no placeholder words", () => {
  for (const p of PACKAGE_PAGES) assert.ok(p.slug in th.bundles.compare.duration && p.slug in en.bundles.compare.duration);
  assert.ok(!/TBD|เร็ว ๆ นี้|coming soon/i.test(JSON.stringify([th.bundles.compare, en.bundles.compare, th.bundles.helper, en.bundles.helper])));
});

test("every price line of a multi-price package in the compare table has an item name (TH + EN)", () => {
  const src = readFileSync(new URL("../components/CompareTable.tsx", import.meta.url), "utf8");
  assert.match(src, /all\.length > 1 && .*t\.items\[i\.id\]/);
  let multi = 0;
  for (const p of PACKAGE_PAGES) {
    const g = BUNDLE_GROUPS.find((x) => x.group === p.group);
    if (!g || g.items.length < 2) continue;
    multi++;
    for (const i of g.items) for (const d of [th, en]) assert.ok(d.bundles.items[i.id] && d.bundles.items[i.id].length > 1, `${p.slug}/${i.id}`);
  }
  assert.ok(multi >= 1);
});
