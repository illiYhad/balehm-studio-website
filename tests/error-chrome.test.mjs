import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { ERROR_CHROME } from "../lib/i18n/error-page.ts";
import { th } from "../lib/i18n/th.ts";
import { en } from "../lib/i18n/en.ts";

const root = new URL("../", import.meta.url);

test("global-error menu and footer texts stay equal to the main dictionaries", () => {
  assert.deepEqual(ERROR_CHROME.th, { nav: th.nav, footer: th.footer });
  assert.deepEqual(ERROR_CHROME.en, { nav: en.nav, footer: en.footer });
});

test("files that ship with every page do not import the full dictionaries", () => {
  for (const f of ["app/global-error.tsx", "components/Nav.tsx", "components/Footer.tsx", "components/nav-items.ts", "components/InquiryForm.tsx", "components/WorkGrid.tsx"]) {
    const src = readFileSync(new URL(f, root), "utf8");
    assert.ok(!/^import \{[^}]*\} from "@\/lib\/i18n";$/m.test(src), f);
  }
});
