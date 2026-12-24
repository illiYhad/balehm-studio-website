"use client";

import { useActionState } from "react";
import { submitCallback } from "@/app/actions";
import { AGENCY_BUDGET_RANGES, CALLBACK_TIMES, CONTACT_TOPICS, NEWS_POLICY_READY } from "@/lib/content";
import type { Dict, Lang } from "@/lib/i18n";
import type { InquiryState } from "@/lib/inquiry";
import { LINE_URL, hasValue } from "@/lib/site-config";

/** ฟอร์มให้ทีมโทรกลับ · source = ที่มา (ต้องอยู่ใน CALLBACK_SOURCES) · topic = หัวข้อที่ล็อกไว้ล่วงหน้า (ไม่ใส่ = ให้เลือกเอง) · brief = ช่องเล่าโจทย์ (+ ช่วงงบถ้ามีค่าใน content.ts) */
export function CallbackForm({ lang, t, source, topic, brief = false }: { lang: Lang; t: Dict; source: string; topic?: string; brief?: boolean }) {
  const [state, action, pending] = useActionState<InquiryState, FormData>(submitCallback, null);
  const c = t.callback;
  const id = `cb-${source}`;
  return (
    <form className="form card callback" action={action}>
      <h2>{c.title}</h2>
      <p className="muted">{c.lead}</p>
      <input type="hidden" name="lang" value={lang} />
      <input type="hidden" name="source" value={source} />
      <div className="field">
        <label htmlFor={`${id}-name`}>{c.name}</label>
        <input id={`${id}-name`} name="name" placeholder={c.namePh} required maxLength={60} autoComplete="name" />
      </div>
      <div className="field">
        <label htmlFor={`${id}-contact`}>{c.contact}</label>
        <input id={`${id}-contact`} name="contact" placeholder={c.contactPh} required minLength={3} maxLength={100} autoComplete="tel" />
      </div>
      {topic ? (
        <input type="hidden" name="topic" value={topic} />
      ) : (
        <div className="field">
          <label htmlFor={`${id}-topic`}>{c.topic}</label>
          <select id={`${id}-topic`} name="topic" defaultValue="" required>
            <option value="" disabled></option>
            {CONTACT_TOPICS.map((k) => (
              <option key={k} value={k}>
                {c.topicLabels[k]}
              </option>
            ))}
          </select>
        </div>
      )}
      <div className="field">
        <label htmlFor={`${id}-time`}>{c.time}</label>
        <select id={`${id}-time`} name="callback_time" defaultValue="any">
          {CALLBACK_TIMES.map((k) => (
            <option key={k} value={k}>
              {c.timeLabels[k]}
            </option>
          ))}
        </select>
      </div>
      {brief && (
        <div className="field">
          <label htmlFor={`${id}-message`}>{c.brief}</label>
          <textarea id={`${id}-message`} name="message" placeholder={c.briefPh} maxLength={1700} />
        </div>
      )}
      {brief && AGENCY_BUDGET_RANGES.length > 0 && (
        <div className="field">
          <label htmlFor={`${id}-budget`}>{c.budget}</label>
          <select id={`${id}-budget`} name="budget" defaultValue="">
            <option value="">{c.budgetNone}</option>
            {AGENCY_BUDGET_RANGES.map((b) => (
              <option key={b.value} value={b.value}>
                {b[lang]}
              </option>
            ))}
          </select>
        </div>
      )}
      <label className="check">
        <input type="checkbox" name="consent" required />
        <span>{c.consent}</span>
      </label>
      {NEWS_POLICY_READY && (
        <label className="check">
          <input type="checkbox" name="news" />
          <span>{c.news}</span>
        </label>
      )}
      <div className="hp" aria-hidden="true">
        <label htmlFor={`${id}-website`}>{c.honeypot}</label>
        <input id={`${id}-website`} name="website" tabIndex={-1} autoComplete="off" />
      </div>
      {state && (
        <div className={`notice ${state.ok ? "ok" : "warn"}`} role="status">
          <span>{state.message}</span>
          {state.fallback && hasValue(LINE_URL) && (
            <a className="btn btn-primary" href={LINE_URL} target="_blank" rel="noopener">
              {c.lineFallback}
            </a>
          )}
        </div>
      )}
      <button className="btn btn-primary" type="submit" disabled={pending}>
        {pending ? c.sending : c.submit}
      </button>
    </form>
  );
}
