// บล็อกข้อมูลรอพี่หยัด (K-BTS-REF.5) · ฟังก์ชันล้วน ไม่ import จากที่อื่น (node --test โหลดไฟล์นี้ตรง ๆ)
// ว่าง = ไม่แสดงอะไรเลย · รอบสัมมนาที่เลยวันปิดรับ (เวลาไทย) ถูกกรองออก

export type L = { th: string; en: string };
export type SeminarRound = {
  id: string;
  /** YYYY-MM-DD */
  date: string;
  /** เช่น 09:00–16:00 */
  time: string;
  place: L;
  /** ลิงก์แผนที่ (ว่างได้) */
  mapUrl: string;
  /** จำนวนที่นั่ง (0 = ไม่แสดง) */
  seats: number;
  /** YYYY-MM-DD · วันสุดท้ายที่ยังรับสมัคร (นับรวมวันนั้น) */
  closeDate: string;
};
export type AreaInfo = { areas: L[]; travel: L[] };
export type PaymentInfo = { methods: L[]; invoice: L[] };

const YMD = /^\d{4}-\d{2}-\d{2}$/;

/** วันที่ปัจจุบันเป็น YYYY-MM-DD ตามเวลาไทย */
export function bangkokToday(now: Date): string {
  const p = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Bangkok", year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
  return p;
}

/** รอบที่ยังเปิดรับ: closeDate >= วันนี้ · วันที่ผิดรูปแบบ = ไม่แสดง · เรียงตามวันจัด */
export function openRounds(rounds: readonly SeminarRound[], todayYmd: string): SeminarRound[] {
  return rounds
    .filter((r) => YMD.test(r.closeDate) && YMD.test(r.date) && r.closeDate >= todayYmd)
    .slice()
    .sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
}

export const hasArea = (a: AreaInfo | undefined): a is AreaInfo => !!a && (a.areas.length > 0 || a.travel.length > 0);
export const hasPayment = (p: PaymentInfo) => p.methods.length > 0 || p.invoice.length > 0;

/** ลิงก์แผนที่ต้องเป็น https เท่านั้น */
export const safeMapUrl = (u: string) => /^https:\/\//i.test(u.trim());

/** อ่านรายการที่เก็บจากใบสรุป (sessionStorage) กลับมาใส่ตัวคำนวณ · ตรวจแบบเดียวกันทั้ง 2 ที่ */
export function parseSavedSelection(raw: unknown, validIds: readonly string[], maxSeats: number): { ids: string[]; seats: number } | null {
  if (!raw || typeof raw !== "object" || !Array.isArray((raw as { ids?: unknown }).ids)) return null;
  const r = raw as { ids: unknown[]; seats?: unknown };
  const ids = [...new Set(r.ids.filter((x): x is string => typeof x === "string" && validIds.includes(x)))];
  if (!ids.length) return null;
  const seats = Math.min(maxSeats, Math.max(1, Math.floor(Number(r.seats)) || 1));
  return { ids, seats };
}
