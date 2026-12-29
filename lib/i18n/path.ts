import type { Lang } from "./index";

// แยกจาก index.ts เพราะ index ดึงข้อความครบสองภาษา · component ฝั่ง client ให้ import ลิงก์จากไฟล์นี้
/** ลิงก์ภายในตามภาษา: ไทยไม่มี prefix · อังกฤษ /en · path เริ่มด้วย "/" (เช่น "/", "/templates", "/#contact") */
export function localePath(lang: Lang, path: string): string {
  if (lang === "th") return path;
  if (path === "/") return "/en";
  if (path.startsWith("/#")) return `/en${path.slice(1)}`;
  return `/en${path}`;
}
