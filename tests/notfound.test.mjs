import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { NOT_FOUND } from "../lib/i18n/not-found.ts";

const page = readFileSync(new URL("../app/[lang]/not-found.tsx", import.meta.url), "utf8");

test("404 page links back to the home page and the packages page in both languages", () => {
  assert.match(page, /href=\{p \|\| "\/"\}/);
  assert.match(page, /href=\{`\$\{p\}\/packages`\}/);
  assert.match(page, /\{t\.home\}/);
  assert.match(page, /\{t\.packages\}/);
});

test("404 texts exist in Thai and English with the same keys and no placeholders", () => {
  assert.deepEqual(Object.keys(NOT_FOUND.th).sort(), Object.keys(NOT_FOUND.en).sort());
  assert.ok(/[ก-๙]/.test(NOT_FOUND.th.title) && !/[ก-๙]/.test(NOT_FOUND.en.title));
  for (const v of [...Object.values(NOT_FOUND.th), ...Object.values(NOT_FOUND.en)]) assert.ok(v.trim().length > 3 && !/TODO|lorem|xxx/i.test(v));
});

test("link-check script is kept in the repo and reads only (GET, never POST)", () => {
  const p = new URL("../scripts/link-check.mjs", import.meta.url);
  assert.ok(existsSync(p));
  const s = readFileSync(p, "utf8");
  assert.ok(!/method:\s*"(POST|PUT|PATCH|DELETE)"/i.test(s));
  for (const w of ["ตรวจไม่ได้", "sitemap.xml", "#", "429"]) assert.ok(s.includes(w), w);
});
