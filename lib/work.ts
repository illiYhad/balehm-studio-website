// คลังผลงาน (K-BTS-WORK.1 + REF.6) · ฟังก์ชันล้วน ไม่ import ค่าจากที่อื่น (node --test โหลดไฟล์นี้ตรง ๆ)
// ช่องว่าง = ไม่แสดง · ห้ามเติมเนื้อหาจริงของลูกค้าที่ไม่ได้รับมา

export type L = { th: string; en: string };
/** ข้อมูลหน้ารายละเอียด/การ์ดของผลงาน 1 ชิ้น · slug ตรงกับ PORTFOLIO (ของจริง) หรือเป็นตัวอย่าง (เฉพาะตอนพัฒนา) */
export type WorkDetail = {
  slug: string;
  /** ใช้เฉพาะรายการที่ไม่อยู่ใน PORTFOLIO (ตัวอย่าง) · ของจริงใช้ชื่อจากการ์ดเดิม */
  name?: L;
  /** ภาพหลัก (พาธในเว็บ ขึ้นต้น /) · ว่าง = ใช้ภาพการ์ดเดิม */
  image?: string;
  problem?: L;
  did?: L[];
  /** ผลลัพธ์ สูงสุด 3 ข้อ */
  result?: L[];
  gallery?: string[];
  /** ลิงก์เว็บ (https เท่านั้น) */
  link?: string;
  /** ปุ่มดูโค้ดหรือต้นแบบ (https เท่านั้น) · ว่าง = ซ่อน */
  codeUrl?: string;
  note?: L;
};
export type DetailField = "problem" | "did" | "result" | "gallery" | "link" | "code" | "note";

/** ข้อความผลงานขึ้นเว็บได้ต่อเมื่อมีครบทั้งไทยและอังกฤษ (ภาษาเดียว = ซ่อนทั้งสองภาษา) */
export const hasText = (l?: L): l is L => !!l && l.th.trim() !== "" && l.en.trim() !== "";
export const safeHttps = (u?: string) => !!u && /^https:\/\/[^\s]+$/i.test(u.trim());
export const localImage = (p?: string) => !!p && /^\/[^\s/][^\s]*$/.test(p) && !p.includes("..");

/** ช่องที่มีค่าจริง (เรียงตามลำดับที่แสดง) · ว่าง = ไม่อยู่ในรายการ */
export function visibleFields(d: WorkDetail): DetailField[] {
  const out: DetailField[] = [];
  if (hasText(d.problem)) out.push("problem");
  if ((d.did ?? []).some(hasText)) out.push("did");
  if ((d.result ?? []).some(hasText)) out.push("result");
  if ((d.gallery ?? []).some(localImage)) out.push("gallery");
  if (safeHttps(d.link)) out.push("link");
  if (safeHttps(d.codeUrl)) out.push("code");
  if (hasText(d.note)) out.push("note");
  return out;
}

/** รายละเอียดที่ใช้งานได้ = ของจริง + ตัวอย่าง (ส่ง null เมื่อไม่ใช่โหมดพัฒนา) · ของจริงต้องมีอย่างน้อย 1 ช่อง */
export function workDetails(real: Record<string, WorkDetail>, sample: WorkDetail | null): Record<string, WorkDetail> {
  const out: Record<string, WorkDetail> = {};
  for (const [k, d] of Object.entries(real)) if (d.slug === k && visibleFields(d).length > 0) out[k] = d;
  if (sample) out[sample.slug] = sample;
  return out;
}

/** ค้นหาในหน้าผลงาน: ชื่อ + คำอธิบาย ไม่สนตัวพิมพ์ · ว่าง = ตรงทุกอัน */
export function matchesQuery(q: string, ...fields: string[]): boolean {
  const s = q.trim().toLowerCase();
  if (!s) return true;
  return fields.some((f) => f.toLowerCase().includes(s));
}
