// สร้าง public/og/studio-1200x630.png จากโลโก้ที่ repo มีอยู่ (public/balehm-icon-dark-1024.png) + ชื่อสตูดิโอ + บรรทัด "Web · Systems · AI Agents" ที่อยู่บนหน้าแรกแล้ว
// ใช้: node scripts/make-og-image.mjs <ไฟล์ฟอนต์ Bebas Neue .woff2> · ต้องมี Playwright ในเครื่อง (ไม่ได้เพิ่มแพ็กเกจ) · ไม่มีราคา/รางวัล/รีวิว
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
const [font] = process.argv.slice(2);
const root = new URL("..", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");
const { findPlaywright } = await import(pathToFileURL("D:\\Balehm_Studio\\02_Products\\Tools\\t75\\capture.mjs").href);
const d = findPlaywright(); const pw = createRequire(join(d, "package.json"))(d);
const b64 = (f) => readFileSync(f).toString("base64");
const html = `<html><head><style>
@font-face{font-family:B;src:url(data:font/woff2;base64,${b64(font)})}
*{margin:0;box-sizing:border-box}
body{width:1200px;height:630px;background:radial-gradient(900px 500px at 82% 20%,rgba(230,36,41,.28),transparent 60%),#0B0C0F;color:#fff;display:flex;align-items:center;gap:64px;padding:0 96px;font-family:B,sans-serif}
img{width:340px;height:340px}
h1{font-weight:400;font-size:128px;line-height:.95;letter-spacing:4px}
p{margin-top:28px;font-family:Arial,sans-serif;font-weight:700;font-size:30px;letter-spacing:6px;color:#F76A6F;text-transform:uppercase}
</style></head><body><img src="data:image/png;base64,${b64(join(root, "public/balehm-icon-dark-1024.png"))}"><div><h1>Balehm<br>Tech Studio</h1><p>Web · Systems · AI Agents</p></div></body></html>`;
const br = await pw.chromium.launch({ executablePath: "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe", headless: true });
const p = await br.newPage({ viewport: { width: 1200, height: 630 } }); await p.setContent(html); await p.evaluate(() => document.fonts.ready);
mkdirSync(join(root, "public/og"), { recursive: true }); writeFileSync(join(root, "public/og/studio-1200x630.png"), await p.screenshot({ type: "png" })); await br.close(); console.log("ok");
