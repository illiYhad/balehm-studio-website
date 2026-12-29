"use client";

import { startTransition, useActionState, useEffect, useState } from "react";
import { submitCallback } from "@/app/actions";
import { AGENCY_BUDGET_RANGES, CALLBACK_TIMES, CONTACT_TOPICS, NEWS_POLICY_READY } from "@/lib/content";
import type { Dict, Lang } from "@/lib/i18n";
import { localePath } from "@/lib/i18n/path";
import type { InquiryState } from "@/lib/inquiry";
import { LINE_URL, hasValue } from "@/lib/site-config";
import { newRequestId } from "@/lib/webhook";

/** ฟอร์มให้ทีมโทรกลับ · source = ที่มา (ต้องอยู่ใน CALLBACK_SOURCES) · topic = หัวข้อที่ล็อกไว้ล่วงหน้า (ไม่ใส่ = ให้เลือกเอง) · brief = ช่องเล่าโจทย์ (+ ช่วงงบถ้ามีค่าใน content.ts) */
export function CallbackForm({ lang, t, source, topic, brief = false }: { lang: Lang; t: Dict; source: string; topic?: string; brief?: boolean }) {
  // ช่องทุกช่องเป็น controlled: React 19 ล้างฟอร์มทุกครั้งที่ action จบ (รวมส่งไม่สำเร็จ) · เก็บค่าไว้เองแล้วล้างเฉพาะตอนส่งสำเร็จ
  const initial = { name: "", contact: "", topic: topic ?? "", time: "any", message: "", budget: "", consent: false, news: false };
  const [v, setV] = useState(initial);
  // ก่อน hydrate ฟอร์มส่งแบบ native ได้ (ข้อมูลส่วนตัวจะไปอยู่ใน URL) → ล็อกปุ่มส่งจนกว่า JS พร้อม + method="post" กันหลุดลง URL
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  // รหัสคำขอ 1 รหัสต่อการกรอก 1 ครั้ง: กดส่งซ้ำใช้รหัสเดิม (ชีตไม่เพิ่มแถว) · เปลี่ยนเมื่อแก้ข้อมูลหรือส่งสำเร็จ · สุ่มหลัง hydrate
  const [requestId, setRequestId] = useState("");
  useEffect(() => setRequestId(newRequestId()), []);
  const set = <K extends keyof typeof initial>(k: K, val: (typeof initial)[K]) => {
    setV((o) => ({ ...o, [k]: val }));
    setRequestId(newRequestId());
  };
  const [state, action, pending] = useActionState<InquiryState, FormData>(async (prev, fd) => {
    const r = await submitCallback(prev, fd);
    if (r?.ok) {
      setV(initial);
      setRequestId(newRequestId());
    }
    return r;
  }, null);
  const c = t.callback;
  const id = `cb-${source}`;
  return (
    <form
      className="form card callback"
      method="post"
      // ไม่ใช้ action={...} บนฟอร์ม: React 19 รีเซ็ตฟอร์มทุกครั้งที่ action จบ (ติ๊กยินยอม/เวลาที่เลือกหายแม้ส่งไม่สำเร็จ) · ส่งด้วย onSubmit แทน ค่าจึงอยู่ครบ
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        startTransition(() => action(fd));
      }}
    >
      <h2>{c.title}</h2>
      <p className="muted">{c.lead}</p>
      <input type="hidden" name="lang" value={lang} />
      <input type="hidden" name="source" value={source} />
      <input type="hidden" name="request_id" value={requestId} />
      <div className="field">
        <label htmlFor={`${id}-name`}>{c.name}</label>
        <input id={`${id}-name`} name="name" value={v.name} onChange={(e) => set("name", e.target.value)} placeholder={c.namePh} required maxLength={60} autoComplete="name" />
      </div>
      <div className="field">
        <label htmlFor={`${id}-contact`}>{c.contact}</label>
        <input id={`${id}-contact`} name="contact" value={v.contact} onChange={(e) => set("contact", e.target.value)} placeholder={c.contactPh} required minLength={3} maxLength={100} autoComplete="tel" />
      </div>
      {topic ? (
        <input type="hidden" name="topic" value={topic} />
      ) : (
        <div className="field">
          <label htmlFor={`${id}-topic`}>{c.topic}</label>
          <select id={`${id}-topic`} name="topic" value={v.topic} onChange={(e) => set("topic", e.target.value)} required>
            <option value="" disabled>
              {c.topicPh}
            </option>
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
        <select id={`${id}-time`} name="callback_time" value={v.time} onChange={(e) => set("time", e.target.value)}>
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
          <textarea id={`${id}-message`} name="message" value={v.message} onChange={(e) => set("message", e.target.value)} placeholder={c.briefPh} maxLength={1700} />
        </div>
      )}
      {brief && AGENCY_BUDGET_RANGES.length > 0 && (
        <div className="field">
          <label htmlFor={`${id}-budget`}>{c.budget}</label>
          <select id={`${id}-budget`} name="budget" value={v.budget} onChange={(e) => set("budget", e.target.value)}>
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
        <input type="checkbox" name="consent" checked={v.consent} onChange={(e) => set("consent", e.target.checked)} required />
        <span>
          {c.consent}{" "}
          {/* แท็บใหม่: ข้อมูลที่กรอกในฟอร์มไม่หาย */}
          <a href={localePath(lang, "/privacy")} target="_blank" rel="noopener" className="check-link">
            {c.privacyLink}
          </a>
        </span>
      </label>
      {NEWS_POLICY_READY && (
        <label className="check">
          <input type="checkbox" name="news" checked={v.news} onChange={(e) => set("news", e.target.checked)} />
          <span>{c.news}</span>
        </label>
      )}
      <div className="hp" aria-hidden="true">
        <label htmlFor={`${id}-website`}>{c.honeypot}</label>
        <input id={`${id}-website`} name="website" tabIndex={-1} autoComplete="off" />
      </div>
      {/* กล่องประกาศผลอยู่ใน DOM ตลอด (aria-live) เพื่อให้โปรแกรมอ่านจอประกาศเมื่อข้อความเข้ามา */}
      <div id={`${id}-result`} role="status" aria-live="polite" className={state ? `notice ${state.ok ? "ok" : "warn"}` : undefined}>
        {state && (
          <>
            <span>{state.message}</span>
            {state.fallback && hasValue(LINE_URL) && (
              <a className="btn btn-primary" href={LINE_URL} target="_blank" rel="noopener">
                {c.lineFallback}
              </a>
            )}
          </>
        )}
      </div>
      <button className="btn btn-primary" type="submit" disabled={pending || !ready} aria-describedby={`${id}-result`}>
        {pending ? c.sending : c.submit}
      </button>
    </form>
  );
}
