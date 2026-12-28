import { en } from "./en";
import { localePath } from "./path";
import { th, type Dict } from "./th";

export type { Dict };
export { localePath };
export const LANGS = ["th", "en"] as const;
export type Lang = (typeof LANGS)[number];

export const isLang = (v: string): v is Lang => (LANGS as readonly string[]).includes(v);
export const getDict = (lang: Lang): Dict => (lang === "en" ? en : th);

/** metadata.alternates สำหรับ path ไทย (เช่น "/templates") · x-default = ไทย */
export function alternatesFor(lang: Lang, path: string) {
  return {
    canonical: localePath(lang, path),
    languages: { th: path, en: localePath("en", path), "x-default": path },
  };
}
