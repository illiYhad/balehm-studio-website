import type { Metadata } from "next";
import { alternatesFor, localePath, type Lang } from "@/lib/i18n";
import { SITE_URL } from "@/lib/site-config";

/** metadata ครบชุด (title · description · alternates · openGraph · twitter) · ส่วนที่เหลือ (ภาพ ภาษา) สืบจาก layout
 *  openGraph ระดับหน้าแทนที่ของ layout ทั้งก้อน จึงต้องใส่ฟิลด์ร่วมซ้ำ */
export function pageMeta(o: { lang: Lang; path: string; title: string; description: string; ogLocale: string; noindex?: boolean }): Metadata {
  const shareTitle = `${o.title} · Balehm Tech Studio`;
  const images = [{ url: "/pkg/pkg-buildday.png", width: 1600, height: 900, alt: o.title }];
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
