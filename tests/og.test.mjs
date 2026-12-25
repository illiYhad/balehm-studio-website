import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";

const appRoot = new URL("../", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");
const root = appRoot + ".next/server/app/";
const built = existsSync(root + "sitemap.xml.body");
const get = (h, re) => (h.match(re) || [])[1] ?? "";
const meta = (h, k) => get(h, new RegExp(`<meta (?:name|property)="${k}" content="([^"]*)"`));
const urls = built ? [...readFileSync(root + "sitemap.xml.body", "utf8").matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname) : [];
const html = (p) => readFileSync(root + (p === "/" ? "th" : p.startsWith("/en") ? p.slice(1) : "th" + p) + ".html", "utf8");

test("share image exists, is a 1200x630 PNG and is not an Aurora package image", () => {
  const buf = readFileSync(appRoot + "public/og/studio-1200x630.png");
  assert.equal(buf.readUInt32BE(16), 1200);
  assert.equal(buf.readUInt32BE(20), 630);
  const src = readFileSync(appRoot + "lib/meta.ts", "utf8");
  assert.ok(!/\/pkg\//.test(src.replace(/\/\*[\s\S]*?\*\//g, "")), "meta.ts must not point at /pkg/ images");
});

test("every sitemap page has all share fields, a full-URL 1200x630 og:image, and no price in title/description", { skip: !built && "no build output" }, () => {
  assert.ok(urls.length >= 20);
  const imgs = new Set();
  for (const p of urls) {
    const h = html(p);
    const f = { title: get(h, /<title>([^<]*)<\/title>/), description: meta(h, "description"), "og:title": meta(h, "og:title"), "og:description": meta(h, "og:description"), "og:image": meta(h, "og:image"), "og:url": meta(h, "og:url"), "twitter:card": meta(h, "twitter:card"), "twitter:image": meta(h, "twitter:image"), canonical: get(h, /<link rel="canonical" href="([^"]*)"/) };
    for (const [k, v] of Object.entries(f)) assert.ok(v, `${p} missing ${k}`);
    assert.match(f["og:image"], /^https:\/\/[^/]+\/og\/studio-1200x630\.png$/, p);
    assert.equal(meta(h, "og:image:width"), "1200", p);
    assert.equal(meta(h, "og:image:height"), "630", p);
    assert.equal(f["twitter:card"], "summary_large_image", p);
    assert.equal(f["og:url"], f.canonical, `${p} og:url must equal canonical`);
    assert.ok(!/฿\s?\d|\d\s?(บาท|baht|THB)|THB\s?\d|\$\s?\d/i.test(f.title + f.description), `${p} price in title/description`);
    imgs.add(f["og:image"]);
  }
  assert.equal(imgs.size, 1);
});

test("no two pages in the same language share a title or description", { skip: !built && "no build output" }, () => {
  for (const lang of ["th", "en"]) {
    const t = new Map(), d = new Map();
    for (const p of urls.filter((u) => (u === "/en" || u.startsWith("/en/")) === (lang === "en"))) {
      const h = html(p);
      for (const [m, v] of [[t, get(h, /<title>([^<]*)<\/title>/)], [d, meta(h, "description")]]) { assert.ok(!m.has(v), `${lang}: ${p} duplicates ${m.get(v)}`); m.set(v, p); }
    }
  }
});
