"use client";

import { MessageCircle, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { Dict } from "@/lib/i18n";
import { LINE_URL, PHONE, PHONE_TEL, hasValue } from "@/lib/site-config";

/**
 * ปุ่มลอย LINE/โทร — ค่าใน site-config ว่าง = ไม่แสดงปุ่มนั้น
 * เดสก์ท็อป: สองปุ่มเรียงกันเหมือนเดิม · มือถือ (900px ลงไป): ซ่อนในจอแรก ขึ้นเมื่อเลื่อนพ้นจอแรก เป็นปุ่มเดียวที่กดแล้วแยกเป็น LINE กับโทร
 * ไม่มี JavaScript: มือถือไม่แสดงปุ่ม (ผู้ใช้ติดต่อได้จากหน้าติดต่อและท้ายหน้า) · เดสก์ท็อปยังเห็นสองปุ่ม
 */
/** ของใน main ที่ผู้ใช้ต้องกรอกหรือกด: ช่องกรอก · ปุ่มทุกชนิด · ลิงก์ที่หน้าตาเป็นปุ่ม (.btn) · ลิงก์การ์ดธรรมดาไม่นับ */
const GUARD = '#main input:not([type="hidden"]), #main textarea, #main select, #main button, #main a.btn';

export function FloatButtons({ t }: { t: Dict }) {
  const line = hasValue(LINE_URL);
  const phone = hasValue(PHONE);
  const root = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const [ready, setReady] = useState(false);
  const [shown, setShown] = useState(false);
  const [guard, setGuard] = useState(false);
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const sync = () => setShown(window.scrollY >= window.innerHeight);
    sync();
    setReady(true);
    window.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync);
    return () => {
      window.removeEventListener("scroll", sync);
      window.removeEventListener("resize", sync);
    };
  }, []);

  // มือถือ: ซ่อนปุ่มลอยเมื่อมีช่องกรอก/ปุ่มหลักของหน้าอยู่ในจอ (พ้นแล้วกลับมา)
  useEffect(() => {
    const main = document.getElementById("main");
    if (!main || typeof IntersectionObserver === "undefined") return;
    const inView = new Set<Element>();
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) inView.add(e.target);
        else inView.delete(e.target);
      }
      setGuard(inView.size > 0);
    });
    const watched = new Set<Element>();
    const collect = () => {
      const now = new Set(main.querySelectorAll(GUARD));
      for (const el of now) if (!watched.has(el)) { watched.add(el); io.observe(el); }
      for (const el of [...watched]) if (!now.has(el)) { watched.delete(el); io.unobserve(el); inView.delete(el); }
      setGuard(inView.size > 0);
    };
    collect();
    let raf = 0;
    const mo = new MutationObserver(() => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(collect);
    });
    mo.observe(main, { childList: true, subtree: true });
    return () => {
      cancelAnimationFrame(raf);
      mo.disconnect();
      io.disconnect();
      setGuard(false);
    };
  }, [pathname]);

  const visible = shown && !guard;

  useLayoutEffect(() => {
    if (visible) return;
    setOpen(false);
    // โฟกัสอยู่ในปุ่มลอยตอนมันถูกซ่อน: ย้ายไปที่ช่องกรอก/ปุ่มที่ทำให้ซ่อน (ไม่ให้โฟกัสหลุดไปต้นหน้า)
    if (root.current && root.current.contains(document.activeElement)) {
      const target = Array.from(document.querySelectorAll<HTMLElement>(GUARD)).find((el) => {
        const r = el.getBoundingClientRect();
        return r.bottom > 0 && r.top < window.innerHeight && r.width > 0 && r.height > 0;
      });
      target?.focus({ preventScroll: true });
    }
  }, [visible]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      toggle.current?.focus();
    };
    const onPointer = (e: PointerEvent) => {
      if (root.current && !root.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  if (!line && !phone) return null;
  return (
    <div className="float" ref={root} data-ready={ready ? "" : undefined} data-shown={shown ? "" : undefined} data-guard={guard ? "" : undefined} data-open={open ? "" : undefined}>
      <div className="float-links" id="float-links">
        {line && (
          <a className="btn btn-primary" href={LINE_URL} target="_blank" rel="noopener" aria-label="LINE" onClick={() => setOpen(false)}>
            <span aria-hidden="true">L</span>
          </a>
        )}
        {phone && (
          <a className="btn btn-ghost" href={PHONE_TEL} aria-label={t.float.phone} onClick={() => setOpen(false)}>
            <span aria-hidden="true">☎</span>
          </a>
        )}
      </div>
      <button
        ref={toggle}
        type="button"
        className="btn btn-primary float-toggle"
        aria-label={open ? t.float.close : t.float.open}
        aria-expanded={open}
        aria-controls="float-links"
        onClick={() => setOpen((v) => !v)}
      >
        {open ? <X aria-hidden="true" size={24} /> : <MessageCircle aria-hidden="true" size={24} />}
      </button>
    </div>
  );
}
