// ข้อมูลที่ใช้ร่วมทุกภาษา: ตัวเลข ราคา รหัส URL รูป ไอคอน · ข้อความอยู่ใน lib/i18n/{th,en}.ts (ลำดับต้องตรงกัน)

import type { AreaInfo, PaymentInfo, SeminarRound } from "./blocks";
import type { WorkDetail } from "./work";

export const SERVICES = [{ icon: "Building2" }, { icon: "House" }, { icon: "Trophy" }, { icon: "LayoutDashboard" }];

export const PACKAGES = [
  { key: "starter", amount: "11,250", hot: false },
  { key: "business", amount: "26,250", hot: true },
  { key: "system", amount: "45,000", hot: false },
] as const;

export type PackageKey = (typeof PACKAGES)[number]["key"];

/** ค่าใน select ของฟอร์ม (ตรงกับ design) — server ตรวจว่าอยู่ในรายการนี้ · ป้ายแสดงผลแปลได้ แต่ value ต้องคงเดิม */
export const PACKAGE_OPTIONS = ["Starter 11,250", "Business 26,250", "System 45,000+", "ยังไม่แน่ใจ"] as const;

/** status "closed" = ลิงก์เปิดไม่ได้แล้ว จึงไม่ทำเป็นลิงก์ */
export type WorkStatus = "live" | "demo" | "prototype" | "closed" | "internal" | "legacy";
/** ไม่มีลิงก์ออก: ปิดเว็บแล้ว / ใช้ภายใน */
export const NO_LINK_STATUS: WorkStatus[] = ["closed", "internal"];
export type WorkType = "property" | "event" | "business" | "platform";

export const PORTFOLIO: { slug: string; img: string; url: string; type: WorkType; status: WorkStatus }[] = [
  { slug: "aiko", img: "/pf/aiko.jpg", url: "https://www.muuhouserealestase465.com", type: "property", status: "live" },
  { slug: "pattaya", img: "/pf/pattaya.jpg", url: "https://pattaya.balehmstudio.com", type: "event", status: "closed" },
  { slug: "praksa", img: "/pf/praksa.jpg", url: "https://praksa-esports-2026.vercel.app", type: "event", status: "closed" },
  { slug: "boonsai", img: "/pf/boonsai.jpg", url: "https://boonsai-apartment.vercel.app", type: "business", status: "live" },
  { slug: "luminary", img: "/pf/luminary.jpg", url: "https://luminary-global.vercel.app", type: "business", status: "live" },
  { slug: "zodiac", img: "/pf/zodiac.jpg", url: "https://www.zodiacleaguetournaments.com", type: "platform", status: "live" },
];

/** หน้ารายละเอียดผลงาน (K-BTS-WORK.1) · คีย์ = slug ใน PORTFOLIO · ว่าง = การ์ดลิงก์ไปเว็บเดิมเหมือนเดิม
 *  เนื้อหาจริงรอพี่หยัดเลือก · ห้ามเขียนโจทย์/ผลลัพธ์/ตัวเลขของลูกค้าเอง */
export const WORK_DETAILS: Record<string, WorkDetail> = {};

export const TRUST = [
  { icon: "Globe", num: String(PORTFOLIO.filter((w) => w.status === "live").length) },
  { icon: "ShieldCheck", num: "100%" },
  { icon: "Rocket", num: "7" },
  { icon: "Bot", num: "3" },
];

export type Template = {
  code: string;
  name: string;
  demo: string;
  img?: string;
};

export const TEMPLATES: Template[] = [
  { code: "T01", name: "TailNext", demo: "https://preview.themewagon.com/tailnext/", img: "/tpl/tailnext.jpg" },
  { code: "T02", name: "Play", demo: "https://play.demo.nextjstemplates.com" },
  { code: "T03", name: "Massively", demo: "https://html5up.net/uploads/demos/massively/", img: "/tpl/massively.jpg" },
  { code: "T04", name: "Grayscale", demo: "https://startbootstrap.com/previews/grayscale" },
  { code: "T05", name: "Next.js Portfolio", demo: "https://react-portfolio-template.netlify.app/", img: "/tpl/portfolio.jpg" },
  { code: "T06", name: "Portfolio Starter Kit", demo: "https://portfolio-blog-starter.vercel.app" },
  { code: "T07", name: "Agency", demo: "https://startbootstrap.com/previews/agency", img: "/tpl/agency.jpg" },
  { code: "T08", name: "Stellar", demo: "https://html5up.net/uploads/demos/stellar/", img: "/tpl/stellar.jpg" },
  { code: "T09", name: "Dimension", demo: "https://html5up.net/uploads/demos/dimension/", img: "/tpl/dimension.jpg" },
  { code: "T10", name: "Clean Blog", demo: "https://startbootstrap.com/previews/clean-blog", img: "/tpl/clean_blog.jpg" },
  { code: "T11", name: "Blog Starter Kit", demo: "https://next-blog-starter.vercel.app/" },
  { code: "T12", name: "TailAdmin", demo: "https://nextjs-demo.tailadmin.com/", img: "/tpl/tailadmin.jpg" },
];

/** ลำดับ 8 ตัวบนหน้าแรก ตาม design */
export const HOME_TEMPLATES = ["T01", "T03", "T08", "T09", "T07", "T05", "T10", "T12"].map(
  (c) => TEMPLATES.find((t) => t.code === c)!,
);

// ราคาแพ็กเกจรวม (ตาราง PACKAGES_v3) + สูตรรวมยอด
export type Unit = "once" | "month" | "person";
export type Item = { id: string; min: number; max?: number; plus?: boolean; unit: Unit; poc?: boolean; tier?: boolean; split?: { once: number; month: number; monthMax: number } };

export const BUNDLE_GROUPS: { group: string; img: string; imgEn?: string; items: Item[] }[] = [
  { group: "buildDay", img: "/pkg/pkg-buildday.png", items: [{ id: "1a", min: 29000, unit: "once" }, { id: "1b", min: 40250, unit: "once" }] },
  { group: "ceoClass", img: "/pkg/pkg-ceoclass.png", items: [{ id: "2a", min: 39000, unit: "once" }, { id: "2b", min: 94000, unit: "once", poc: true }] },
  { group: "seminar", img: "/pkg/pkg-seminar.png", items: [{ id: "3", min: 9900, unit: "person" }] },
  {
    group: "agency",
    img: "/pkg/pkg-agency.png",
    imgEn: "/pkg/pkg-agency_en.png",
    items: [{ id: "4a", min: 19000, unit: "month" }, { id: "4b", min: 25000, unit: "month" }, { id: "4c", min: 44000, max: 94000, unit: "month" }],
  },
  {
    group: "protocol",
    img: "/pkg/pkg-protocol.png",
    items: [
      { id: "5a", min: 55000, unit: "once", poc: true },
      { id: "5b", min: 180000, max: 350000, unit: "once", tier: true },
      { id: "5c", min: 450000, max: 850000, unit: "once", tier: true },
      { id: "5d", min: 25000, max: 75000, unit: "month" },
    ],
  },
  {
    group: "web",
    img: "/pkg/pkg-web.png",
    imgEn: "/pkg/pkg-web_en.png",
    items: [
      { id: "6a-starter", min: 11250, unit: "once" },
      { id: "6a-business", min: 26250, unit: "once" },
      { id: "6a-system", min: 45000, plus: true, unit: "once" },
      { id: "6b", min: 40250, unit: "once" },
      // ตารางแสดงยอดรวมเดือนแรก · ตัวคำนวณแยก เว็บ Business + Build Day Plus (ครั้งเดียว) กับ Monthly care (รายเดือน)
      { id: "6c", min: 80250, max: 130250, unit: "once", split: { once: 55250, month: 25000, monthMax: 75000 } },
      { id: "6d", min: 100000, plus: true, unit: "once", poc: true },
    ],
  },
];

export const ITEMS: Item[] = BUNDLE_GROUPS.flatMap((g) => g.items);
export const POC_CREDIT = 55000;
/** ข้อความที่มี {poc} → ใส่ยอด POC จาก POC_CREDIT (แก้ราคาที่เดียว) */
export const fillPoc = (s: string) => s.replace(/\{poc\}/g, POC_CREDIT.toLocaleString("en-US"));
export const MAX_SEATS = 100;

const fmt = (n: number) => n.toLocaleString("en-US");
export const priceText = (p: { min: number; max?: number; plus?: boolean }) =>
  `${p.max && p.max !== p.min ? `${fmt(p.min)}–${fmt(p.max)}` : fmt(p.min)}${p.plus ? "+" : ""}`;

/** ช่องจำนวนที่นั่งตอนออกจากช่อง: ว่าง/0/ไม่ใช่ตัวเลข = 1 · เกิน MAX_SEATS = MAX_SEATS · ทศนิยมปัดลง */
export const normalizeSeats = (raw: string | number) => Math.min(MAX_SEATS, Math.max(1, Math.floor(Number(raw)) || 1));

export type Total = { min: number; max: number; plus: boolean };

/** รวมแยกจ่ายครั้งเดียว/รายเดือน · POC หักครั้งเดียวเมื่อต่อ Tier 1/2 */
export function quoteTotal(ids: string[], seats = 1) {
  const chosen = ITEMS.filter((i) => ids.includes(i.id));
  const n = Math.min(MAX_SEATS, Math.max(1, Math.floor(seats) || 1));
  const sum = (list: Item[]): Total =>
    list.reduce<Total>(
      (t, i) => {
        const q = i.unit === "person" ? n : 1;
        return { min: t.min + i.min * q, max: t.max + (i.max ?? i.min) * q, plus: t.plus || !!i.plus };
      },
      { min: 0, max: 0, plus: false },
    );
  const parts: Item[] = chosen.flatMap((i) =>
    i.split
      ? [
          { id: i.id, min: i.split.once, unit: "once" },
          { id: i.id, min: i.split.month, max: i.split.monthMax, unit: "month" },
        ]
      : [i],
  );
  const once = sum(parts.filter((i) => i.unit !== "month"));
  const credit = chosen.some((i) => i.poc) && chosen.some((i) => i.tier) ? POC_CREDIT : 0;
  return { once: { ...once, min: once.min - credit, max: once.max - credit }, month: sum(parts.filter((i) => i.unit === "month")), credit, seats: n };
}

// หน้ารายละเอียดต่อแพ็กเกจ: slug ใน URL ↔ กลุ่มในตารางราคา (ราคาอ่านจาก BUNDLE_GROUPS ที่เดียวกับตัวคำนวณ)
export const PACKAGE_PAGES = [
  { slug: "build-day", group: "buildDay" },
  { slug: "ceo-class", group: "ceoClass" },
  { slug: "seminar", group: "seminar" },
  { slug: "agency", group: "agency" },
  { slug: "protocol", group: "protocol" },
  { slug: "web-ai", group: "web" },
] as const;

export type PackageSlug = (typeof PACKAGE_PAGES)[number]["slug"];
export const packagePage = (slug: string) => PACKAGE_PAGES.find((p) => p.slug === slug);

/** ข้อมูลที่รอพี่หยัด: ว่าง = หน้าไม่แสดงหัวข้อนั้นเลย · ใส่ข้อมูลที่นี่ที่เดียว (ข้อความ 2 ภาษาในตัว) */
export type L = { th: string; en: string };
export type DetailExtra = {
  schedule: { time: string; text: L }[];
  prepare: L[];
  area: L[];
  faq: { q: L; a: L }[];
  takeaway: L[];
};
export const EMPTY_EXTRA: DetailExtra = { schedule: [], prepare: [], area: [], faq: [], takeaway: [] };
export const PACKAGE_EXTRA: Record<PackageSlug, DetailExtra> = {
  "build-day": EMPTY_EXTRA,
  "ceo-class": EMPTY_EXTRA,
  seminar: EMPTY_EXTRA,
  agency: EMPTY_EXTRA,
  protocol: EMPTY_EXTRA,
  "web-ai": EMPTY_EXTRA,
};
export const EXTRA_KEYS = ["schedule", "prepare", "area", "faq", "takeaway"] as const;
export type ExtraKey = (typeof EXTRA_KEYS)[number];
/** หัวข้อที่มีข้อมูลจริง (ว่าง = ซ่อน) */
export const visibleExtras = (extra: DetailExtra): ExtraKey[] => EXTRA_KEYS.filter((k) => extra[k].length > 0);

// ---- บล็อกรอบสัมมนา / พื้นที่บริการ / วิธีชำระ (K-BTS-REF.5) · ค่าจริงว่างทั้งหมด รอข้อมูลพี่หยัด · ว่าง = ไม่แสดงอะไรเลย ----
/** รอบสัมมนา (หน้า seminar) · รอบที่เลยวันปิดรับตามเวลาไทยหายเอง */
export const SEMINAR_ROUNDS: SeminarRound[] = [];
/** พื้นที่บริการและค่าเดินทางต่อแพ็กเกจ · แพ็กเกจที่ไม่มีคีย์ = ไม่แสดง */
export const PACKAGE_AREA: Partial<Record<PackageSlug, AreaInfo>> = {};
/** วิธีชำระและใบกำกับภาษี (แสดงท้ายหน้าแพ็กเกจทุกหน้าเมื่อมีข้อมูล) */
export const PAYMENT_INFO: PaymentInfo = { methods: [], invoice: [] };

// ---- ฟอร์มโทรกลับ / หน้า /contact (K-BTS-REF.2) · ค่าที่รอพี่หยัดอยู่ที่นี่ที่เดียว · ว่าง = ไม่แสดง ----
/** หัวข้อที่อยากคุย: 6 แพ็กเกจ (รหัส = group ในตารางราคา) + other */
export const CONTACT_TOPICS = ["buildDay", "ceoClass", "seminar", "agency", "protocol", "web", "other"] as const;
export type ContactTopic = (typeof CONTACT_TOPICS)[number];
export const CALLBACK_TIMES = ["any", "morning", "afternoon", "evening"] as const;
/** เวลาตอบกลับของทีม · ว่าง = ซ่อนบรรทัด (รอข้อมูลจริง) */
export const CONTACT_REPLY_TIME: L = { th: "", en: "" };
/** ช่องรับข่าวสาร: เปิดได้เมื่อหน้า /privacy มีข้อ 6 (ข่าวสาร) ในนโยบาย · ช่องแยกจากช่องยินยอม และไม่ติ๊กไว้ก่อน */
export const NEWS_POLICY_READY = true;
/** ช่วงงบของ brief agency · ว่าง = ซ่อนช่อง · value ต้องไม่ซ้ำ */
export const AGENCY_BUDGET_RANGES: { value: string; th: string; en: string }[] = [];
/** ที่มาของฟอร์ม (ฝั่งเซิร์ฟเวอร์รับเฉพาะรายการนี้) */
export const CALLBACK_SOURCES: string[] = ["home", "contact", ...PACKAGE_PAGES.map((p) => `package-${p.slug}`)];

// ---- ตารางเทียบ + ผู้ช่วยหาคำตอบ (K-BTS-REF.3) ----
/** จำนวนวันดูแลหลังส่งมอบ (ตัวเลขจากข้อมูลแพ็กเกจ v2) · null = ไม่มีตัวเลข → แสดงขีด */
export const PACKAGE_CARE_DAYS: Record<PackageSlug, number | null> = {
  "build-day": 30,
  "ceo-class": 60,
  seminar: 30,
  agency: null,
  protocol: null,
  "web-ai": null,
};

// ---- ใบสรุปราคาที่พิมพ์ได้ (K-BTS-REF.4) · ค่าที่รอข้อมูลพี่หยัด/ผู้ทำบัญชี อยู่ที่นี่ที่เดียว ----
/** สตูดิโอจด VAT หรือไม่: "unknown" (ยังไม่ระบุ) / "no" = ไม่แสดง VAT และหัก ณ ที่จ่ายเลย · "yes" = แสดงตามกติกา */
export const VAT_REGISTERED: "unknown" | "yes" | "no" = "no";
/** VAT 7% ใช้ถึง 30 ก.ย. 2570 (= 2027-09-30) · หลังวันนี้ไม่คิดจนกว่าจะแก้ค่านี้ */
export const VAT = { rate: 0.07, validUntil: "2027-09-30" };
/** หัก ณ ที่จ่ายค่าบริการ 3% เมื่อยอดก่อน VAT ต่อครั้งตั้งแต่ 1,000 บาท (อัตราในเอกสารต้นทางยังรอผู้ทำบัญชียืนยัน → แสดงเป็น "ประมาณการ" เสมอ) */
export const WITHHOLDING = { rate: 0.03, threshold: 1000 };
/** รายการดูแลโฆษณา: อัตราหักอาจเป็น 2% จึงไม่คำนวณรวม ให้ผู้ทำบัญชียืนยัน */
export const AD_MANAGEMENT_ID = "4b";
export const SUMMARY_STORAGE_KEY = "bts-summary-v1";
