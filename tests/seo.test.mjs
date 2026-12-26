import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { breadcrumbLd, jsonLdText, offerLd, organizationLd, serviceLd, websiteLd } from "../lib/seo.ts";

test("jsonLdText escapes < so a script tag cannot be closed", () => {
  const t = jsonLdText({ name: "</script><script>alert(1)</script>" });
  assert.ok(!t.includes("<"));
  assert.equal(JSON.parse(t).name, "</script><script>alert(1)</script>");
  assert.ok(!jsonLdText({ a: "x\u2028y" }).includes("\u2028"));
});

test("builders never output rating, review or address", () => {
  const org = organizationLd({ name: "N", url: "https://x.example", logo: "https://x.example/l.png", description: "d", telephone: "+66000000000", lineUrl: "https://line.me/x" });
  const svc = serviceLd({ name: "S", description: "d", url: "https://x.example/p", orgUrl: "https://x.example", offers: [{ name: "o", min: 1, max: 2, plus: false }] });
  const all = JSON.stringify([org, websiteLd({ name: "N", url: "https://x.example", inLanguage: "th" }), svc, breadcrumbLd([{ name: "a", url: "u" }])]);
  assert.ok(!/aggregateRating|review|address|LocalBusiness/i.test(all));
  assert.equal(org["@type"], "Organization");
  assert.equal(svc["@type"], "Service");
});

test("offers: range → priceSpecification, open-ended '+' and single price → price (min only)", () => {
  assert.deepEqual(offerLd({ name: "r", min: 180000, max: 350000, plus: false }).priceSpecification, { "@type": "PriceSpecification", minPrice: 180000, maxPrice: 350000, priceCurrency: "THB" });
  assert.equal(offerLd({ name: "p", min: 45000, max: 45000, plus: true }).price, 45000);
  assert.equal(offerLd({ name: "s", min: 9900, max: 9900, plus: false }).price, 9900);
  assert.equal(offerLd({ name: "s", min: 9900, max: 9900, plus: false }).priceSpecification, undefined);
});

test("breadcrumb positions start at 1 and follow order", () => {
  const b = breadcrumbLd([{ name: "A", url: "u1" }, { name: "B", url: "u2" }]);
  assert.deepEqual(b.itemListElement.map((x) => x.position), [1, 2]);
});

const root = new URL("../.next/server/app/", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");
const built = existsSync(root + "sitemap.xml.body");
test("every page in the built sitemap has a unique title and description, valid JSON-LD, and no noindex", { skip: !built && "no build output" }, () => {
  const urls = [...readFileSync(root + "sitemap.xml.body", "utf8").matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
  assert.ok(urls.length >= 20, `urls ${urls.length}`);
  // ไม่ซ้ำกันภายในภาษาเดียวกัน (ชื่อแพ็กเกจเป็นชื่อแบรนด์เดียวกันทั้ง 2 ภาษาได้)
  const titles = new Map();
  const descs = new Map();
  for (const path of urls) {
    const lg = path.startsWith("/en") ? "en" : "th";
    const file = root + (path === "/" ? "th" : path === "/en" ? "en" : path.startsWith("/en/") ? path.slice(1) : "th" + path) + ".html";
    assert.ok(existsSync(file), file);
    const html = readFileSync(file, "utf8");
    const title = html.match(/<title>([^<]*)<\/title>/)?.[1];
    const desc = html.match(/<meta name="description" content="([^"]*)"/)?.[1];
    assert.ok(title && desc, `${path}: title/description`);
    assert.ok(!titles.has(lg + title), `duplicate title: ${title} (${path} vs ${titles.get(lg + title)})`);
    assert.ok(!descs.has(lg + desc), `duplicate description (${path} vs ${descs.get(lg + desc)})`);
    titles.set(lg + title, path);
    descs.set(lg + desc, path);
    assert.ok(/<meta property="og:title"/.test(html) && /<meta property="og:description"/.test(html), `${path}: og`);
    assert.ok(!/<meta name="robots" content="[^"]*noindex/.test(html), `${path}: noindex in sitemap`);
    const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
    assert.ok(blocks.length >= 1, `${path}: json-ld`);
    const flat = JSON.stringify(blocks);
    assert.ok(flat.includes('"Organization"') && flat.includes('"WebSite"'), `${path}: org/website`);
    assert.ok(!/aggregateRating|"review"|address|LocalBusiness/.test(flat), `${path}: forbidden types`);
    const text = html.replace(/<script[\s\S]*?<\/script>/g, "").replace(/<[^>]+>/g, " ");
    const decode = (s) => s.replace(/&amp;/g, "&").replace(/&#x27;/g, "'").replace(/&quot;/g, '"');
    for (const b of blocks) {
      for (const node of b["@graph"] ?? [b]) {
        if (node["@type"] === "Service") assert.ok(decode(text).includes(node.name), `${path}: Service name "${node.name}" not on page`);
        if (node["@type"] === "BreadcrumbList") for (const it of node.itemListElement.slice(1)) assert.ok(decode(text).includes(it.name) || decode(html).includes(it.name), `${path}: crumb ${it.name}`);
      }
    }
    if (/\/packages\/[a-z-]+$/.test(path)) assert.ok(flat.includes('"Service"') && flat.includes('"BreadcrumbList"'), `${path}: service+crumb`);
  }
});

test("terms is noindex and not in the sitemap (TH + EN)", { skip: !built && "no build output" }, () => {
  const sm = readFileSync(root + "sitemap.xml.body", "utf8");
  assert.ok(!/terms/.test(sm));
  assert.ok(!/lastmod/i.test(sm));
  for (const f of ["th/terms", "en/terms"]) {
    const html = readFileSync(root + f + ".html", "utf8");
    assert.match(html, /<meta name="robots" content="noindex/);
    assert.match(html, /<meta name="description" content="[^"]+"/);
  }
});

test("privacy has real text: indexable and in the sitemap (TH + EN)", { skip: !built && "no build output" }, () => {
  const sm = readFileSync(root + "sitemap.xml.body", "utf8");
  assert.match(sm, /<loc>[^<]*\/privacy<\/loc>/);
  assert.match(sm, /<loc>[^<]*\/en\/privacy<\/loc>/);
  for (const f of ["th/privacy", "en/privacy"]) {
    const html = readFileSync(root + f + ".html", "utf8");
    assert.ok(!/<meta name="robots" content="[^"]*noindex/.test(html), f);
    assert.match(html, /<meta name="description" content="[^"]+"/);
  }
});
