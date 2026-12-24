// K-BTS-FORM.1 · run: node --test tests/form1.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import { ITEMS, MAX_SEATS, normalizeSeats, priceText } from "../lib/content.ts";
import { isRequestId, postInquiry, requestIdFrom } from "../lib/webhook.ts";

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");

// ---- ราคา: เครื่องหมาย + ----
test("priceText keeps + on a range and on a single value", () => {
  assert.equal(priceText({ min: 80250, max: 130250, plus: true }), "80,250–130,250+");
  assert.equal(priceText({ min: 45000, plus: true }), "45,000+");
  assert.equal(priceText({ min: 45000, max: 45000, plus: true }), "45,000+");
  assert.equal(priceText({ min: 180000, max: 350000 }), "180,000–350,000");
  assert.equal(priceText({ min: 29000 }), "29,000");
});

test("every single package price still reads the way it did", () => {
  const old = (p) => (p.max && p.max !== p.min ? `${p.min.toLocaleString("en-US")}–${p.max.toLocaleString("en-US")}` : `${p.min.toLocaleString("en-US")}${p.plus ? "+" : ""}`);
  for (const i of ITEMS) {
    // ราคาเดี่ยวที่ไม่มีทั้งช่วงและ plus พร้อมกัน ต้องเหมือนสูตรเดิมทุกตัว
    if (!(i.max && i.max !== i.min && i.plus)) assert.equal(priceText(i), old(i), i.id);
  }
});

test("summary page text and the calculator show the same total", async () => {
  const { amtText } = await import("../lib/summary.ts");
  const a = { min: 80250, max: 130250, plus: true };
  assert.equal(amtText(a), priceText(a));
  assert.equal(amtText({ min: 45000, max: 45000, plus: true }), priceText({ min: 45000, max: 45000, plus: true }));
});

// ---- จำนวนที่นั่ง ----
test("normalizeSeats on leaving the field", () => {
  const cases = [["", 1], ["0", 1], ["-3", 1], ["abc", 1], ["1.9", 1], ["2.9", 2], ["101", 100], ["100", 100], ["7", 7], [0, 1], [250, MAX_SEATS]];
  for (const [raw, want] of cases) assert.equal(normalizeSeats(raw), want, String(raw));
});

test("the seats field keeps its own text while typing and normalises on blur", () => {
  const src = read("components/QuoteCalculator.tsx");
  assert.match(src, /value=\{seatsText\}/);
  assert.match(src, /onBlur=\{\(\) => \{\s*const n = normalizeSeats\(seatsText\)/);
  assert.match(src, /setSeats\(Number\(e\.target\.value\)\)/);
});

// ---- รหัสคำขอ ----
test("request id format check", () => {
  const ok = "123e4567-e89b-42d3-a456-426614174000";
  assert.equal(isRequestId(ok), true);
  assert.equal(requestIdFrom(ok.toUpperCase()), ok);
  for (const bad of ["", "abc", "123e4567e89b42d3a456426614174000", `${ok}x`, null, 5]) assert.equal(requestIdFrom(bad), null);
});

test("both forms send request_id, and the quote form links the privacy policy under the button", () => {
  assert.match(read("components/InquiryForm.tsx"), /name="request_id" value=\{requestId\}/);
  assert.match(read("components/CallbackForm.tsx"), /name="request_id" value=\{requestId\}/);
  const f = read("components/InquiryForm.tsx");
  assert.ok(f.indexOf("</button>") < f.indexOf('localePath(lang, "/privacy")'));
  assert.doesNotMatch(f, /name="consent"/); // ไม่เพิ่มช่องติ๊ก
});

test("unsure message exists in both languages and in both forms", () => {
  const th = read("lib/i18n/th.ts");
  const en = read("lib/i18n/en.ts");
  assert.equal(th.split("ยังไม่แน่ใจว่าข้อมูลถึงทีมแล้วหรือยัง ทักไลน์หาเราได้เลย").length - 1, 2);
  assert.equal(en.split("We are not sure your message reached us. Please message us on LINE.").length - 1, 2);
});

// ---- เซิร์ฟเวอร์จำลอง: สคริปต์เก่า / สคริปต์ใหม่ / ช้า / พัง ----
const gs = read("integrations/apps-script/inquiry-webhook.gs");

/** รันสคริปต์ .gs จริงใน vm กับชีตจำลองที่เก็บแถวไว้ · header = จำนวนคอลัมน์ที่ชีตมี */
function scriptHost() {
  const rows = [];
  let mails = 0;
  const sheet = {
    getLastRow: () => rows.length + 1,
    getMaxRows: () => 10000,
    getLastColumn: () => 14,
    insertRowAfter() {},
    appendRow() {},
    getRange: (r, c, n = 1, w = 1) => ({
      setNumberFormat() { return this; },
      setValues(v) { rows.push(v[0]); return this; },
      getValues: () => rows.slice(r - 2, r - 2 + n).map((row) => row.slice(c - 1, c - 1 + w)),
    }),
  };
  const ctx = vm.createContext({
    PropertiesService: { getScriptProperties: () => ({ getProperty: () => "s" }) },
    LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
    SpreadsheetApp: { getActiveSpreadsheet: () => ({ getSheetByName: () => sheet }), flush() {} },
    MailApp: { sendEmail: () => { mails++; } },
    Session: { getEffectiveUser: () => ({ getEmail: () => "owner" }) },
    ContentService: { MimeType: { JSON: "json" }, createTextOutput: (t) => ({ setMimeType: () => t }) },
    console,
  });
  vm.runInContext(gs, ctx);
  return { rows, mails: () => mails, doPost: (body) => JSON.parse(ctx.doPost({ postData: { contents: JSON.stringify({ secret: "s", ...body }) } })) };
}

const RID = "123e4567-e89b-42d3-a456-426614174000";
const RID2 = "223e4567-e89b-42d3-a456-426614174000";

test("new script: same request_id twice = one row and one email, both answers ok", () => {
  const h = scriptHost();
  const a = h.doPost({ name: "n", contact: "0800000000", request_id: RID });
  const b = h.doPost({ name: "n", contact: "0800000000", request_id: RID });
  assert.equal(a.ok, true);
  assert.equal(b.ok, true);
  assert.equal(h.rows.length, 1);
  assert.equal(h.mails(), 1);
  assert.equal(h.rows[0][13], RID);
});

test("new script: a different id, no id, or a malformed id are all written normally", () => {
  const h = scriptHost();
  h.doPost({ name: "a", contact: "0800000000", request_id: RID });
  h.doPost({ name: "b", contact: "0800000000", request_id: RID2 });
  h.doPost({ name: "c", contact: "0800000000" });
  h.doPost({ name: "c", contact: "0800000000" });
  h.doPost({ name: "d", contact: "0800000000", request_id: "not-an-id" });
  h.doPost({ name: "d", contact: "0800000000", request_id: "not-an-id" });
  assert.equal(h.rows.length, 6);
  assert.equal(h.rows[2][13], "");
});

/** เว็บเซิร์ฟเวอร์จำลองที่เรียกสคริปต์จริง (ใหม่) หรือจำลองสคริปต์เก่า (เขียนทุกครั้ง ไม่สนใจ request_id) */
function startServer(handler) {
  return new Promise((resolve) => {
    const s = createServer((req, res) => {
      let body = "";
      req.on("data", (c) => (body += c));
      req.on("end", () => handler(JSON.parse(body || "{}"), res));
    });
    s.listen(0, "127.0.0.1", () => resolve({ url: `http://127.0.0.1:${s.address().port}/exec`, close: () => s.close() }));
  });
}
const json = (res, obj, code = 200) => {
  res.writeHead(code, { "Content-Type": "application/json" });
  res.end(JSON.stringify(obj));
};

test("web payload with request_id works against the OLD script (extra key ignored, row written)", async () => {
  const written = [];
  const srv = await startServer((b, res) => (written.push(b), json(res, { ok: true })));
  try {
    const r = await postInquiry(srv.url, { secret: "s", name: "n", contact: "0800000000", request_id: RID });
    assert.equal(r, "ok");
    assert.equal(written.length, 1);
    // สคริปต์เก่าไม่กันซ้ำ: ยืนยันว่าต้องอัปเดตสคริปต์ (ตามที่เขียนใน README)
    await postInquiry(srv.url, { secret: "s", name: "n", contact: "0800000000", request_id: RID });
    assert.equal(written.length, 2);
  } finally {
    srv.close();
  }
});

test("web double-press against the NEW script: two sends with one id make one row", async () => {
  const h = scriptHost();
  const srv = await startServer((b, res) => json(res, h.doPost(b)));
  try {
    assert.equal(await postInquiry(srv.url, { secret: "s", name: "n", contact: "0800000000", request_id: RID }), "ok");
    assert.equal(await postInquiry(srv.url, { secret: "s", name: "n", contact: "0800000000", request_id: RID }), "ok");
    assert.equal(h.rows.length, 1);
    assert.equal(h.mails(), 1);
  } finally {
    srv.close();
  }
});

test("timeout = unsure (not fail); clear errors = fail", async () => {
  const slow = await startServer(() => {});
  try {
    assert.equal(await postInquiry(slow.url, { a: 1 }, 150), "unsure");
  } finally {
    slow.close();
  }
  const cases = [
    [(b, res) => json(res, { ok: false, error: "busy" }), "json ok:false"],
    [(b, res) => json(res, { ok: true }, 500), "http 500"],
    [(b, res) => (res.writeHead(200, { "Content-Type": "text/html" }), res.end("<html>error</html>")), "html page"],
    [(b, res) => (res.writeHead(200, { "Content-Type": "application/json" }), res.end("{oops")), "broken json"],
  ];
  for (const [fn, name] of cases) {
    const srv = await startServer(fn);
    try {
      assert.equal(await postInquiry(srv.url, { a: 1 }), "fail", name);
    } finally {
      srv.close();
    }
  }
  assert.equal(await postInquiry("http://127.0.0.1:9/none", { a: 1 }, 2000), "fail"); // ต่อไม่ติด
});

// ---- K-BTS-FORM.1b: ส่งไม่สำเร็จแล้วค่าที่กรอกต้องไม่หาย ----
test("quote form is not driven by form action (React would clear every field after a failed send)", () => {
  const src = read("components/InquiryForm.tsx");
  assert.doesNotMatch(src, /<form[^>]*\baction=\{/);
  assert.match(src, /onSubmit=\{\(e\) => \{\s*e\.preventDefault\(\);/);
  assert.match(src, /startTransition\(\(\) => action\(fd\)\)/);
  // ล้างเฉพาะเมื่อส่งสำเร็จ
  assert.match(src, /if \(state\?\.ok\) \{\s*formRef\.current\?\.reset\(\);/);
  // ช่องยังเป็นแบบไม่คุมค่า (ค่าที่เบราว์เซอร์เติมให้ก่อนเว็บพร้อมไม่ถูกล้าง)
  assert.doesNotMatch(src, /<input[^>]*name="(name|contact|business)"[^>]*\bvalue=/);
});
