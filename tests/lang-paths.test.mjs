import assert from "node:assert/strict";
import { test } from "node:test";
import { langPaths } from "../components/lang-paths.ts";

test("ลิงก์ TH/EN ไม่มี /th ค้าง", () => {
  const cases = [
    ["/", "/", "/en"],
    ["/th", "/", "/en"],
    ["/th/", "/", "/en"],
    ["/th/templates", "/templates", "/en/templates"],
    ["/en", "/", "/en"],
    ["/en/templates", "/templates", "/en/templates"],
    ["/templates", "/templates", "/en/templates"],
    ["/thanks", "/thanks", "/en/thanks"],
    [null, "/", "/en"],
  ];
  for (const [path, th, en] of cases) assert.deepEqual(langPaths(path), { th, en }, String(path));
});
