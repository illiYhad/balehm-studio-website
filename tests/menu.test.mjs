import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const css = readFileSync(new URL("../app/globals.css", import.meta.url), "utf8");
const links = (html, cls) => {
  const block = html.match(new RegExp(`class="${cls}">([\\s\\S]*?)</(?:div|ul)>`))?.[1] ?? "";
  return [...block.matchAll(/<a [^>]*href="([^"]+)"[^>]*>([^<]+)<\/a>/g)].map((m) => `${m[1]} | ${m[2]}`);
};
const page = (p) => readFileSync(new URL(`../.next/server/app/${p}.html`, import.meta.url), "utf8");

test("phone menu bar lists the same items, order and links as the desktop menu (th + en)", () => {
  for (const p of ["th", "en", "th/packages", "en/work"]) {
    const html = page(p);
    const desktop = links(html, "menu");
    const bar = links(html, "menu-bar").length ? links(html, "menu-bar") : [];
    assert.equal(desktop.length, 6, `${p} desktop items`);
    assert.deepEqual(bar, desktop, `${p} menu-bar must equal desktop menu`);
  }
});

test("menu bar is hidden on desktop and shown only at 900px and below", () => {
  assert.match(css, /\.menu-bar\s*\{\s*display:\s*none/);
  const media = css.match(/@media \(max-width: 900px\) \{[\s\S]*?\n\}/)[0];
  assert.match(media, /\.menu-bar\s*\{\s*display:\s*block/);
});

test("menu bar links are at least 44px high and the bar respects reduced motion", () => {
  assert.match(css, /\.menu-bar a\s*\{[^}]*min-height:\s*44px/);
  assert.match(css, /prefers-reduced-motion[\s\S]*\.menu-bar a\s*\{\s*transition:\s*none/);
});

test("current page is marked with aria-current in the component, not by colour alone", () => {
  const src = readFileSync(new URL("../components/MenuBar.tsx", import.meta.url), "utf8");
  assert.match(src, /aria-current=\{current \? "page" : undefined\}/);
  assert.match(css, /\.menu-bar a\[aria-current="page"\]/);
});
