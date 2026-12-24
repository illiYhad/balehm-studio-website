// K-BTS-PRIVACY.1 · หน้า /privacy ต้องตรงกับฉบับที่เจ้าของเว็บอนุมัติ (tests/fixtures/privacy_th.md) ทุกบรรทัด ยกเว้นวันที่
// เทสหน้าเว็บอ่านไฟล์ที่ build แล้ว: รัน npm run build ก่อน node --test
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { PRIVACY_TH, PRIVACY_EN, UPDATED, policyLines } from "../lib/privacy-policy.ts";

const DATE_LINE = /^ปรับปรุงล่าสุด:/;
const clean = (s) => s.replace(/\s+/g, " ").trim();

/** บรรทัดในฉบับอนุมัติ: ตัดเครื่องหมาย markdown (#, ##, -) และบรรทัดว่าง */
function approvedLines() {
  return readFileSync(new URL("./fixtures/privacy_th.md", import.meta.url), "utf8")
    .split(/\r?\n/)
    .map((l) => clean(l.replace(/^#{1,2}\s+/, "").replace(/^-\s+/, "")))
    .filter(Boolean);
}

function decode(s) {
  return s
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&");
}

/** ข้อความในเนื้อหน้า (ใน <main>) แยกตามบล็อก h1/h2/p/li */
function pageBlocks(file) {
  assert.ok(existsSync(file), `${file} not found: run npm run build first`);
  const html = readFileSync(file, "utf8");
  const main = html.slice(html.indexOf("<main"), html.indexOf("</main>"));
  const blocks = [...main.matchAll(/<(h1|h2|p|li)\b[^>]*>([\s\S]*?)<\/\1>/g)].map((m) => ({
    tag: m[1],
    text: clean(decode(m[2].replace(/<!-- -->/g, "").replace(/<[^>]+>/g, ""))),
  }));
  return { html: main, blocks };
}

const TH_FILE = ".next/server/app/th/privacy.html";
const EN_FILE = ".next/server/app/en/privacy.html";

test("policy text file matches the approved Thai text line by line (date excluded)", () => {
  const want = approvedLines().filter((l) => !DATE_LINE.test(l));
  const got = policyLines(PRIVACY_TH, UPDATED.th).filter((l) => !DATE_LINE.test(l));
  assert.deepEqual(got, want);
});

test("Thai page shows every approved line in order (date excluded)", () => {
  const want = approvedLines().filter((l) => !DATE_LINE.test(l));
  const got = pageBlocks(TH_FILE).blocks.map((b) => b.text);
  let i = 0;
  for (const line of got) if (i < want.length && line === want[i]) i++;
  assert.equal(i, want.length, `missing or out of order from: ${want[i]}`);
});

test("Thai page shows the last-updated date from the text file", () => {
  const { blocks } = pageBlocks(TH_FILE);
  assert.ok(blocks.some((b) => b.text === `ปรับปรุงล่าสุด: ${UPDATED.th}`));
});

test("headings are one h1 then h2 for sections 1 to 8, in both languages", () => {
  for (const [file, p] of [
    [TH_FILE, PRIVACY_TH],
    [EN_FILE, PRIVACY_EN],
  ]) {
    const heads = pageBlocks(file).blocks.filter((b) => b.tag === "h1" || b.tag === "h2");
    assert.equal(heads[0].tag, "h1", file);
    assert.equal(heads[0].text, p.title, file);
    const h2 = heads.slice(1).map((h) => h.text);
    assert.equal(h2.length, 8, file);
    h2.forEach((t, n) => assert.ok(t.startsWith(`${n + 1}. `), `${file}: ${t}`));
    assert.deepEqual(h2, p.sections.map((s) => s.heading), file);
  }
});

test("English has the same 8 sections and the same number of lines as Thai", () => {
  assert.equal(PRIVACY_EN.sections.length, 8);
  assert.equal(policyLines(PRIVACY_EN, UPDATED.en).length, policyLines(PRIVACY_TH, UPDATED.th).length);
  PRIVACY_TH.sections.forEach((s, i) => {
    const e = PRIVACY_EN.sections[i];
    assert.equal(e.blocks.length, s.blocks.length, s.heading);
    s.blocks.forEach((b, j) => assert.equal("p" in e.blocks[j], "p" in b, `${s.heading} block ${j}`));
  });
});

test("English page has the notice that the Thai version prevails, and the EN date", () => {
  const { blocks } = pageBlocks(EN_FILE);
  assert.ok(blocks.some((b) => b.text === "This translation is for convenience. The Thai version prevails."));
  assert.ok(blocks.some((b) => b.text === `Last updated: ${UPDATED.en}`));
});

test("email and phone are clickable on both pages", () => {
  for (const file of [TH_FILE, EN_FILE]) {
    const { html } = pageBlocks(file);
    assert.ok(html.includes('href="mailto:suriyabalem@gmail.com"'), file);
    assert.ok(html.includes('href="tel:+66838818839"'), file);
  }
});

test("no pending placeholder text on the privacy pages", () => {
  for (const file of [TH_FILE, EN_FILE]) {
    const { html } = pageBlocks(file);
    assert.ok(!html.includes("รอข้อความ"), file);
    assert.ok(!html.includes("Content coming soon"), file);
  }
});
