// K-BTS-404.1 · เดินลิงก์ทุกหน้าใน sitemap (และเมนู/ท้ายหน้าที่อยู่ในหน้าเหล่านั้น) บนเว็บที่ build แล้วในเครื่อง
// ใช้: node scripts/link-check.mjs <baseUrl เช่น http://localhost:3443> <โฟลเดอร์ผล> [--no-external]
// รายงาน: ลิงก์ | อยู่หน้าไหน | สถานะ · ลิงก์ #หัวข้อ ตรวจว่ามี id นั้นในหน้าปลายทาง
// ลิงก์ออกนอกเว็บ: GET อ่านสถานะอย่างเดียว ไม่ส่งข้อมูล · ปลายทางปฏิเสธบอต (401/403/429/999/ตอบช้า) = "ตรวจไม่ได้" ไม่สรุปว่าเสีย
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
const [base, OUT] = process.argv.slice(2); const external = !process.argv.includes("--no-external");
if (!base || !OUT) { console.error("ใช้: node scripts/link-check.mjs <baseUrl> <โฟลเดอร์ผล> [--no-external]"); process.exit(2); }
mkdirSync(OUT, { recursive: true });
const baseHost = new URL(base).host;
const xml = await (await fetch(`${base}/sitemap.xml`)).text();
const siteHosts = new Set([baseHost, ...[...xml.matchAll(/<loc>(https?:\/\/[^/<]+)/g)].map((m) => new URL(m[1]).host)]);
const pages = [...new Set([...[...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname), "/terms", "/en/terms"])]; // /terms ไม่อยู่ใน sitemap แต่มีลิงก์จากท้ายหน้า
const htmlCache = new Map();
const getHtml = async (path) => { if (!htmlCache.has(path)) { const r = await fetch(base + path, { redirect: "follow" }); htmlCache.set(path, { status: r.status, final: new URL(r.url).pathname, html: r.status < 400 ? await r.text() : "" }); } return htmlCache.get(path); };
const links = new Map();
for (const p of pages) {
  const { html } = await getHtml(p);
  for (const m of html.matchAll(/<a\s[^>]*?href="([^"]*)"/g)) {
    const raw = m[1].replace(/&amp;/g, "&"); if (!raw || /^(mailto:|tel:|javascript:|data:)/i.test(raw)) continue;
    let u; try { u = new URL(raw, base + p); } catch { continue; }
    if (!/^https?:$/.test(u.protocol)) continue;
    if (!links.has(u.href)) links.set(u.href, new Set()); links.get(u.href).add(p);
  }
}
const rows = []; const rank = { ok: 0, skip: 0, cannot: 1, broken: 2 };
const note = (kind, href, from, status, why) => rows.push({ kind, href, from: [...from].slice(0, 3).join(", ") + (from.size > 3 ? ` (+${from.size - 3})` : ""), status, why });
for (const [href, from] of links) {
  const u = new URL(href);
  if (siteHosts.has(u.host)) {
    const r = await getHtml(u.pathname + u.search);
    if (r.status >= 400) { note("ภายใน", u.pathname + u.hash, from, r.status, "broken"); continue; }
    if (u.hash && u.hash.length > 1) { const id = decodeURIComponent(u.hash.slice(1)); const ok = new RegExp(`\\sid="${id.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"`).test(r.html); note("ภายใน#", u.pathname + u.hash, from, ok ? 200 : "ไม่มี id", ok ? "ok" : "broken"); }
    else note("ภายใน", u.pathname, from, r.final !== u.pathname ? `${r.status} → ${r.final}` : r.status, "ok");
  } else if (external) {
    let st, why = "ok";
    try { const r = await fetch(href, { method: "GET", redirect: "follow", signal: AbortSignal.timeout(15000), headers: { "user-agent": "Mozilla/5.0 (link-check; read-only)" } }); st = r.status; try { await r.body?.cancel(); } catch {} if ([401, 403, 405, 429, 451, 999].includes(st) || st >= 500) why = "cannot"; else if (st >= 400) why = "broken"; }
    catch (e) { st = String(e.cause?.code || e.name); why = "cannot"; }
    note("ภายนอก", href, from, st, why);
  } else note("ภายนอก", href, from, "ข้าม", "skip");
}
const label = { ok: "ผ่าน", skip: "ข้าม", cannot: "ตรวจไม่ได้", broken: "เสีย" };
rows.sort((a, b) => rank[b.why] - rank[a.why] || a.kind.localeCompare(b.kind));
writeFileSync(join(OUT, "links.json"), JSON.stringify(rows, null, 1));
writeFileSync(join(OUT, "links.md"), ["| ชนิด | ลิงก์ | อยู่หน้าไหน | สถานะ | ผล |", "|---|---|---|---|---|", ...rows.map((r) => `| ${r.kind} | ${r.href} | ${r.from} | ${r.status} | ${label[r.why]} |`)].join("\n") + "\n");
const c = (w) => rows.filter((r) => r.why === w).length;
console.log(`สรุป link-check: ${pages.length} หน้า · ${rows.length} ลิงก์ · ผ่าน ${c("ok")} · เสีย ${c("broken")} · ตรวจไม่ได้ ${c("cannot")} · ข้าม ${c("skip")}`);
process.exit(rows.filter((r) => r.why === "broken" && r.kind.startsWith("ภายใน")).length ? 1 : 0);
