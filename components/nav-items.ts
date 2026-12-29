import type { Dict, Lang } from "@/lib/i18n";
import { localePath } from "@/lib/i18n/path";

/** รายการเมนูหลัก · แหล่งเดียวของเมนูจอกว้าง (Nav) และแถบเลื่อนบนมือถือ (MenuBar) */
const MENU = ["services", "pricing", "work", "templates", "faq"] as const;
/** รายการที่มีหน้าของตัวเอง: ไฮไลต์เมื่ออยู่หน้านั้น (รายการอื่นเป็นลิงก์ไปส่วนในหน้าแรก) */
const OWN_PAGE: Partial<Record<(typeof MENU)[number], string>> = { work: "/work", templates: "/templates" };

export type NavItem = { key: string; href: string; label: string; page?: string };

export function navItems(lang: Lang, t: Pick<Dict, "nav">): NavItem[] {
  return [
    { key: "packages", href: localePath(lang, "/packages"), label: t.nav.menu.packages, page: "/packages" },
    ...MENU.map((m) => ({ key: m, href: localePath(lang, `/#${m}`), label: t.nav.menu[m], page: OWN_PAGE[m] })),
  ];
}
