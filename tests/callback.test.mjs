import test from "node:test";
import assert from "node:assert/strict";
import { AGENCY_BUDGET_RANGES, CALLBACK_SOURCES, CONTACT_REPLY_TIME, CONTACT_TOPICS, NEWS_POLICY_READY, PACKAGE_PAGES } from "../lib/content.ts";
import { callbackMessage, validateCallback as validate } from "../lib/callback.ts";
import { CALLBACK_TIMES } from "../lib/content.ts";
import { th } from "../lib/i18n/th.ts";
import { en } from "../lib/i18n/en.ts";

const fd = (o) => { const f = new FormData(); for (const [k, v] of Object.entries(o)) f.set(k, v); return f; };
const ok = { name: "ทดสอบ", contact: "0800000000", topic: "web", source: "contact", callback_time: "morning", consent: "on" };
const m = th.callback;
const allow = { topics: CONTACT_TOPICS, sources: CALLBACK_SOURCES, times: CALLBACK_TIMES, budgets: AGENCY_BUDGET_RANGES.map((b) => b.value), newsReady: NEWS_POLICY_READY };
const validateCallback = (f, mm) => validate(f, mm, allow);

test("a valid callback passes and consent is required", () => {
  assert.equal(validateCallback(fd(ok), m).ok, true);
  const noConsent = { ...ok };
  delete noConsent.consent;
  const r = validateCallback(fd(noConsent), m);
  assert.equal(r.ok, false);
  assert.equal(r.message, m.errors.consent);
});

test("server rejects values outside the allowed lists", () => {
  for (const bad of [{ topic: "x" }, { source: "evil" }, { callback_time: "midnight" }, { budget: "1-2" }, { name: "" }, { contact: "1" }]) {
    assert.equal(validateCallback(fd({ ...ok, ...bad }), m).ok, false, JSON.stringify(bad));
  }
  assert.equal(validateCallback(fd({ ...ok, message: "x".repeat(1701) }), m).ok, false);
});

test("every package page has an allowed source and topic", () => {
  for (const p of PACKAGE_PAGES) assert.ok(CALLBACK_SOURCES.includes(`package-${p.slug}`));
  for (const k of CONTACT_TOPICS) assert.ok(th.callback.topicLabels[k] && en.callback.topicLabels[k], k);
});

test("news consent is ignored when the policy is not ready, and the message stays within 2000", () => {
  const r = validate(fd({ ...ok, news: "on", message: "x".repeat(1700) }), m, { ...allow, newsReady: false });
  assert.equal(r.ok, true);
  assert.equal(r.value.newsConsent, false);
  const msg = callbackMessage(r.value);
  assert.ok(msg.length <= 2000, String(msg.length));
  assert.match(msg, /source=contact; topic=web; callback_time=morning; budget=-; news_consent=no/);
});

test("news box is on now that /privacy has the policy: not ticked sends and records no, ticked records yes", () => {
  assert.equal(NEWS_POLICY_READY, true);
  const off = validateCallback(fd(ok), m);
  assert.equal(off.ok, true);
  assert.equal(off.value.newsConsent, false);
  assert.match(callbackMessage(off.value), /news_consent=no/);
  const on = validateCallback(fd({ ...ok, news: "on" }), m);
  assert.equal(on.ok, true);
  assert.equal(on.value.newsConsent, true);
  assert.match(callbackMessage(on.value), /news_consent=yes/);
});

test("consent text links to the privacy page in both languages", () => {
  assert.equal(th.callback.privacyLink, "อ่านนโยบายความเป็นส่วนตัว");
  assert.equal(en.callback.privacyLink, "Read the privacy policy");
});

test("empty optional data stays hidden (reply time, budget ranges)", () => {
  assert.equal(CONTACT_REPLY_TIME.th, "");
  assert.equal(CONTACT_REPLY_TIME.en, "");
  assert.equal(AGENCY_BUDGET_RANGES.length, 0);
});

test("TH and EN callback dictionaries have the same keys", () => {
  const keys = (o) => Object.keys(o).sort().join(",");
  assert.equal(keys(th.callback), keys(en.callback));
  assert.equal(keys(th.callback.errors), keys(en.callback.errors));
  assert.equal(keys(th.callback.timeLabels), keys(en.callback.timeLabels));
  assert.equal(keys(th.contactPage), keys(en.contactPage));
});

test("footer links to /contact in both languages, before the privacy link", async () => {
  const { readFileSync } = await import("node:fs");
  assert.equal(th.footer.contact, "ติดต่อ");
  assert.equal(en.footer.contact, "Contact");
  const src = readFileSync(new URL("../components/Footer.tsx", import.meta.url), "utf8");
  const c = src.indexOf('localePath(lang, "/contact")');
  assert.ok(c > 0, "contact link missing");
  assert.ok(c < src.indexOf('localePath(lang, "/privacy")'), "contact must come before privacy");
  assert.ok(src.includes("{t.footer.contact}"));
});
