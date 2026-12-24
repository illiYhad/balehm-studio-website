import type { MetadataRoute } from "next";
import { PACKAGE_PAGES, WORK_DETAILS } from "@/lib/content";
import { workDetails } from "@/lib/work";
import { localePath } from "@/lib/i18n";
import { SITE_URL } from "@/lib/site-config";

const PAGES: { path: string; changeFrequency: "weekly" | "monthly" | "yearly"; priority: number }[] = [
  { path: "/", changeFrequency: "weekly", priority: 1 },
  { path: "/packages", changeFrequency: "monthly", priority: 0.9 },
  ...PACKAGE_PAGES.map((p) => ({ path: `/packages/${p.slug}`, changeFrequency: "monthly" as const, priority: 0.7 })),
  { path: "/contact", changeFrequency: "monthly", priority: 0.7 },
  { path: "/templates", changeFrequency: "monthly", priority: 0.8 },
  { path: "/work", changeFrequency: "monthly", priority: 0.8 },
  // หน้ารายละเอียดผลงานจริงเท่านั้น (ตัวอย่างสำหรับตอนพัฒนาไม่อยู่ในนี้)
  ...Object.keys(workDetails(WORK_DETAILS, null)).map((slug) => ({ path: `/work/${slug}`, changeFrequency: "monthly" as const, priority: 0.6 })),
  { path: "/privacy", changeFrequency: "yearly", priority: 0.3 },
  // /terms ใส่เข้า sitemap ได้เมื่อหน้าเป็นข้อความจริงและเอา noindex ออกแล้ว
];

export default function sitemap(): MetadataRoute.Sitemap {
  // ทั้ง 2 ภาษา · hreflang ชี้หากัน · x-default = ไทย
  return PAGES.flatMap((p) => {
    const languages = { th: `${SITE_URL}${p.path}`, en: `${SITE_URL}${localePath("en", p.path)}`, "x-default": `${SITE_URL}${p.path}` };
    return (["th", "en"] as const).map((lang) => ({
      url: `${SITE_URL}${localePath(lang, p.path)}`,
      // ไม่ใส่ lastModified: เวลา build ไม่ใช่วันที่แก้เนื้อหา · ใส่ได้เมื่อมีวันที่แก้เนื้อหาจริงต่อหน้า
      changeFrequency: p.changeFrequency,
      priority: lang === "th" ? p.priority : p.priority * 0.9,
      alternates: { languages },
    }));
  });
}
