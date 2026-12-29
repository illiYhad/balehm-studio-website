import type { Metadata } from "next";
import { alternatesFor, localePath, type Lang } from "@/lib/i18n";
import { SITE_URL } from "@/lib/site-config";

/** metadata ครบชุด (title · description · alternates · openGraph · twitter) · ส่วนที่เหลือ (ภาพ ภาษา) สืบจาก layout
 *  openGraph ระดับหน้าแทนที่ของ layout ทั้งก้อน จึงต้องใส่ฟิลด์ร่วมซ้ำ */
/** ภาพแชร์กลางของสตูดิโอ 1200×630 (public/og/studio-1200x630.png · ทำจาก public/balehm-icon-dark-1024.png ด้วย scripts/make-og-image.mjs)
 *  ไม่ใช้ภาพแพ็กเกจ (pkg/*) เป็นภาพแชร์จนกว่าพี่หยัดจะได้ดู */
export const OG_IMAGE = { url: "/og/studio-1200x630.png", width: 1200, height: 630, alt: "Balehm Tech Studio" };

export function pageMeta(o: { lang: Lang; path: string; title: string; description: string; ogLocale: string; noindex?: boolean }): Metadata {
  const shareTitle = `${o.title} · Balehm Tech Studio`;
  const images = [OG_IMAGE];
  return {
    title: o.title,
    description: o.description,
    alternates: alternatesFor(o.lang, o.path),
    ...(o.noindex ? { robots: { index: false, follow: true } } : {}),
    openGraph: {
      type: "website",
      locale: o.ogLocale,
      alternateLocale: [o.lang === "en" ? "th_TH" : "en_US"],
      url: `${SITE_URL}${localePath(o.lang, o.path)}`,
      siteName: "Balehm Tech Studio",
      title: shareTitle,
      description: o.description,
      images,
    },
    twitter: { card: "summary_large_image", title: shareTitle, description: o.description, images },
  };
}
