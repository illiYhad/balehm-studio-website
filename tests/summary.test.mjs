import test from "node:test";
import assert from "node:assert/strict";
import { computeSummary, lineItems, amtText, vatIsActive, bangkokYmd } from "../lib/summary.ts";
import { ITEMS, quoteTotal, VAT, WITHHOLDING, VAT_REGISTERED, AD_MANAGEMENT_ID } from "../lib/content.ts";

const A = (min, max = min, plus = false) => ({ min, max, plus });
const base = { once: A(0), month: A(0), hasAdMgmt: false, payer: "company", vatRegistered: "yes", vatRate: VAT.rate, vatActive: true, whRate: WITHHOLDING.rate, whThreshold: WITHHOLDING.threshold };

test("default is not VAT-registered (K-BTS-REF.3b: was unknown), so no VAT and no withholding appear", () => {
  assert.equal(VAT_REGISTERED, "no");
  for (const reg of ["unknown", "no"]) {
    const r = computeSummary({ ...base, vatRegistered: reg, once: A(29000) });
    assert.equal(r.once.vat, null);
    assert.equal(r.once.total, null);
    assert.equal(r.once.net, null);
    assert.deepEqual(r.once.withholding, { kind: "none" });
  }
});

test("registered company: before VAT + VAT - withholding", () => {
  const r = computeSummary({ ...base, once: A(29000) }).once;
  assert.equal(r.vat.min, 2030);
  assert.equal(r.total.min, 31030);
  assert.equal(r.withholding.amt.min, 870);
  assert.equal(r.net.min, 30160);
});

test("satang are rounded at the satang", () => {
  const r = computeSummary({ ...base, once: A(11250) }).once; // 7% = 787.5 · 3% = 337.5
  assert.equal(r.vat.min, 787.5);
  assert.equal(r.withholding.amt.min, 337.5);
  assert.equal(r.net.min, 11250 + 787.5 - 337.5);
  const odd = computeSummary({ ...base, once: A(10001) }).once; // 700.07 · 300.03
  assert.equal(odd.vat.min, 700.07);
  assert.equal(odd.withholding.amt.min, 300.03);
  assert.equal(Math.round(odd.net.min * 100), 1000100 + 70007 - 30003);
});

test("individual payer: no withholding", () => {
  const r = computeSummary({ ...base, payer: "person", once: A(29000) }).once;
  assert.deepEqual(r.withholding, { kind: "none" });
  assert.equal(r.net.min, 31030);
});

test("under 1,000 baht per payment: no withholding", () => {
  const r = computeSummary({ ...base, once: A(999) }).once;
  assert.equal(r.withholding.amt.min, 0);
  assert.equal(computeSummary({ ...base, once: A(1000) }).once.withholding.amt.min, 30);
});

test("price ranges keep both ends and the plus sign", () => {
  const r = computeSummary({ ...base, once: A(180000, 350000, false), month: A(45000, 94000) });
  assert.equal(r.once.base.min, 180000);
  assert.equal(r.once.vat.max, 24500);
  assert.equal(r.once.net.max, 350000 + 24500 - 10500);
  assert.equal(amtText(A(45000, 45000, true)), "45,000+");
  assert.equal(amtText(A(180000, 350000)), "180,000–350,000");
});

test("monthly and once-only payments are separate lines", () => {
  const r = computeSummary({ ...base, once: A(55250), month: A(25000, 75000) });
  assert.equal(r.once.base.min, 55250);
  assert.equal(r.month.base.max, 75000);
  assert.equal(r.month.withholding.amt.max, 2250);
});

test("ad management in the monthly payment: withholding is left to the accountant", () => {
  const r = computeSummary({ ...base, hasAdMgmt: true, once: A(29000), month: A(25000) });
  assert.deepEqual(r.month.withholding, { kind: "confirm" });
  assert.equal(r.month.net, null);
  assert.equal(r.once.withholding.kind, "calc");
});

test("VAT stops after its end date", () => {
  assert.equal(vatIsActive("2027-09-30", VAT.validUntil), true);
  assert.equal(vatIsActive("2027-10-01", VAT.validUntil), false);
  const r = computeSummary({ ...base, vatActive: false, once: A(29000) });
  assert.equal(r.once.vat, null);
  assert.equal(r.vatExpired, true);
});

test("line items match quoteTotal for seats, split items and POC credit", () => {
  for (const ids of [["3"], ["1a", "3", "5d"], ["6c"], ["2b", "5b"], ["4c", "5c"]]) {
    for (const seats of [1, 3, 12]) {
      const t = quoteTotal(ids, seats);
      const lines = lineItems(ITEMS, ids, t.seats);
      const sum = (k, f) => lines.filter((l) => l.kind === k).reduce((a, l) => a + l[f], 0);
      assert.equal(sum("once", "min") - t.credit, t.once.min, `${ids} ${seats} once min`);
      assert.equal(sum("once", "max") - t.credit, t.once.max, `${ids} ${seats} once max`);
      assert.equal(sum("month", "min"), t.month.min);
      assert.equal(sum("month", "max"), t.month.max);
    }
  }
  assert.equal(AD_MANAGEMENT_ID, "4b");
});

test("issue date is Bangkok time", () => {
  assert.equal(bangkokYmd(new Date("2026-12-24T18:30:00Z")), "2026-12-25");
});

test("default page text has no 7% and billing details never go into the URL", async () => {
  const { readFileSync } = await import("node:fs");
  const { th } = await import("../lib/i18n/th.ts");
  const { en } = await import("../lib/i18n/en.ts");
  assert.ok(!/7\s*%|7 เปอร์เซ็นต์/.test(JSON.stringify([th.summary, en.summary])), "rate must come from VAT.rate only");
  assert.equal(th.summary.notOfficial, "ไม่ใช่ใบเสนอราคาทางการ");
  for (const d of [th, en]) assert.equal(d.summary.notes.length, 2);
  const calc = readFileSync(new URL("../components/QuoteCalculator.tsx", import.meta.url), "utf8");
  assert.match(calc, /href=\{localePath\(lang, "\/summary"\)\}/);
  assert.ok(!/summary[^\n]*\?/.test(calc.match(/href=\{localePath\(lang, "\/summary"\)\}/)[0]));
  const view = readFileSync(new URL("../components/SummaryView.tsx", import.meta.url), "utf8").replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "");
  assert.ok(!/\bfetch\s*\(|sendBeacon|XMLHttpRequest|localStorage|useSearchParams|router\.(push|replace)/.test(view));
});

test("default (not registered) totals use labels without VAT or withholding, TH + EN", async () => {
  const { readFileSync } = await import("node:fs");
  const { th } = await import("../lib/i18n/th.ts");
  const { en } = await import("../lib/i18n/en.ts");
  assert.notEqual(VAT_REGISTERED, "yes");
  assert.deepEqual([th.summary.totalOnce, th.summary.totalMonth], ["รวมจ่ายครั้งเดียว", "รวมจ่ายรายเดือน"]);
  assert.deepEqual([en.summary.totalOnce, en.summary.totalMonth], ["One-time total", "Monthly total"]);
  for (const l of [th.summary.totalOnce, th.summary.totalMonth, en.summary.totalOnce, en.summary.totalMonth]) assert.ok(!/VAT|หัก ณ|withhold/i.test(l));
  const src = readFileSync(new URL("../components/SummaryView.tsx", import.meta.url), "utf8");
  assert.match(src, /VAT_REGISTERED === "yes" \? s\.beforeVat : kind === "once" \? s\.totalOnce : s\.totalMonth/);
  for (const reg of ["unknown", "no"]) {
    const r = computeSummary({ ...base, vatRegistered: reg, once: A(29000) });
    assert.equal(r.once.withholding.kind, "none");
  }
});
