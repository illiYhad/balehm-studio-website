"use client";

import { useEffect, useState } from "react";
import { bangkokToday, openRounds, safeMapUrl, type SeminarRound } from "@/lib/blocks";
import type { Dict, Lang } from "@/lib/i18n";

/** รอบสัมมนา · กรองตามวันที่ไทยในเบราว์เซอร์หลังโหลด → รอบที่เลยวันปิดรับหายเองโดยไม่ต้อง deploy ใหม่
 *  ตอน build/SSR ใช้ buildDay (วันที่ build) ตัวเดียวกับสถานะเริ่มต้นของฝั่งเบราว์เซอร์ จึงไม่มี hydration ไม่ตรงกัน */
export function SeminarRounds({ lang, t, rounds, buildDay }: { lang: Lang; t: Dict["bundles"]["detail"]; rounds: SeminarRound[]; buildDay: string }) {
  const [today, setToday] = useState(buildDay);
  useEffect(() => setToday(bangkokToday(new Date())), []);
  const list = openRounds(rounds, today);
  if (!list.length) return null;
  const b = t.blocks;
  const fmt = (ymd: string) =>
    new Intl.DateTimeFormat(lang === "th" ? "th-TH" : "en-GB", { timeZone: "UTC", day: "numeric", month: "long", year: "numeric" }).format(new Date(`${ymd}T00:00:00Z`));
  return (
    <section className="card detail-block" data-block="rounds">
      <h2>{b.roundsTitle}</h2>
      <ul className="rounds">
        {list.map((r) => (
          <li key={r.id}>
            <b>{fmt(r.date)}</b> · {r.time}
            <span className="muted"> · {r.place[lang]}</span>
            {r.seats > 0 && <span className="muted"> · {b.seats.replace("{n}", String(r.seats))}</span>}
            <span className="muted"> · {b.closes.replace("{date}", fmt(r.closeDate))}</span>
            {safeMapUrl(r.mapUrl) && (
              <>
                {" · "}
                <a href={r.mapUrl} target="_blank" rel="noopener noreferrer">
                  {b.map}
                </a>
              </>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
