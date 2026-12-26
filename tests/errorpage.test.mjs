import test from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
import { ERROR_PAGE } from "../lib/i18n/error-page.ts";

// Render error.tsx and global-error.tsx for real: transpile with the project's TypeScript,
// swap the Next imports for small stand-ins, then render to static HTML with react-dom/server.
const require = createRequire(import.meta.url);
const ts = require("typescript");
const React = require("react");
const { renderToStaticMarkup } = require("react-dom/server");

const root = new URL("../", import.meta.url);
const work = new URL("../node_modules/.cache/errorpage-test/", import.meta.url);
rmSync(work, { recursive: true, force: true });
mkdirSync(work, { recursive: true });

const stubs = {
  "next/link": `import { createElement } from "react";
export default function Link({ href, className, children }) { return createElement("a", { href, className }, children); }`,
  "next/navigation": `export const usePathname = () => globalThis.__errorTestPath;`,
  "@/components/Nav": `import { createElement } from "react";
export const Nav = ({ lang }) => createElement("nav", { "data-stand-in": "nav", "data-lang": lang });`,
  "@/components/Footer": `import { createElement } from "react";
export const Footer = ({ lang }) => createElement("footer", { "data-stand-in": "footer", "data-lang": lang });`,
  "@/lib/i18n": `export const getDict = () => ({});`,
  "./globals.css": ``,
};
const stubFile = {};
Object.entries(stubs).forEach(([k, src], i) => {
  const name = `stub${i}.mjs`;
  writeFileSync(new URL(name, work), src);
  stubFile[k] = `./${name}`;
});
writeFileSync(new URL("error-page.mjs", work), ts.transpileModule(readFileSync(new URL("lib/i18n/error-page.ts", root), "utf8"), { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText);
stubFile["@/lib/i18n/error-page"] = "./error-page.mjs";

async function load(rel, out) {
  let js = ts.transpileModule(readFileSync(new URL(rel, root), "utf8"), {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX },
  }).outputText;
  js = js.replace(/from "([^"]+)"/g, (m, spec) => (stubFile[spec] ? `from "${stubFile[spec]}"` : m)).replace(/^import "\.\/globals\.css";$/m, "");
  writeFileSync(new URL(out, work), js);
  return (await import(pathToFileURL(new URL(out, work).pathname.replace(/^\//, "")).href)).default;
}

const ErrorPage = await load("app/[lang]/error.tsx", "error.mjs");
const GlobalError = await load("app/global-error.tsx", "global-error.mjs");

const RAW = { message: "ECONNREFUSED db-internal-host:5432 secret-token-xyz", digest: "1234567890", stack: "at Secret.fn (/srv/app.js:1:1)" };
const SECRET = /ECONNREFUSED|secret-token|1234567890|Secret\.fn|db-internal/;

function walk(node, hit) {
  if (node == null || typeof node !== "object") return;
  if (Array.isArray(node)) return node.forEach((n) => walk(n, hit));
  hit(node);
  if (typeof node.type === "function") return walk(node.type(node.props), hit);
  walk(node.props?.children, hit);
}
function retryButton(Comp, props) {
  let found = null;
  walk(React.createElement(Comp, props), (n) => {
    if (n.type === "button") found = n;
  });
  return found;
}

for (const [name, Comp] of [
  ["error.tsx", ErrorPage],
  ["global-error.tsx", GlobalError],
]) {
  for (const [lang, path] of [
    ["th", "/"],
    ["th", "/packages"],
    ["en", "/en"],
    ["en", "/en/packages"],
  ]) {
    test(`${name} at ${path}: ${lang} text, buttons, and no raw error shown`, () => {
      globalThis.__errorTestPath = path;
      const t = ERROR_PAGE[lang];
      const html = renderToStaticMarkup(React.createElement(Comp, { error: RAW, retry: () => {} }));
      assert.ok(html.includes(`<h1>${t.title}</h1>`));
      assert.ok(html.includes(t.lead));
      assert.ok(html.includes(`>${t.retry}</button>`));
      assert.ok(html.includes(`href="${lang === "en" ? "/en" : "/"}"`) && html.includes(`>${t.home}</a>`));
      assert.ok(!SECRET.test(html), "raw error text must not be on the page");
      const other = ERROR_PAGE[lang === "en" ? "th" : "en"];
      assert.ok(!html.includes(other.title) && !html.includes(other.retry), "no text of the other language");
      if (name === "global-error.tsx") {
        assert.ok(html.startsWith(`<html lang="${lang}"`) && html.includes("<body>"), "has its own html and body");
        assert.ok(html.includes('data-stand-in="nav"') && html.includes('data-stand-in="footer"'), "keeps the header and the footer");
      }
    });
  }

  test(`${name}: the Try again button calls retry() once`, () => {
    globalThis.__errorTestPath = "/en";
    let n = 0;
    const b = retryButton(Comp, { error: RAW, retry: () => n++ });
    assert.ok(b, "button found");
    b.props.onClick();
    assert.equal(n, 1);
  });
}

test("error texts: same keys in both languages, Thai only in Thai, nothing left empty", () => {
  assert.deepEqual(Object.keys(ERROR_PAGE.th).sort(), Object.keys(ERROR_PAGE.en).sort());
  assert.ok(/[ก-๙]/.test(ERROR_PAGE.th.title) && !/[ก-๙]/.test(ERROR_PAGE.en.title));
  assert.equal(ERROR_PAGE.th.title, "เปิดหน้านี้ไม่สำเร็จ");
  assert.equal(ERROR_PAGE.th.retry, "ลองใหม่");
  assert.equal(ERROR_PAGE.th.home, "กลับหน้าแรก");
  assert.equal(ERROR_PAGE.en.title, "This page did not load");
  assert.equal(ERROR_PAGE.en.retry, "Try again");
  assert.equal(ERROR_PAGE.en.home, "Back to home");
  for (const v of [...Object.values(ERROR_PAGE.th), ...Object.values(ERROR_PAGE.en)]) assert.ok(v.trim().length > 3);
});

test("the two error files never print error.message or error.digest", () => {
  for (const f of ["app/[lang]/error.tsx", "app/global-error.tsx"]) {
    const src = readFileSync(new URL(f, root), "utf8");
    assert.ok(!/error\.(message|digest|stack)/.test(src), f);
  }
});

test.after(() => rmSync(work, { recursive: true, force: true }));
