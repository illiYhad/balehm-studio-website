import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const css = readFileSync(new URL("../app/globals.css", import.meta.url), "utf8");
const src = readFileSync(new URL("../components/FloatButtons.tsx", import.meta.url), "utf8");
const th = readFileSync(new URL("../lib/i18n/th.ts", import.meta.url), "utf8");
const en = readFileSync(new URL("../lib/i18n/en.ts", import.meta.url), "utf8");
const page = (p) => readFileSync(new URL(`../.next/server/app/${p}.html`, import.meta.url), "utf8");
const phoneBlock = css.match(/@media \(max-width: 900px\) \{\s*\.float \{[\s\S]*?\n\}/)?.[0] ?? "";

test("phones: one toggle button, hidden on the first screen and without JavaScript (visibility hidden = not focusable)", () => {
  assert.match(phoneBlock, /\.float \{[^}]*visibility: hidden/);
  assert.match(phoneBlock, /\.float\[data-ready\]\[data-shown\]:not\(\[data-guard\]\) \{[^}]*visibility: visible/);
  assert.match(phoneBlock, /\.float-links \{ display: none \}/);
  assert.match(phoneBlock, /\.float\[data-open\] \.float-links \{ display: flex \}/);
  assert.match(css, /\.float-toggle \{ display: none/);
  assert.match(phoneBlock, /\.float-toggle \{ display: inline-flex \}/);
});

test("the toggle shows after the first screen is scrolled past and closes when it hides", () => {
  assert.match(src, /window\.scrollY >= window\.innerHeight/);
  assert.match(src, /const visible = shown && !guard/); // เดิม: if (!shown) setOpen(false) · ตอนนี้ปิดเมนูเมื่อ !visible (ซ่อนเพราะจอแรกหรือเพราะมีช่องกรอก)
});

test("toggle: 56px, named for screen readers in Thai and English, tells open or closed, keyboard operable", () => {
  assert.match(css, /\.float \.btn \{ height: 56px; width: 56px/);
  assert.match(src, /aria-label=\{open \? t\.float\.close : t\.float\.open\}/);
  assert.match(src, /aria-expanded=\{open\}/);
  assert.match(src, /aria-controls="float-links"/);
  assert.match(src, /<button\b[^>]*type="button"/);
  for (const [name, text] of [["th", th], ["en", en]]) {
    assert.match(text, /float: \{ phone: "[^"]+", open: "[^"]+", close: "[^"]+" \}/, `${name} float strings`);
  }
});

test("pressing again, outside the button or Escape closes it (Escape returns focus to the toggle)", () => {
  assert.match(src, /setOpen\(\(v\) => !v\)/);
  assert.match(src, /e\.key !== "Escape"/);
  assert.match(src, /toggle\.current\?\.focus\(\)/);
  assert.match(src, /document\.addEventListener\("pointerdown", onPointer\)/);
  assert.match(src, /!root\.current\.contains\(e\.target as Node\)/);
});

test("the page end leaves room for the button on phones and the old phone footer rule is untouched", () => {
  assert.match(phoneBlock, /footer \{ padding-bottom: calc\(var\(--space-12\) \+ 56px \+ var\(--space-4\) \* 2\) \}/);
  assert.match(css, /@media \(max-width: 600px\) \{[^}]*footer \{ padding-bottom: calc\(var\(--space-12\) \+ 140px\) \}/);
});

test("server HTML (th + en): toggle closed, links present, nothing marked ready before JavaScript runs", () => {
  for (const p of ["th", "en", "th/packages", "en/work"]) {
    const html = page(p);
    const float = html.match(/<div class="float"[^>]*>[\s\S]*?<\/button><\/div>/)?.[0] ?? "";
    assert.ok(float, `${p} has the float block`);
    assert.doesNotMatch(float.split(">")[0], /data-ready|data-shown|data-open/, `${p} not ready`);
    assert.match(float, /aria-expanded="false"/, p);
    assert.match(float, /class="float-links" id="float-links"/, p);
    assert.equal((float.match(/<a /g) ?? []).length, 2, `${p} LINE and phone links`);
  }
});

test("the button hides while a field or main button is on screen, closes the menu and keeps focus off the page top", () => {
  const src = readFileSync(new URL("../components/FloatButtons.tsx", import.meta.url), "utf8");
  assert.match(src, /const GUARD = '#main input:not\(\[type="hidden"\]\), #main textarea, #main select, #main button, #main a\.btn'/);
  assert.match(src, /new IntersectionObserver/);
  assert.match(src, /const visible = shown && !guard/);
  assert.match(src, /data-guard=\{guard \? "" : undefined\}/);
  assert.match(src, /if \(visible\) return;\s*setOpen\(false\)/);
  assert.match(src, /root\.current\.contains\(document\.activeElement\)[\s\S]*target\?\.focus\(\{ preventScroll: true \}\)/);
  assert.match(src, /new MutationObserver/);
});
