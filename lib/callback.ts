import type { Dict } from "@/lib/i18n";

export type Callback = {
  name: string;
  contact: string;
  topic: string;
  source: string;
  callbackTime: string;
  newsConsent: boolean;
  message: string | null;
  budget: string | null;
};

/** ข้อความต่อท้ายช่อง message (อ่านได้ด้วยตา) · กันข้อมูลหายก่อนสคริปต์ชีตถูกอัปเดต */
export const CALLBACK_USER_MESSAGE_MAX = 1700;
export function callbackMessage(v: Callback): string {
  const tail = `[callback] source=${v.source}; topic=${v.topic}; callback_time=${v.callbackTime}; budget=${v.budget ?? "-"}; news_consent=${v.newsConsent ? "yes" : "no"}`;
  return v.message ? `${v.message}\n\n${tail}` : tail;
}

export type CallbackAllow = { topics: readonly string[]; sources: readonly string[]; times: readonly string[]; budgets: readonly string[]; newsReady: boolean };

const str = (form: FormData, key: string) => String(form.get(key) ?? "").trim();

export function validateCallback(form: FormData, m: Dict["callback"], allow: CallbackAllow): { ok: true; value: Callback } | { ok: false; message: string } {
  const name = str(form, "name");
  const contact = str(form, "contact");
  const topic = str(form, "topic");
  const source = str(form, "source");
  const time = str(form, "callback_time");
  const message = str(form, "message");
  const budget = str(form, "budget");
  if (name.length < 1 || name.length > 60) return { ok: false, message: m.errors.name };
  if (contact.length < 3 || contact.length > 100) return { ok: false, message: m.errors.contact };
  if (!allow.topics.includes(topic)) return { ok: false, message: m.errors.topic };
  if (!allow.sources.includes(source)) return { ok: false, message: m.errors.source };
  if (!allow.times.includes(time)) return { ok: false, message: m.errors.time };
  if (message.length > CALLBACK_USER_MESSAGE_MAX) return { ok: false, message: m.errors.message };
  if (budget && !allow.budgets.includes(budget)) return { ok: false, message: m.errors.budget };
  // ติ๊กยินยอมบังคับ (ไม่ติ๊กไว้ก่อน) · ช่องรับข่าวนับเฉพาะเมื่อเปิดใช้ใน content.ts
  if (form.get("consent") !== "on") return { ok: false, message: m.errors.consent };
  return {
    ok: true,
    value: {
      name,
      contact,
      topic,
      source,
      callbackTime: time,
      newsConsent: allow.newsReady && form.get("news") === "on",
      message: message || null,
      budget: budget || null,
    },
  };
}
