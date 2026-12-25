// ใบสรุปราคา (K-BTS-REF.4) · ฟังก์ชันคำนวณล้วน · ไม่ import ค่าจากที่อื่น (node --test โหลดไฟล์นี้ตรง ๆ)
// ยอดหักทุกตัวเป็น "ประมาณการ" · อัตรา/วันหมดอายุมาจาก lib/content.ts ผ่านพารามิเตอร์

export type Amt = { min: number; max: number; plus: boolean };
export type Payer = "person" | "company";
export type VatRegistered = "unknown" | "yes" | "no";

export type SummaryInput = {
  once: Amt;
  month: Amt;
  /** ตะกร้ามีรายการดูแลโฆษณา (4b) → ยอดรายเดือนไม่คำนวณหัก ณ ที่จ่ายรวม */
  hasAdMgmt: boolean;
  payer: Payer;
  vatRegistered: VatRegistered;
  vatRate: number;
  /** อัตรา VAT ยังไม่หมดอายุ ณ วันที่ออกใบ */
  vatActive: boolean;
  whRate: number;
  /** หักเมื่อยอดก่อน VAT ต่อครั้งตั้งแต่ค่านี้ขึ้นไป */
  whThreshold: number;
};

export type Withholding = { kind: "none" } | { kind: "calc"; amt: Amt } | { kind: "confirm" };
export type PaymentLine = { base: Amt; vat: Amt | null; total: Amt | null; withholding: Withholding; net: Amt | null };
export type Summary = { once: PaymentLine | null; month: PaymentLine | null; vatExpired: boolean };

/** ปัดที่สตางค์ (คิดเป็นสตางค์จำนวนเต็มก่อน กัน 787.4999 ปัดผิด) */
export const satang = (x: number, rate: number) => Math.round(Math.round(x * 100) * rate) / 100;
const mapAmt = (a: Amt, f: (v: number) => number): Amt => ({ min: f(a.min), max: f(a.max), plus: a.plus });

function line(base: Amt, isMonth: boolean, s: SummaryInput): PaymentLine | null {
  if (base.max <= 0) return null;
  const registered = s.vatRegistered === "yes";
  const vat = registered && s.vatActive ? mapAmt(base, (v) => satang(v, s.vatRate)) : null;
  const total = vat ? { min: base.min + vat.min, max: base.max + vat.max, plus: base.plus } : null;
  let withholding: Withholding = { kind: "none" };
  if (registered && s.payer === "company") {
    withholding =
      isMonth && s.hasAdMgmt
        ? { kind: "confirm" }
        : { kind: "calc", amt: mapAmt(base, (v) => (v >= s.whThreshold ? satang(v, s.whRate) : 0)) };
  }
  const before = total ?? base;
  const net = withholding.kind === "confirm" ? null : withholding.kind === "calc" ? { min: before.min - withholding.amt.min, max: before.max - withholding.amt.max, plus: before.plus } : registered ? before : null;
  return { base, vat, total, withholding, net };
}

export function computeSummary(s: SummaryInput): Summary {
  return {
    once: line(s.once, false, s),
    month: line(s.month, true, s),
    vatExpired: s.vatRegistered === "yes" && !s.vatActive,
  };
}

/** VAT ใช้ได้ถึงวันที่ (YYYY-MM-DD รวมวันนั้น) เทียบกับวันที่ออกใบ (YYYY-MM-DD เวลาไทย) */
export const vatIsActive = (todayYmd: string, validUntilYmd: string) => todayYmd <= validUntilYmd;

/** วันที่เวลาไทย YYYY-MM-DD */
export function bangkokYmd(d: Date): string {
  const p = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Bangkok", year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
  return p;
}

export type LineItem = { id: string; kind: "once" | "month"; qty: number; min: number; max: number; plus: boolean };
type ItemLike = { id: string; min: number; max?: number; plus?: boolean; unit: "once" | "month" | "person"; split?: { once: number; month: number; monthMax: number } };

/** รายการที่เลือก แตกเหมือน quoteTotal (รายการ split แยกครั้งเดียว/รายเดือน · ที่นั่งคูณจำนวน) */
export function lineItems(items: ItemLike[], ids: string[], seats: number): LineItem[] {
  return items
    .filter((i) => ids.includes(i.id))
    .flatMap((i): LineItem[] => {
      if (i.split) {
        return [
          { id: i.id, kind: "once", qty: 1, min: i.split.once, max: i.split.once, plus: false },
          { id: i.id, kind: "month", qty: 1, min: i.split.month, max: i.split.monthMax, plus: false },
        ];
      }
      const q = i.unit === "person" ? seats : 1;
      return [{ id: i.id, kind: i.unit === "month" ? "month" : "once", qty: q, min: i.min * q, max: (i.max ?? i.min) * q, plus: !!i.plus }];
    });
}

const num = (n: number) => n.toLocaleString("en-US", { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 });
/** ช่วงราคาแสดงต่ำสุด–สูงสุด · ราคาที่มี + คง + */
export const amtText = (a: Amt) => (a.min === a.max ? `${num(a.min)}${a.plus ? "+" : ""}` : `${num(a.min)}–${num(a.max)}${a.plus ? "+" : ""}`);
