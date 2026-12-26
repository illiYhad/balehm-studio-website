import { BUNDLE_GROUPS, PACKAGE_PAGES } from "@/lib/content";
import { localePath, type Dict, type Lang } from "@/lib/i18n";
import { breadcrumbLd, serviceLd } from "@/lib/seo";
import { BRAND, SITE_URL } from "@/lib/site-config";

const abs = (lang: Lang, path: string) => `${SITE_URL}${localePath(lang, path)}`;

/** Service ของหน้ารายละเอียดแพ็กเกจ · ชื่อ/คำอธิบาย/ราคาตรงกับที่แสดงบนหน้า (ข้อมูลจาก content + i18n เท่านั้น) */
export function packageServiceLd(lang: Lang, t: Dict["bundles"], slug: string, withContext = true) {
  const meta = PACKAGE_PAGES.find((p) => p.slug === slug);
  const group = BUNDLE_GROUPS.find((g) => g.group === meta?.group);
  if (!meta || !group) return null;
  const page = t.detail.pages[slug];
  return serviceLd(
    {
      name: page.title,
      description: page.lead,
      url: abs(lang, `/packages/${slug}`),
      orgUrl: SITE_URL,
      offers: group.items.map((i) => ({ name: t.items[i.id], min: i.min, max: i.max ?? i.min, plus: !!i.plus })),
    },
    withContext,
  );
}

/** หน้า /packages: Service ครบ 6 แพ็กเกจใน @graph เดียว */
export function packagesGraphLd(lang: Lang, t: Dict["bundles"]) {
  return { "@context": "https://schema.org", "@graph": PACKAGE_PAGES.map((p) => packageServiceLd(lang, t, p.slug, false)).filter((x) => x !== null) };
}

/** BreadcrumbList: หน้าแรก → ... · path "/" = หน้าแรก */
export function crumbs(lang: Lang, items: { name: string; path: string }[]) {
  return breadcrumbLd([{ name: BRAND, url: abs(lang, "/") }, ...items.map((i) => ({ name: i.name, url: abs(lang, i.path) }))]);
}
