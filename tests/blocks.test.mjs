import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { bangkokToday, hasArea, hasPayment, openRounds, parseSavedSelection, safeMapUrl } from "../lib/blocks.ts";
import { PACKAGE_AREA, PAYMENT_INFO, SEMINAR_ROUNDS } from "../lib/content.ts";
import { th } from "../lib/i18n/th.ts";
import { en } from "../lib/i18n/en.ts";

// ข้อมูลทดสอบอยู่ในไฟล์เทสเท่านั้น (ห้ามหลุดเข้า build จริง)
const R = (id, date, closeDate, extra = {}) => ({ id, date, time: "09:00-16:00", place: { th: "ห้องทดสอบ", en: "Test room" }, mapUrl: "", seats: 20, closeDate, ...extra });

test("real data in content.ts is empty = nothing shown (state 1: empty)", () => {
  assert.deepEqual(SEMINAR_ROUNDS, []);
  assert.deepEqual(PACKAGE_AREA, {});
  assert.deepEqual(PAYMENT_INFO, { methods: [], invoice: [] });
  assert.deepEqual(openRounds(SEMINAR_ROUNDS, "2026-12-24"), []);
  assert.equal(hasPayment(PAYMENT_INFO), false);
  assert.equal(hasArea(undefined), false);
  assert.equal(hasArea({ areas: [], travel: [] }), false);
});

test("rounds with data (state 2): open ones shown, closed ones hidden, close day inclusive, sorted by date", () => {
  const rounds = [R("late", "2027-02-10", "2027-02-05"), R("past", "2026-12-20", "2026-12-18"), R("today", "2027-01-05", "2026-12-24"), R("soon", "2027-01-10", "2027-01-02")];
  assert.deepEqual(openRounds(rounds, "2026-12-24").map((r) => r.id), ["today", "soon", "late"]);
  assert.deepEqual(openRounds(rounds, "2026-12-25").map((r) => r.id), ["soon", "late"]);
  assert.deepEqual(openRounds(rounds, "2027-02-06"), []);
});

test("malformed dates are never shown", () => {
  assert.deepEqual(openRounds([R("a", "soon", "2030-01-01"), R("b", "2030-01-01", "tomorrow"), R("c", "2030-01-01", "")], "2026-12-24"), []);
});

test("Bangkok day rolls over at 17:00 UTC", () => {
  assert.equal(bangkokToday(new Date("2026-12-24T16:59:59Z")), "2026-12-24");
  assert.equal(bangkokToday(new Date("2026-12-24T17:00:00Z")), "2026-12-25");
});

test("area/payment present only when there is content; map link must be https", () => {
  const L = { th: "ก", en: "a" };
  assert.equal(hasArea({ areas: [L], travel: [] }), true);
  assert.equal(hasArea({ areas: [], travel: [L] }), true);
  assert.equal(hasPayment({ methods: [], invoice: [L] }), true);
  assert.equal(safeMapUrl("https://maps.example/x"), true);
  assert.equal(safeMapUrl("javascript:alert(1)"), false);
  assert.equal(safeMapUrl("http://x"), false);
  assert.equal(safeMapUrl(""), false);
});

test("saved selection is validated before use (REF.5-S1)", () => {
  const valid = ["1", "2", "3"];
  assert.deepEqual(parseSavedSelection({ ids: ["1", "3"], seats: 4 }, valid, 10), { ids: ["1", "3"], seats: 4 });
  assert.deepEqual(parseSavedSelection({ ids: ["1", "zzz", "1", 7], seats: 99 }, valid, 10), { ids: ["1"], seats: 10 });
  assert.deepEqual(parseSavedSelection({ ids: ["2"], seats: -3 }, valid, 10), { ids: ["2"], seats: 1 });
  assert.deepEqual(parseSavedSelection({ ids: ["2"] }, valid, 10), { ids: ["2"], seats: 1 });
  for (const bad of [null, undefined, "x", 5, {}, { ids: "1" }, { ids: [] }, { ids: ["zzz"] }]) assert.equal(parseSavedSelection(bad, valid, 10), null);
});

test("TH and EN have the same block labels, no placeholder words", () => {
  assert.deepEqual(Object.keys(th.bundles.detail.blocks).sort(), Object.keys(en.bundles.detail.blocks).sort());
  assert.ok(!/TBD|เร็ว ๆ นี้|coming soon/i.test(JSON.stringify([th.bundles.detail.blocks, en.bundles.detail.blocks])));
});

test("components: calculator restores via the shared parser; named print page only for the summary", () => {
  const calc = readFileSync(new URL("../components/QuoteCalculator.tsx", import.meta.url), "utf8");
  assert.match(calc, /parseSavedSelection\(JSON\.parse\(sessionStorage\.getItem\(SUMMARY_STORAGE_KEY\)/);
  const css = readFileSync(new URL("../app/globals.css", import.meta.url), "utf8");
  assert.match(css, /@page summary \{[^}]*margin: 0/);
  assert.match(css, /\.summary-sheet \{ page: summary \}/);
  assert.ok(!/^@page \{/m.test(css), "no global @page rule");
  const page = readFileSync(new URL("../app/[lang]/packages/[slug]/page.tsx", import.meta.url), "utf8");
  assert.ok(!/test|fixture/i.test(page.match(/import[^\n]*\n/g).join("")));
});
