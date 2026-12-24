"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { langPaths } from "@/components/lang-paths";
import type { NavItem } from "@/components/nav-items";

/** แถบเมนูเลื่อนข้างสำหรับจอ ≤ 900px (CSS .menu-bar) · ลิงก์ออกมาจาก HTML ฝั่งเซิร์ฟเวอร์ ไม่มี JavaScript ก็กดได้ */
export function MenuBar({ items }: { items: NavItem[] }) {
  const path = langPaths(usePathname()).th;
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = bar.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // เลื่อนเฉพาะแถบนี้ (ไม่แตะการเลื่อนของหน้า) ให้รายการนั้นอยู่กลางแถบ
    const reveal = (a: HTMLElement, center: boolean) => {
      const left = center ? a.offsetLeft - (el.clientWidth - a.offsetWidth) / 2 : a.offsetLeft < el.scrollLeft + 24 ? a.offsetLeft - 24 : a.offsetLeft + a.offsetWidth > el.scrollLeft + el.clientWidth - 24 ? a.offsetLeft + a.offsetWidth - el.clientWidth + 24 : el.scrollLeft;
      el.scrollTo({ left: Math.max(0, left), behavior: reduce ? "auto" : "smooth" });
    };
    const sync = () => {
      // ขอบจางเมื่อยังเลื่อนต่อได้ · หายเมื่อสุดแถบ
      el.setAttribute("data-overflow", String(el.scrollWidth > el.clientWidth + 1));
      el.setAttribute("data-end", String(el.scrollLeft + el.clientWidth >= el.scrollWidth - 1));
    };
    const cur = el.querySelector<HTMLElement>('[aria-current="page"]');
    if (cur) reveal(cur, true);
    sync();
    const onFocus = (e: FocusEvent) => {
      if (e.target instanceof HTMLElement && e.target.tagName === "A") reveal(e.target, false);
    };
    el.addEventListener("scroll", sync, { passive: true });
    el.addEventListener("focusin", onFocus);
    window.addEventListener("resize", sync);
    return () => {
      el.removeEventListener("scroll", sync);
      el.removeEventListener("focusin", onFocus);
      window.removeEventListener("resize", sync);
    };
  }, [path]);

  return (
    <div className="menu-bar" ref={bar}>
      <ul>
        {items.map((i) => {
          const current = !!i.page && (path === i.page || path.startsWith(`${i.page}/`));
          return (
            <li key={i.key}>
              <Link href={i.href} aria-current={current ? "page" : undefined}>
                {i.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
