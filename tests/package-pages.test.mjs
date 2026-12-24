import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { BUNDLE_GROUPS, PACKAGE_PAGES, PACKAGE_EXTRA, EMPTY_EXTRA, visibleExtras, priceText } from "../lib/content.ts";
import { th } from "../lib/i18n/th.ts";
import { en } from "../lib/i18n/en.ts";

test("6 slugs map to existing price groups", () => {
  assert.equal(PACKAGE_PAGES.length, 6);
  for (const p of PACKAGE_PAGES) assert.ok(BUNDLE_GROUPS.some((g) => g.group === p.group), p.slug);
});

test("TH and EN have equal item counts for every page", () => {
  for (const p of PACKAGE_PAGES) {
    const a = th.bundles.detail.pages[p.slug], b = en.bundles.detail.pages[p.slug];
    for (const k of ["forWho", "included", "steps"]) assert.equal(a[k].length, b[k].length, `${p.slug}.${k}`);
    assert.ok(a.title && b.title && a.metaDescription && b.metaDescription && a.lead && b.lead);
  }
  assert.equal(th.bundles.detail.notIncludedList.length, en.bundles.detail.notIncludedList.length);
});

test("empty optional sections are hidden, filled ones are shown (test data only)", () => {
  for (const p of PACKAGE_PAGES) assert.deepEqual(visibleExtras(PACKAGE_EXTRA[p.slug]), []);
  const filled = { ...EMPTY_EXTRA, faq: [{ q: { th: "ก", en: "a" }, a: { th: "ข", en: "b" } }], schedule: [{ time: "09:00", text: { th: "ก", en: "a" } }] };
  assert.deepEqual(visibleExtras(filled), ["schedule", "faq"]);
});

test("no VAT wording and no placeholders in package text", () => {
  const all = JSON.stringify([th.bundles, en.bundles]);
  assert.ok(!/\bVAT\b/i.test(all));
  assert.ok(!/TBD|เร็ว ๆ นี้|coming soon/i.test(JSON.stringify([th.bundles.detail, en.bundles.detail])));
});

test("built pages show the same prices as content.ts (skipped when no build)", (t) => {
  const dir = ".next/server/app";
  if (!existsSync(`${dir}/en/packages/build-day.html`)) return t.skip("no build output");
  for (const p of PACKAGE_PAGES) {
    const g = BUNDLE_GROUPS.find((x) => x.group === p.group);
    for (const lang of ["th/", "en/"]) {
      const html = readFileSync(`${dir}/${lang}packages/${p.slug}.html`, "utf8");
      for (const i of g.items) assert.ok(html.includes(priceText(i)), `${lang}${p.slug} ${i.id} ${priceText(i)}`);
    }
  }
});

test("POC amount comes from POC_CREDIT, never typed into the dictionaries", async () => {
  const { POC_CREDIT, fillPoc } = await import("../lib/content.ts");
  const raw = JSON.stringify([th, en]);
  assert.ok(!raw.includes(POC_CREDIT.toLocaleString("en-US")), "literal amount found in i18n");
  assert.ok(raw.includes("{poc}"));
  assert.equal(fillPoc("({poc})"), `(${POC_CREDIT.toLocaleString("en-US")})`);
});
