// K-BRAND.1 · run: node --test tests/brand.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const read = (f) => readFileSync(join(root, f), "utf8");
const sources = (dir) => readdirSync(join(root, dir), { recursive: true }).filter((f) => /\.(ts|tsx)$/.test(f)).map((f) => join(dir, f));
const outDir = ".next/server/app";
const built = existsSync(join(root, outDir, "sitemap.xml.body"));

test("viewer text in both dictionaries does not use the old short name", () => {
  for (const f of ["lib/i18n/th.ts", "lib/i18n/en.ts"]) {
    assert.ok(!/\bBTS\b/.test(read(f).replace(/^\s*\/\/.*$/gm, "")), f);
  }
});

test("every built page does not use the old short name", { skip: !built && "no build output" }, () => {
  const pages = readdirSync(join(root, outDir), { recursive: true }).filter((f) => f.endsWith(".html"));
  assert.ok(pages.length >= 20);
  for (const f of pages) assert.ok(!/\bBTS\b|BTS_badge/.test(read(join(outDir, f))), f);
});

test("every brand image the code asks for exists", () => {
  const asked = new Set();
  for (const f of ["app", "components", "lib"].flatMap(sources)) {
    for (const [, name] of read(f).matchAll(/["'`](\/balehm-[\w-]+\.png)["'`]/g)) asked.add(name);
  }
  assert.ok(asked.size >= 2);
  for (const name of asked) assert.ok(existsSync(join(root, "public", name)), name);
  for (const f of ["app/favicon.ico", "app/icon.png", "app/apple-icon.png"]) assert.ok(existsSync(join(root, f)), f);
});

test("the contact page tells where the name comes from, in both languages, with no first name", () => {
  const stories = {
    "lib/i18n/th.ts": "ชื่อ Balehm มาจากนามสกุลของผู้ก่อตั้ง คือ บ้าเหล็ม ถอดเสียงเป็นตัวอักษรอังกฤษ",
    "lib/i18n/en.ts": "Balehm comes from the founder's family name, บ้าเหล็ม, written the way it sounds in English.",
  };
  for (const [f, text] of Object.entries(stories)) {
    // The sentence is matched whole, so nothing can be added around the family name.
    assert.ok(read(f).includes(`nameStory: "${text}",`), f);
  }
  assert.match(read("app/[lang]/contact/page.tsx"), /p\.nameStory/);
});

test("the built contact pages show the name story", { skip: !built && "no build output" }, () => {
  for (const [lang, start] of [["th", "ชื่อ Balehm มาจากนามสกุล"], ["en", "Balehm comes from the founder"]]) {
    assert.ok(read(join(outDir, lang, "contact.html")).includes(start), lang);
  }
});

test("the built contact pages keep the family name in one piece", { skip: !built && "no build output" }, () => {
  assert.match(read("app/globals.css"), /\.name-story span \{ white-space: nowrap \}/);
  for (const lang of ["th", "en"]) {
    const [, story] = read(join(outDir, lang, "contact.html")).match(/<p class="muted name-story">(.*?)<\/p>/) ?? [];
    assert.ok(story?.includes("<span>บ้าเหล็ม</span>"), lang);
  }
});
