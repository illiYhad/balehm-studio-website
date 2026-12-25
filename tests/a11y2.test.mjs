import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";

const css = readFileSync(new URL("../app/globals.css", import.meta.url), "utf8");

test("audit script is kept in the repo and covers the four checks", () => {
  const p = new URL("../scripts/a11y-audit.mjs", import.meta.url);
  assert.ok(existsSync(p));
  const s = readFileSync(p, "utf8");
  for (const word of ["43.5", "outlineWidth", "4.5", "floatOverlap", "sitemap.xml", "/terms"]) assert.ok(s.includes(word), word);
});

test("tap targets: nav, language switch, footer links, table-header links reach 44px without moving layout", () => {
  assert.match(css, /\.menu a \{[^}]*min-height: 44px/);
  assert.match(css, /\.lang a \{[^}]*min-width: 44px; min-height: 44px/);
  assert.match(css, /footer \.links a \{[^}]*padding: 10px 5px; margin: -10px -5px/);
  assert.match(css, /th a \{[^}]*padding: 14px 4px; margin: -14px -4px/);
  assert.match(css, /\.nav \.btn \{ height: 44px; padding/); // phone nav button was 40px
});

test("footer leaves room for the floating LINE/phone buttons on phones", () => {
  assert.match(css, /@media \(max-width: 600px\) \{[^}]*footer \{ padding-bottom: calc\(var\(--space-12\) \+ 140px\) \}/);
});

test("privacy link under the callback/quote form reaches 44px without moving the text", () => {
  assert.match(css, /\.form-policy a\.check-link \{[^}]*padding: 12px 0; margin: -12px 0/);
});
