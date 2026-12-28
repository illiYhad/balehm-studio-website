"use client";

import { startTransition, useActionState, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { submitInquiry } from "@/app/actions";
import { BUNDLE_GROUPS, ITEMS, PACKAGE_OPTIONS, PORTFOLIO, TEMPLATES, quoteTotal } from "@/lib/content";
import type { Dict, Lang } from "@/lib/i18n";
import { localePath } from "@/lib/i18n/path";
import type { InquiryState } from "@/lib/inquiry";
import { LINE_URL, hasValue } from "@/lib/site-config";
import { newRequestId } from "@/lib/webhook";

export function InquiryForm({ lang, t }: { lang: Lang; t: Dict }) {
  const [state, action, pending] = useActionState<InquiryState, FormData>(submitInquiry, null);
  // รหัสคำขอ 1 รหัสต่อการกรอก 1 ครั้ง: กดส่งซ้ำใช้รหัสเดิม (ชีตไม่เพิ่มแถว) · เปลี่ยนเมื่อแก้ข้อมูลหรือส่งสำเร็จ · สุ่มหลัง hydrate เพื่อไม่ให้ HTML ฝั่งเซิร์ฟเวอร์ไม่ตรง
  const [requestId, setRequestId] = useState("");
  useEffect(() => setRequestId(newRequestId()), []);
  // ช่องเป็นแบบไม่คุมค่า (เบราว์เซอร์เติมให้ก่อนเว็บพร้อมได้) และไม่ใช้ action บนฟอร์ม: React 19 ล้างฟอร์มทุกครั้งที่ action จบ แม้ผลไม่สำเร็จ
  // ส่งด้วย onSubmit แทน ค่าที่กรอกจึงอยู่ครบ · ล้างเองเฉพาะตอนส่งสำเร็จ · ก่อน hydrate ล็อกปุ่มส่ง (กันส่งแบบ native ที่ข้อมูลหลุดลง URL)
  const formRef = useRef<HTMLFormElement>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  useEffect(() => {
    if (state?.ok) {
      formRef.current?.reset();
      setRequestId(newRequestId());
    }
  }, [state]);
  // /templates → "เลือกแบบนี้" ส่ง ?template=T01 มา
  const params = useSearchParams();
  const templateParam = params.get("template");
  // /packages → "ขอใบเสนอราคา" ส่ง ?quote=1a,3&seats=2 มา · รับเฉพาะรหัสที่มีจริง
  const seats = quoteTotal([], Number(params.get("seats"))).seats;
  const quoted = (params.get("quote") ?? "")
    .split(",")
    .flatMap((id) => {
      const group = BUNDLE_GROUPS.find((g) => g.group === id);
      if (group) return [t.bundles.groups[group.group as keyof typeof t.bundles.groups].title];
      if (!ITEMS.some((i) => i.id === id)) return [];
      return [id === "3" ? `${t.bundles.items[id]} (${seats} ${t.bundles.seatsWord})` : t.bundles.items[id]];
    });
  // /work → "อยากได้แบบนี้" ส่ง ?work=<slug> มา · รับเฉพาะ slug ที่มีจริง · เติมชื่อผลงาน (ข้อมูลสาธารณะ) ลงข้อความ
  const workIdx = PORTFOLIO.findIndex((w) => w.slug === params.get("work"));
  const workLine = workIdx >= 0 ? `${t.work.prefill} ${t.work.items[workIdx].name}` : "";
  const prefill = [quoted.length ? `${t.bundles.prefill} ${quoted.join(", ")}` : "", workLine].filter(Boolean).join("\n");
  const picked = TEMPLATES.find((tp) => tp.code === templateParam);
  const f = t.form;

  return (
    <form
      ref={formRef}
      className="form card"
      method="post"
      onChange={() => setRequestId(newRequestId())}
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        startTransition(() => action(fd));
      }}
    >
      {/* ภาษาของข้อความตอบกลับ · ไม่บันทึกลงตาราง */}
      <input type="hidden" name="lang" value={lang} />
      <input type="hidden" name="request_id" value={requestId} />
      <div className="field">
        <label htmlFor="f-name">{f.name}</label>
        <input id="f-name" name="name" placeholder={f.namePh} required maxLength={60} autoComplete="name" />
      </div>
      <div className="field">
        <label htmlFor="f-contact">{f.contact}</label>
        <input id="f-contact" name="contact" placeholder={f.contactPh} required maxLength={100} />
      </div>
      <div className="field">
        <label htmlFor="f-business">{f.business}</label>
        <input id="f-business" name="business" placeholder={f.businessPh} maxLength={100} />
      </div>
      <div className="field">
        <label htmlFor="f-package">{f.package}</label>
        {/* value = PACKAGE_OPTIONS เดิม (server เช็ค) · ป้ายแปลตามภาษา */}
        <select id="f-package" name="package" key={prefill} defaultValue={prefill ? PACKAGE_OPTIONS[PACKAGE_OPTIONS.length - 1] : PACKAGE_OPTIONS[0]}>
          {PACKAGE_OPTIONS.map((p, i) => (
            <option key={p} value={p}>
              {f.packageLabels[i] ?? p}
            </option>
          ))}
        </select>
      </div>
      <input type="hidden" name="template" value={picked?.code ?? ""} />
      {picked && (
        <p className="picked">
          {f.picked}{" "}
          <b>
            {picked.code} · {picked.name}
          </b>
        </p>
      )}
      <div className="field">
        <label htmlFor="f-message">{f.message}</label>
        <textarea id="f-message" key={prefill} defaultValue={prefill} name="message" placeholder={f.messagePh} maxLength={2000} />
      </div>
      <div className="hp" aria-hidden="true">
        <label htmlFor="f-website">{f.honeypot}</label>
        <input id="f-website" name="website" tabIndex={-1} autoComplete="off" />
      </div>
      {/* กล่องประกาศผลอยู่ใน DOM ตลอด (aria-live) เพื่อให้โปรแกรมอ่านจอประกาศเมื่อข้อความเข้ามา */}
      <div id="f-result" role="status" aria-live="polite" className={state ? `notice ${state.ok ? "ok" : "warn"}` : undefined}>
        {state && (
          <>
            <span>{state.message}</span>
            {state.fallback && hasValue(LINE_URL) && (
              <a className="btn btn-primary" href={LINE_URL} target="_blank" rel="noopener">
                {f.lineFallback}
              </a>
            )}
          </>
        )}
      </div>
      <button className="btn btn-primary" type="submit" disabled={pending || !ready} aria-describedby="f-result">
        {pending ? f.sending : f.submit}
      </button>
      {/* แท็บใหม่: ข้อมูลที่กรอกในฟอร์มไม่หาย */}
      <p className="form-policy">
        <a href={localePath(lang, "/privacy")} target="_blank" rel="noopener" className="check-link">
          {t.callback.privacyLink}
        </a>
      </p>
    </form>
  );
}
