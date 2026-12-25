"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { findAnswer, type HelperEntry, type HelperIntents, type HelperResult } from "@/lib/helper";
import type { Dict } from "@/lib/i18n";
import { LINE_URL, hasValue } from "@/lib/site-config";

/**
 * "ช่วยหาคำตอบ" — ค้นจากข้อมูลแพ็กเกจที่หน้าส่งมาให้ ในเครื่องผู้ใช้เท่านั้น
 * ไม่มี fetch / ไม่ส่งข้อความออก / ไม่เก็บ / ไม่ต่อ AI · เปิดเป็นแผงในหน้า (ไม่ลอย จึงไม่บังปุ่ม LINE/โทร) · Esc ปิดแล้วโฟกัสกลับปุ่มเปิด
 */
export function AnswerHelper({ t, entries, intents }: { t: Dict["bundles"]["helper"]; entries: HelperEntry[]; intents: HelperIntents }) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [result, setResult] = useState<HelperResult | null>(null);
  const opener = useRef<HTMLButtonElement>(null);

  const close = () => {
    setOpen(false);
    opener.current?.focus();
  };
  const row = (label: string, value: string) => (
    <div>
      <dt>{label}</dt>
      <dd>{value || t.dash}</dd>
    </div>
  );

  return (
    <section className="helper" onKeyDown={(e) => open && e.key === "Escape" && close()}>
      <button ref={opener} type="button" className="btn btn-ghost" aria-expanded={open} aria-controls="helper-panel" onClick={() => (open ? close() : setOpen(true))}>
        {t.open}
      </button>
      {open && (
        <div id="helper-panel" className="card helper-panel" role="group" aria-label={t.title}>
          <h2>{t.title}</h2>
          <p className="muted">{t.warn}</p>
          <p className="helper-label">{t.topics}</p>
          <div className="helper-topics">
            {entries.map((e) => (
              <button key={e.slug} type="button" className="chip" onClick={() => setResult({ kind: "answer", fact: "summary", entries: [e] })}>
                {e.title}
              </button>
            ))}
          </div>
          <form
            className="helper-form"
            onSubmit={(ev) => {
              ev.preventDefault();
              setResult(findAnswer(q, entries, intents));
            }}
          >
            <label htmlFor="helper-q">{t.label}</label>
            <div className="helper-row">
              <input id="helper-q" value={q} maxLength={80} placeholder={t.placeholder} autoComplete="off" onChange={(e) => setQ(e.target.value)} />
              <button type="submit" className="btn btn-primary">
                {t.submit}
              </button>
            </div>
          </form>
          <div className="helper-result" role="status" aria-live="polite">
            {result?.kind === "none" && (
              <div className="notice warn">
                <span>{t.notFound}</span>
                {hasValue(LINE_URL) && (
                  <a className="btn btn-primary" href={LINE_URL} target="_blank" rel="noopener">
                    {t.line}
                  </a>
                )}
              </div>
            )}
            {result?.kind === "answer" &&
              result.entries.map((e) => (
                <div className="card" key={e.slug}>
                  <h3>{e.title}</h3>
                  <dl>
                    {(result.fact === "summary" || result.fact === "price") && row(t.priceLabel, e.prices.join(" · "))}
                    {(result.fact === "summary" || result.fact === "duration") && row(t.durationLabel, e.duration)}
                    {(result.fact === "summary" || result.fact === "care") && row(t.careLabel, e.care)}
                  </dl>
                  {result.fact === "summary" && <p className="muted">{e.lead}</p>}
                  <Link href={e.href} prefetch={false}>{t.view}</Link>
                </div>
              ))}
          </div>
          <button type="button" className="btn btn-ghost" onClick={close}>
            {t.close}
          </button>
        </div>
      )}
    </section>
  );
}
