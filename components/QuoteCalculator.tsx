"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { parseSavedSelection } from "@/lib/blocks";
import { BUNDLE_GROUPS, ITEMS, MAX_SEATS, SUMMARY_STORAGE_KEY, normalizeSeats, priceText, quoteTotal, type Total } from "@/lib/content";
import type { Dict, Lang } from "@/lib/i18n";
import { localePath } from "@/lib/i18n/path";

export default function QuoteCalculator({ lang, t, openLabel }: { lang: Lang; t: Dict["bundles"]; openLabel: string }) {
  const [ids, setIds] = useState<string[]>([]);
  const [seats, setSeats] = useState(1);
  // ข้อความในช่อง: พิมพ์ลบให้ว่างได้ · ราคาคิดจาก seats ที่ถูกจำกัดแล้วเสมอ · ออกจากช่องแล้วค่อยปรับเป็น 1–MAX_SEATS
  const [seatsText, setSeatsText] = useState("1");
  // กลับมาจากใบสรุป: อ่านรายการที่เก็บไว้ (sessionStorage ตัวเดิม) · ตรวจค่าก่อนใช้ · ไม่มีค่า = ว่างเหมือนเดิม
  useEffect(() => {
    try {
      const saved = parseSavedSelection(JSON.parse(sessionStorage.getItem(SUMMARY_STORAGE_KEY) ?? "null"), ITEMS.map((i) => i.id), MAX_SEATS);
      if (saved) {
        setIds(saved.ids);
        setSeats(saved.seats);
        setSeatsText(String(saved.seats));
      }
    } catch {
      /* ค่าเสีย = ใช้ค่าว่าง */
    }
  }, []);
  const total = quoteTotal(ids, seats);
  const amount = (v: Total) => priceText({ min: v.min, max: v.max, plus: v.plus });

  return (
    <div className="calc card">
      <h2>{t.calc.title}</h2>
      <div className="calc-list">
        {BUNDLE_GROUPS.map((g) => (
          <fieldset key={g.group}>
            <legend>{t.groups[g.group as keyof typeof t.groups].title}</legend>
            {g.items.map((i) => (
              <label key={i.id}>
                <input
                  type="checkbox"
                  checked={ids.includes(i.id)}
                  onChange={(e) => setIds(e.target.checked ? [...ids, i.id] : ids.filter((x) => x !== i.id))}
                />
                <span>{t.items[i.id]}</span>
                <b>
                  {priceText(i)} {t.unit[i.unit]}
                </b>
              </label>
            ))}
          </fieldset>
        ))}
      </div>
      {ids.includes("3") && (
        <div className="field calc-seats">
          <label htmlFor="seats">{t.calc.seats}</label>
          <input id="seats" type="number" inputMode="numeric" min={1} max={MAX_SEATS} value={seatsText}
            onChange={(e) => {
              setSeatsText(e.target.value);
              setSeats(Number(e.target.value));
            }}
            onBlur={() => {
              const n = normalizeSeats(seatsText);
              setSeats(n);
              setSeatsText(String(n));
            }}
          />
        </div>
      )}
      <div className="calc-total" role="status">
        {!ids.length && <p className="muted">{t.calc.empty}</p>}
        {total.once.max > 0 && (
          <p>
            <span>{t.calc.once}</span>
            <b>
              {amount(total.once)} {t.unit.once}
            </b>
          </p>
        )}
        {total.month.max > 0 && (
          <p>
            <span>{t.calc.month}</span>
            <b>
              {amount(total.month)} {t.unit.month}
            </b>
          </p>
        )}
        {total.credit > 0 && (
          <p className="muted">
            {t.calc.credit}: {total.credit.toLocaleString("en-US")} {t.unit.once}
          </p>
        )}
        <p className="muted">{t.note}</p>
      </div>
      {ids.length > 0 && (
        <Link
          className="btn btn-ghost"
          href={localePath(lang, "/summary")}
          prefetch={false}
          // เก็บรายการไว้ในเครื่อง (sessionStorage) ไม่ใส่ใน URL
          onClick={() => sessionStorage.setItem(SUMMARY_STORAGE_KEY, JSON.stringify({ ids, seats: total.seats }))}
        >
          {openLabel}
        </Link>
      )}
      {ids.length > 0 && (
        <Link className="btn btn-primary" href={localePath(lang, `/?quote=${ids.join(",")}&seats=${total.seats}#contact`)}>
          {t.calc.fill}
        </Link>
      )}
    </div>
  );
}
