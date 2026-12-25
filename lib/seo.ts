// JSON-LD (K-BTS-SEO.1) · ฟังก์ชันล้วน ไม่ import จากที่อื่น (node --test โหลดไฟล์นี้ตรง ๆ)
// ข้อมูลทุกตัวมาจากพารามิเตอร์ที่ผู้เรียกอ่านจาก lib/content.ts / lib/i18n · ไม่ใส่ rating / review / ที่อยู่

type Json = string | number | boolean | null | Json[] | { [k: string]: Json | undefined };

/** ข้อความสำหรับใส่ใน <script type="application/ld+json"> · escape `<` (กันปิดแท็ก) และตัวคั่นบรรทัด Unicode */
export function jsonLdText(data: Json): string {
  return JSON.stringify(data).replace(/</g, "\\u003c").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");
}

export type OrgInput = { name: string; url: string; logo: string; telephone?: string; lineUrl?: string; description: string };

export function organizationLd(o: OrgInput, withContext = true): Json {
  return {
    ...(withContext ? { "@context": "https://schema.org" } : {}),
    "@type": "Organization",
    "@id": `${o.url}/#organization`,
    name: o.name,
    url: o.url,
    logo: o.logo,
    description: o.description,
    ...(o.telephone ? { contactPoint: { "@type": "ContactPoint", telephone: o.telephone, contactType: "sales" } } : {}),
    ...(o.lineUrl ? { sameAs: [o.lineUrl] } : {}),
  };
}

export function websiteLd(o: { name: string; url: string; inLanguage: string }, withContext = true): Json {
  return {
    ...(withContext ? { "@context": "https://schema.org" } : {}),
    "@type": "WebSite",
    "@id": `${o.url}/#website`,
    name: o.name,
    url: o.url,
    inLanguage: o.inLanguage,
    publisher: { "@id": `${o.url}/#organization` },
  };
}

export type OfferInput = { name: string; min: number; max: number; plus: boolean };
export function offerLd(o: OfferInput): Json {
  const base = { "@type": "Offer", name: o.name, priceCurrency: "THB" };
  if (o.max > o.min && !o.plus) {
    return { ...base, priceSpecification: { "@type": "PriceSpecification", minPrice: o.min, maxPrice: o.max, priceCurrency: "THB" } };
  }
  // "45,000+" = ราคาเริ่มต้นเท่านั้น (ตรงกับที่แสดงบนหน้า)
  return { ...base, price: o.min };
}

export function serviceLd(o: { name: string; description: string; url: string; orgUrl: string; offers: OfferInput[] }, withContext = true): Json {
  return {
    ...(withContext ? { "@context": "https://schema.org" } : {}),
    "@type": "Service",
    name: o.name,
    description: o.description,
    url: o.url,
    provider: { "@id": `${o.orgUrl}/#organization` },
    ...(o.offers.length ? { offers: o.offers.map(offerLd) } : {}),
  };
}

export function breadcrumbLd(items: { name: string; url: string }[]): Json {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: it.url })),
  };
}
