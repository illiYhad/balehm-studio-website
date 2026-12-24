// ผู้ช่วยหาคำตอบ (K-BTS-REF.3) · ฟังก์ชันล้วน ทำงานในเครื่องผู้ใช้ · ไม่มี fetch / ไม่ส่งข้อความออก / ไม่ต่อ AI
// (ไฟล์นี้ห้าม import ค่าจากที่อื่นด้วย alias เพราะ node --test ต้องโหลดได้ตรง ๆ)

export type HelperEntry = {
  slug: string;
  title: string;
  keywords: string[];
  prices: string[];
  duration: string;
  care: string;
  lead: string;
  href: string;
};
export type HelperIntents = { price: string[]; duration: string[]; care: string[] };
export type HelperFact = "price" | "duration" | "care" | "summary";
export type HelperResult = { kind: "none" } | { kind: "answer"; fact: HelperFact; entries: HelperEntry[] };

const has = (s: string, words: string[]) => words.some((w) => w.trim() !== "" && s.includes(w.trim().toLowerCase()));

/** ค้นจากข้อมูลแพ็กเกจที่ส่งเข้ามาเท่านั้น · ไม่เจอ = none (ไม่เดา) */
export function findAnswer(query: string, entries: HelperEntry[], intents: HelperIntents): HelperResult {
  const s = query.trim().toLowerCase();
  if (s.length < 2) return { kind: "none" };
  const hit = entries.filter((e) => has(s, e.keywords));
  const fact = (["price", "duration", "care"] as const).find((f) => has(s, intents[f]));
  if (hit.length) return { kind: "answer", fact: fact ?? "summary", entries: hit };
  if (fact) return { kind: "answer", fact, entries };
  return { kind: "none" };
}

export type BuildInput<I> = {
  slugs: readonly { slug: string; group: string }[];
  groups: readonly { group: string; items: I[] }[];
  priceText: (i: I) => string;
  unitText: (i: I) => string;
  itemName: (i: I) => string;
  pages: Record<string, { title: string; lead: string }>;
  durations: Record<string, string>;
  careDays: Record<string, number | null>;
  careTemplate: string;
  keywords: Record<string, string[]>;
  hrefOf: (slug: string) => string;
};

/** ราคาทุกบรรทัดมาจาก priceText ตัวเดียวกับหน้า /packages (ไม่พิมพ์ตัวเลขเอง) */
export function buildHelperEntries<I>(x: BuildInput<I>): HelperEntry[] {
  return x.slugs.map(({ slug, group }) => {
    const g = x.groups.find((k) => k.group === group);
    const days = x.careDays[slug];
    return {
      slug,
      title: x.pages[slug].title,
      keywords: [x.pages[slug].title, slug.replace(/-/g, " "), ...(x.keywords[slug] ?? [])],
      prices: (g?.items ?? []).map((i) => `${x.itemName(i)}: ${x.priceText(i)} ${x.unitText(i)}`.trim()),
      duration: x.durations[slug] ?? "",
      care: typeof days === "number" ? x.careTemplate.replace("{n}", String(days)) : "",
      lead: x.pages[slug].lead,
      href: x.hrefOf(slug),
    };
  });
}
