import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const css = readFileSync(new URL("../app/globals.css", import.meta.url), "utf8");
const layout = readFileSync(new URL("../app/[lang]/layout.tsx", import.meta.url), "utf8");

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const lum = (c) => {
  const f = (v) => {
    v /= 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]);
};
const ratio = (a, b) => {
  const x = lum(a);
  const y = lum(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
};
const token = (name) => css.match(new RegExp(`--${name}:\\s*(#[0-9A-Fa-f]{6})`))[1];

test("skip link exists in both languages and points at the main landmark", () => {
  for (const lang of ["th", "en"]) {
    const src = readFileSync(new URL(`../lib/i18n/${lang}.ts`, import.meta.url), "utf8");
    assert.match(src, /nav: \{[^}]*?skip: "[^"]{3,}"/s);
  }
  assert.match(layout, /href="#main"/);
  assert.match(layout, /<main id="main" tabIndex=\{-1\}>/);
});

test("accent text colour passes 4.5:1 on the lightest card gradient stop and on the tag chip", () => {
  const text = rgb(token("accent-text"));
  assert.ok(ratio(text, rgb("#232731")) >= 4.5);
  // .tag = accent-soft (rgba 229,38,45,.14) over #232731
  const chip = [35, 39, 49].map((v, i) => Math.round(v * 0.86 + [229, 38, 45][i] * 0.14));
  assert.ok(ratio(text, chip) >= 4.5);
});

test("brand colours stay as they were", () => {
  assert.equal(token("accent-500"), "#E5262D");
  assert.equal(token("accent-400"), "#F0444A");
  assert.equal(token("accent-600"), "#B91C22");
});

test("focus ring covers buttons and the page respects reduced motion", () => {
  assert.match(css, /button:focus-visible/);
  assert.match(css, /prefers-reduced-motion: reduce/);
});
