/**
 * path ของหน้าเดียวกันในอีกภาษา · ตัด prefix /en และ /th ก่อนเสมอ
 * (ตอน render ฝั่ง server usePathname() ได้ path ที่ middleware rewrite แล้ว เช่น /th/templates)
 */
export function langPaths(pathname: string | null): { th: string; en: string } {
  const th = (pathname || "/").replace(/^\/(en|th)(?=\/|$)/, "") || "/";
  return { th, en: th === "/" ? "/en" : `/en${th}` };
}
