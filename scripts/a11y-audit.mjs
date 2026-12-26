// K-BTS-A11Y.2 · ตรวจทุกหน้า × ไทย/อังกฤษ × 390/1440 ด้วยสคริปต์ (ไม่เพิ่มแพ็กเกจ)
// ใช้: node scripts/a11y-audit.mjs <baseUrl เช่น http://localhost:3440> <โฟลเดอร์ผล>
// เปิดเว็บที่ build แล้ว (next start) ก่อนรัน · Playwright หาจากเครื่อง (เหมือนสคริปต์ a11y_check ของทีม) หรือ `playwright` ใน node_modules ถ้ามี
// ตรวจ: (1) จุดกดสูง/กว้าง ≥ 44px (ลิงก์ในประโยคยกเว้นตาม WCAG 2.5.8) (2) Tab ครบทุกจุดและเห็นกรอบโฟกัส
// (3) รูปมี alt (รูปประดับ alt="" และไม่ใช่รูปที่มีข้อความสำคัญ) · alt ภาษาตรงหน้า (4) ความตัดกัน 4.5:1 / ตัวใหญ่ 3:1
// (5) ปุ่มลอย LINE/โทร ไม่ทับปุ่ม/ลิงก์/ข้อความตอนเลื่อนทั้งหน้า
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const [base, OUT] = process.argv.slice(2);
if (!base || !OUT) { console.error("ใช้: node scripts/a11y-audit.mjs <baseUrl> <โฟลเดอร์ผล>"); process.exit(2); }
mkdirSync(OUT, { recursive: true });

async function loadPw() {
  try { return createRequire(import.meta.url)("playwright"); } catch {}
  const { findPlaywright } = await import(pathToFileURL("D:\\Balehm_Studio\\02_Products\\Tools\\t75\\capture.mjs").href);
  const d = findPlaywright();
  return createRequire(join(d, "package.json"))(d);
}
const pw = await loadPw();
const xml = await (await fetch(`${base}/sitemap.xml`)).text();
const paths = new Set([...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname));
for (const extra of ["/privacy", "/terms", "/summary", "/en/privacy", "/en/terms", "/en/summary"]) paths.add(extra);

const audit = () => {
  const parse = (s) => { const m = s.match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(/[ ,\/]+/).filter(Boolean).map(Number); return { r: p[0], g: p[1], b: p[2], a: p[3] ?? 1 }; };
  const over = (f, b) => ({ r: f.r * f.a + b.r * (1 - f.a), g: f.g * f.a + b.g * (1 - f.a), b: f.b * f.a + b.b * (1 - f.a), a: 1 });
  const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const visible = (el) => { const cs = getComputedStyle(el); if (cs.visibility === "hidden" || cs.display === "none") return false; const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
  const sel = (el) => el.tagName.toLowerCase() + (typeof el.className === "string" && el.className.trim() ? "." + el.className.trim().split(/\s+/).join(".") : "");
  const out = { tap: [], contrast: [], alt: [] };
  // 1) จุดกด
  for (const el of document.querySelectorAll("a[href],button,input:not([type=hidden]),select,textarea,summary,[role=button]")) {
    if (!visible(el) || el.closest("[aria-hidden=true]")) continue;
    if (el.matches("input[type=checkbox],input[type=radio]") && el.closest("label")) continue; // ใช้ทั้ง label เป็นจุดกด
    const r = el.getBoundingClientRect();
    // ลิงก์ในประโยค (inline อยู่ในย่อหน้าที่มีข้อความอื่น) ยกเว้นตาม WCAG 2.5.8
    const inline = el.tagName === "A" && getComputedStyle(el).display === "inline" && el.parentElement && (el.parentElement.textContent || "").trim().length > (el.textContent || "").trim().length + 8;
    if (inline) continue;
    if (r.height < 43.5 || r.width < 43.5) out.tap.push({ sel: sel(el), par: sel(el.parentElement) + " < " + sel(el.parentElement.parentElement || el.parentElement), txt: (el.textContent || el.getAttribute("aria-label") || el.value || "").trim().slice(0, 30), w: Math.round(r.width), h: Math.round(r.height) });
  }
  // 3) รูป
  for (const img of document.images) {
    if (!img.hasAttribute("alt")) out.alt.push({ src: img.getAttribute("src")?.slice(0, 60), why: "ไม่มี alt" });
    else if (img.alt.trim() && /[ก-๙]/.test(img.alt) !== (document.documentElement.lang === "th") && /[ก-๙A-Za-z]/.test(img.alt)) {
      // alt ภาษาไม่ตรงหน้า: ข้ามถ้าเป็นชื่อแบรนด์/ชื่อลูกค้า (ตัวอักษรละตินล้วนในหน้าไทยอนุญาตเมื่อสั้น)
      if (!(document.documentElement.lang === "th" && !/[ก-๙]/.test(img.alt) && img.alt.length < 40)) out.alt.push({ src: img.getAttribute("src")?.slice(0, 60), alt: img.alt.slice(0, 50), why: "ภาษา alt ไม่ตรงหน้า" });
    }
  }
  // 4) ความตัดกัน
  const bgOf = (el) => {
    const chain = []; let stops = null;
    for (let e = el; e; e = e.parentElement) { const cs = getComputedStyle(e); const c = parse(cs.backgroundColor); if (!stops && cs.backgroundImage.includes("gradient")) stops = [...cs.backgroundImage.matchAll(/rgba?\([^)]+\)/g)].map((m) => parse(m[0])); if (c && c.a > 0) chain.push(c); if (c && c.a === 1) break; }
    let b = { r: 10, g: 11, b: 14, a: 1 }; for (let i = chain.length - 1; i >= 0; i--) b = over(chain[i], b);
    return stops && stops.length ? stops.map((s) => over(s, b)) : [b];
  };
  const seen = new Set(); const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (w.nextNode()) {
    const n = w.currentNode; if (!n.textContent.trim()) continue; const el = n.parentElement; if (!el || seen.has(el)) continue; seen.add(el);
    if (!visible(el) || el.closest("script,style,noscript,[aria-hidden='true']")) continue;
    const cs = getComputedStyle(el); let fg = parse(cs.color); if (!fg || fg.a === 0) continue;
    let op = 1; for (let e = el; e; e = e.parentElement) op *= +getComputedStyle(e).opacity; fg = { ...fg, a: fg.a * op };
    let worst = 99, f = fg; for (const c of bgOf(el)) { const ff = over(fg, c); const rr = ratio(ff, c); if (rr < worst) { worst = rr; f = ff; } }
    const size = parseFloat(cs.fontSize), weight = +cs.fontWeight, large = size >= 24 || (size >= 18.66 && weight >= 700);
    if (worst < (large ? 3 : 4.5)) out.contrast.push({ sel: sel(el), txt: n.textContent.trim().slice(0, 28), ratio: +worst.toFixed(2), need: large ? 3 : 4.5, size });
  }
  return out;
};

// 5) ปุ่มลอยทับ: ทุกลิงก์/ปุ่ม/ข้อความต้อง "เลื่อนให้พ้นปุ่มลอยได้" (เลื่อนให้ตัวนั้นอยู่ต้นจอ 25% แล้วดูว่ากรอบปุ่มลอยไม่ซ้อน)
// ปุ่มลอยทับของที่กำลังเลื่อนผ่านเป็นเรื่องปกติของปุ่มลอย · ที่ผิดคือของที่เลื่อนอย่างไรก็ถูกบัง (เช่นลิงก์ท้ายหน้า)
const floatOverlap = () => {
  const fl = document.querySelector(".float"); if (!fl || getComputedStyle(fl).display === "none") return [];
  const hits = []; const vh = innerHeight; const max = document.documentElement.scrollHeight - vh;
  const items = [];
  for (const el of document.querySelectorAll("a[href],button,input:not([type=hidden]),select,textarea,summary")) { if (!el.closest(".float")) items.push({ el, kind: "control" }); }
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (w.nextNode()) { const n = w.currentNode; if (n.textContent.trim() && !n.parentElement.closest(".float,script,style,[aria-hidden=true],a,button")) items.push({ el: n, kind: "text" }); }
  const rectsOf = (it) => { if (it.kind === "control") return [it.el.getBoundingClientRect()]; const rg = document.createRange(); rg.selectNodeContents(it.el); return [...rg.getClientRects()]; };
  const docTop = (r) => r.top + scrollY;
  for (const it of items) {
    if (it.kind === "control") { const cs = getComputedStyle(it.el); if (cs.visibility === "hidden" || cs.display === "none") continue; }
    const r0 = rectsOf(it).filter((r) => r.width > 0 && r.height > 0)[0]; if (!r0) continue;
    const y = Math.max(0, Math.min(max, docTop(r0) - vh * 0.25)); scrollTo(0, y);
    const box = fl.getBoundingClientRect();
    if (rectsOf(it).some((r) => r.width > 0 && r.height > 0 && r.left < box.right && r.right > box.left && r.top < box.bottom && r.bottom > box.top)) hits.push({ kind: it.kind, txt: ((it.kind === "control" ? it.el.textContent || it.el.getAttribute("aria-label") : it.el.textContent) || "").trim().slice(0, 30) });
  }
  scrollTo(0, 0); return hits;
};

const browser = await pw.chromium.launch({ executablePath: "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe", headless: true });
const rows = []; let fails = 0;
for (const w of [390, 1440]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: 844 }, reducedMotion: "reduce" });
  for (const path of [...paths].sort()) {
    const lang = path === "/en" || path.startsWith("/en/") ? "en" : "th";
    const p = await ctx.newPage();
    const res = await p.goto(base + path, { waitUntil: "load", timeout: 40000 }); await p.waitForTimeout(400);
    if (!res || res.status() >= 400) { rows.push({ path, lang, w, status: res?.status() }); await p.close(); continue; }
    const a = await p.evaluate(audit);
    // Tab ครบทุกจุด + กรอบโฟกัส
    const noRing = []; let stops = 0; const first = []; await p.evaluate(() => document.body.focus());
    for (let i = 0; i < 120; i++) {
      await p.keyboard.press("Tab");
      const x = await p.evaluate(() => { const e = document.activeElement; if (!e || e === document.body) return null; const cs = getComputedStyle(e), r = e.getBoundingClientRect(); return { k: (e.getAttribute("href") || "") + "|" + (e.textContent || "").trim().slice(0, 20) + "|" + Math.round(r.top + scrollY), ring: (cs.outlineStyle !== "none" && parseFloat(cs.outlineWidth) >= 2) || cs.boxShadow !== "none", t: (e.textContent || "").trim().slice(0, 24) }; });
      if (!x) break; if (first.includes(x.k)) break; first.push(x.k); stops++; if (!x.ring) noRing.push(x.t);
    }
    // ปุ่มลอยทับ
    const overlaps = new Map(); for (const h of await p.evaluate(floatOverlap)) overlaps.set(h.kind + ":" + h.txt, h);
    const row = { path, lang, w, tapFail: a.tap.length, contrastFail: a.contrast.length, altFail: a.alt.length, tabStops: stops, noRing: noRing.length, floatHits: overlaps.size, detail: { tap: a.tap.slice(0, 12), contrast: a.contrast.slice(0, 8), alt: a.alt.slice(0, 8), noRing: noRing.slice(0, 8), float: [...overlaps.values()].slice(0, 8) } };
    row.fail = row.tapFail + row.contrastFail + row.altFail + row.noRing + row.floatHits + (stops < 3 ? 1 : 0); fails += row.fail ? 1 : 0;
    rows.push(row); await p.close();
  }
  await ctx.close();
}
await browser.close();
writeFileSync(join(OUT, "audit.json"), JSON.stringify(rows, null, 1));
const md = ["| หน้า | ภาษา | กว้าง | กด<44 | ตัดกัน | alt | Tab | ไม่มีกรอบ | ปุ่มลอยทับ | ผล |", "|---|---|---|---|---|---|---|---|---|---|", ...rows.map((r) => r.status ? `| ${r.path} | ${r.lang} | ${r.w} | HTTP ${r.status} | | | | | | ข้าม |` : `| ${r.path} | ${r.lang} | ${r.w} | ${r.tapFail} | ${r.contrastFail} | ${r.altFail} | ${r.tabStops} | ${r.noRing} | ${r.floatHits} | ${r.fail ? "ตก" : "ผ่าน"} |`)];
writeFileSync(join(OUT, "audit.md"), md.join("\n") + "\n");
const pass = rows.filter((r) => !r.status && !r.fail).length, bad = rows.filter((r) => !r.status && r.fail).length;
console.log(`สรุป a11y-audit: ${rows.length} แถว · ผ่าน ${pass} · ตก ${bad} · (ไฟล์ ${join(OUT, "audit.md")})`);
process.exit(bad ? 1 : 0);
