import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { ITEMS, priceText, quoteTotal } from "../lib/content.ts";

const price = (id) => priceText(ITEMS.find((i) => i.id === id));

test("ราคาตรงตาราง v3", () => {
  const want = {
    "1a": "29,000", "1b": "40,250", "2a": "39,000", "2b": "94,000", "3": "9,900", "4a": "19,000", "4b": "25,000", "4c": "44,000–94,000",
    "5a": "55,000", "5b": "180,000–350,000", "5c": "450,000–850,000", "5d": "25,000–75,000",
    "6a-starter": "11,250", "6a-business": "26,250", "6a-system": "45,000+", "6b": "40,250", "6c": "80,250–130,250", "6d": "100,000+",
  };
  assert.equal(ITEMS.length, Object.keys(want).length);
  for (const [id, text] of Object.entries(want)) assert.equal(price(id), text, id);
});

test("รวมยอด: แยกรายเดือน · ต่อหัว · ช่วงราคา · เริ่มต้น", () => {
  const t = quoteTotal(["1a", "3", "5d", "6a-system"], 3);
  assert.deepEqual(t.once, { min: 29000 + 29700 + 45000, max: 29000 + 29700 + 45000, plus: true });
  assert.deepEqual(t.month, { min: 25000, max: 75000, plus: false });
});

test("POC หักเข้า Tier ครั้งเดียว · ไม่มี Tier ไม่หัก", () => {
  assert.equal(quoteTotal(["5a", "5b"]).once.min, 180000);
  assert.equal(quoteTotal(["5a", "5b"]).once.max, 350000);
  assert.equal(quoteTotal(["5a", "2b", "5c"]).credit, 55000);
  assert.equal(quoteTotal(["5a"]).credit, 0);
});

test("6c แยกจ่ายครั้งเดียวกับรายเดือน · รวมเดือนแรกตรงตาราง", () => {
  const t = quoteTotal(["6c"]);
  assert.equal(t.once.min + t.month.min, 80250);
  assert.equal(t.once.max + t.month.max, 130250);
});

test("จำนวนที่นั่งผิดรูป = 1", () => {
  for (const bad of [0, -3, NaN]) assert.equal(quoteTotal(["3"], bad).once.min, 9900);
});

test("การ์ดเว็บ + AI ไม่โฆษณาฟีเจอร์ที่ยังส่งมอบไม่ได้ (Link Hub)", () => {
  for (const lang of ["th", "en"]) {
    assert.ok(!readFileSync(new URL(`../lib/i18n/${lang}.ts`, import.meta.url), "utf8").includes("Link Hub"), lang);
  }
});
