// K-BTS-SPLIT.1e · run: node --test tests/inquiry-webhook.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const source = readFileSync(new URL("../integrations/apps-script/inquiry-webhook.gs", import.meta.url), "utf8");

function post(body, { lastRow = 1, maxRows = 1000 } = {}) {
  const calls = [];
  const sheet = {
    getLastRow: () => lastRow,
    getMaxRows: () => maxRows,
    insertRowAfter: (r) => calls.push(["insertRowAfter", r]),
    appendRow: () => calls.push(["appendRow"]),
    getRange: (...at) => {
      calls.push(["getRange", ...at]);
      const range = {
        setNumberFormat: (f) => (calls.push(["format", f]), range),
        setValues: (v) => (calls.push(["values", v[0]]), range),
      };
      return range;
    },
  };
  let mail;
  const context = vm.createContext({
    PropertiesService: { getScriptProperties: () => ({ getProperty: () => "s" }) },
    LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock: () => calls.push(["release"]) }) },
    SpreadsheetApp: { getActiveSpreadsheet: () => ({ getSheetByName: () => sheet }), flush: () => calls.push(["flush"]) },
    MailApp: { sendEmail: (m) => (mail = m) },
    Session: { getEffectiveUser: () => ({ getEmail: () => "owner" }) },
    ContentService: { MimeType: { JSON: "json" }, createTextOutput: (t) => ({ setMimeType: () => t }) },
    console,
  });
  vm.runInContext(source, context);
  const reply = context.doPost({ postData: { contents: JSON.stringify({ secret: "s", ...body }) } });
  return { reply: JSON.parse(reply), calls, mail };
}

test("phone starting with 0 is written as plain text, format set before value", () => {
  const { reply, calls, mail } = post({ contact: "0800000000" });
  assert.equal(reply.ok, true);
  assert.deepEqual(calls.map((c) => c[0]), ["getRange", "format", "values", "flush", "release"]);
  assert.deepEqual(calls[0].slice(1), [2, 1, 1, 9]);
  assert.equal(calls[1][1], "@");
  assert.equal(calls[2][1][2], "0800000000");
  assert.match(mail.body, /^contact: 0800000000$/m);
});

test("adds a row when the sheet is full", () => {
  const { calls } = post({ contact: "0800000000" }, { lastRow: 1000, maxRows: 1000 });
  assert.deepEqual(calls[0], ["insertRowAfter", 1000]);
});

test("formula guard still applies", () => {
  const { calls } = post({ name: "=1+1" });
  assert.equal(calls.find((c) => c[0] === "values")[1][1], "'=1+1");
});
