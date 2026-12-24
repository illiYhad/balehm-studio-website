"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AD_MANAGEMENT_ID, ITEMS, MAX_SEATS, SUMMARY_STORAGE_KEY, VAT, VAT_REGISTERED, WITHHOLDING, quoteTotal } from "@/lib/content";
import { localePath, type Dict, type Lang } from "@/lib/i18n";
import { amtText, bangkokYmd, computeSummary, lineItems, vatIsActive, type Amt, type Payer, type PaymentLine } from "@/lib/summary";

type Saved = { ids: string[]; seats: number };
type Billing = { payer: Payer; name: string; taxId: string; address: string };

/** ใบสรุปพิมพ์ได้ · รายการอ่านจาก sessionStorage (ไม่อยู่ใน URL) · ข้อมูลออกบิลอยู่ใน state ของหน้านี้เท่านั้น ไม่ส่ง ไม่เก็บ */
export function SummaryView({ lang, t }: { lang: Lang; t: Dict }) {
  const s = t.summary;
  const [saved, setSaved] = useState<Saved | null | undefined>(undefined);
  const [today, setToday] = useState<Date | null>(null);
  const [bill, setBill] = useState<Billing>({ payer: "company", name: "", taxId: "", address: "" });

  useEffect(() => {
    let v: Saved | null = null;
    try {
      const raw = JSON.parse(sessionStorage.getItem(SUMMARY_STORAGE_KEY) ?? "null");
      if (raw && Array.isArray(raw.ids)) {
        const ids = (raw.ids as unknown[]).filter((x): x is string => typeof x === "string" && ITEMS.some((i) => i.id === x));
        const seats = Math.min(MAX_SEATS, Math.max(1, Math.floor(Number(raw.seats)) || 1));
        if (ids.length) v = { ids, seats };
      }
    } catch {
      v = null;
    }
    setSaved(v);
    setToday(new Date());
  }, []);

  // พื้นขาวตอนพิมพ์ต้องใส่ที่ html (ขอบกระดาษใช้สีของ html) · ถอดคลาสเมื่อออกจากหน้า
  useEffect(() => {
    document.documentElement.classList.add("summary-print");
    return () => document.documentElement.classList.remove("summary-print");
  }, []);

  const back = localePath(lang, "/packages");
  if (saved === undefined || !today) return <div className="page-body"><div className="wrap" /></div>;
  if (!saved) {
    return (
      <div className="page-body">
        <div className="wrap">
          <p>{s.empty}</p>
          <Link className="btn btn-primary" href={back}>
            {s.back}
          </Link>
        </div>
      </div>
    );
  }

  const total = quoteTotal(saved.ids, saved.seats);
  const items = lineItems(ITEMS, saved.ids, total.seats);
  const ymd = bangkokYmd(today);
  const sum = computeSummary({
    once: { min: total.once.min, max: total.once.max, plus: total.once.plus },
    month: { min: total.month.min, max: total.month.max, plus: total.month.plus },
    hasAdMgmt: saved.ids.includes(AD_MANAGEMENT_ID),
    payer: bill.payer,
    vatRegistered: VAT_REGISTERED,
    vatRate: VAT.rate,
    vatActive: vatIsActive(ymd, VAT.validUntil),
    whRate: WITHHOLDING.rate,
    whThreshold: WITHHOLDING.threshold,
  });
  const pct = (r: number) => `${Math.round(r * 1000) / 10}%`;
  const issued = new Intl.DateTimeFormat(lang === "th" ? "th-TH" : "en-GB", { timeZone: "Asia/Bangkok", day: "numeric", month: "long", year: "numeric" }).format(today);
  const amt = (a: Amt) => amtText(a);

  const block = (title: string, kind: "once" | "month", p: PaymentLine | null) => {
    if (!p) return null;
    const rows = items.filter((l) => l.kind === kind);
    return (
      <div className="sum-block">
        <h2>{title}</h2>
        <table>
          <tbody>
            {rows.map((l) => (
              <tr key={`${l.id}-${l.kind}`}>
                <td>
                  {t.bundles.items[l.id]}
                  {l.qty > 1 && ` × ${l.qty} ${s.seatsWord}`}
                </td>
                <td className="num">
                  {amt({ min: l.min, max: l.max, plus: l.plus })} {s.unit[kind]}
                </td>
              </tr>
            ))}
            {kind === "once" && total.credit > 0 && (
              <tr>
                <td>{s.credit}</td>
                <td className="num">− {total.credit.toLocaleString("en-US")} {s.unit.once}</td>
              </tr>
            )}
            <tr className="strong">
              <td>{VAT_REGISTERED === "yes" ? s.beforeVat : kind === "once" ? s.totalOnce : s.totalMonth}</td>
              <td className="num">
                {amt(p.base)} {s.unit[kind]}
              </td>
            </tr>
            {p.vat && (
              <tr>
                <td>{s.vatLine.replace("{rate}", pct(VAT.rate))}</td>
                <td className="num">
                  {amt(p.vat)} {s.unit[kind]}
                </td>
              </tr>
            )}
            {p.total && (
              <tr>
                <td>{s.total}</td>
                <td className="num">
                  {amt(p.total)} {s.unit[kind]}
                </td>
              </tr>
            )}
            {p.withholding.kind === "calc" && (
              <tr>
                <td>{s.whLine.replace("{rate}", pct(WITHHOLDING.rate))}</td>
                <td className="num">
                  − {amt(p.withholding.amt)} {s.unit[kind]}
                </td>
              </tr>
            )}
            {p.withholding.kind === "confirm" && (
              <tr>
                <td colSpan={2}>{s.whConfirm}</td>
              </tr>
            )}
            {p.net && (
              <tr className="strong">
                <td>{s.net}</td>
                <td className="num">
                  {amt(p.net)} {s.unit[kind]}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    );
  };

  const billingShown = bill.name || bill.taxId || bill.address;
  return (
    <div className="page-body">
      <div className="wrap">
        <div className="sum-actions no-print">
          <Link className="btn btn-ghost" href={back}>
            {s.back}
          </Link>
          <button type="button" className="btn btn-primary" onClick={() => window.print()}>
            {s.print}
          </button>
        </div>
        <div className="sum-grid">
          <article className="summary-sheet">
            <header>
              <h1>{s.title}</h1>
              <p className="sum-flag">{s.notOfficial}</p>
              <p>
                {s.issued}: {issued}
              </p>
            </header>
            {billingShown && (
              <div className="sum-block">
                <h2>{s.billTo}</h2>
                {bill.name && <p>{bill.name}</p>}
                {bill.taxId && (
                  <p>
                    {s.taxId}: {bill.taxId}
                  </p>
                )}
                {bill.address && <p className="pre">{bill.address}</p>}
              </div>
            )}
            {block(s.onceTitle, "once", sum.once)}
            {block(s.monthTitle, "month", sum.month)}
            {sum.vatExpired && <p className="sum-flag">{s.vatExpired}</p>}
            <ul className="sum-notes">
              {s.notes.map((n) => (
                <li key={n}>{n}</li>
              ))}
            </ul>
          </article>
          <aside className="card sum-billing no-print">
            <h2>{s.billingTitle}</h2>
            <p className="muted">{s.billingLocal}</p>
            {VAT_REGISTERED === "yes" && (
              <div className="field">
                <label htmlFor="sum-payer">{s.payer}</label>
                <select id="sum-payer" value={bill.payer} onChange={(e) => setBill({ ...bill, payer: e.target.value as Payer })}>
                  <option value="person">{s.person}</option>
                  <option value="company">{s.company}</option>
                </select>
              </div>
            )}
            <div className="field">
              <label htmlFor="sum-name">{s.name}</label>
              <input id="sum-name" value={bill.name} maxLength={120} autoComplete="off" onChange={(e) => setBill({ ...bill, name: e.target.value })} />
            </div>
            <div className="field">
              <label htmlFor="sum-tax">{s.taxId}</label>
              <input id="sum-tax" value={bill.taxId} maxLength={20} autoComplete="off" inputMode="numeric" onChange={(e) => setBill({ ...bill, taxId: e.target.value })} />
            </div>
            <div className="field">
              <label htmlFor="sum-addr">{s.address}</label>
              <textarea id="sum-addr" value={bill.address} maxLength={300} autoComplete="off" onChange={(e) => setBill({ ...bill, address: e.target.value })} />
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
