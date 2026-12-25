"use client";

import { MessageCircle, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { Dict } from "@/lib/i18n";
import { LINE_URL, PHONE, PHONE_TEL, hasValue } from "@/lib/site-config";

/**
 * ปุ่มลอย LINE/โทร — ค่าใน site-config ว่าง = ไม่แสดงปุ่มนั้น
 * เดสก์ท็อป: สองปุ่มเรียงกันเหมือนเดิม · มือถือ (900px ลงไป): ซ่อนในจอแรก ขึ้นเมื่อเลื่อนพ้นจอแรก เป็นปุ่มเดียวที่กดแล้วแยกเป็น LINE กับโทร
 * ไม่มี JavaScript: มือถือไม่แสดงปุ่ม (ผู้ใช้ติดต่อได้จากหน้าติดต่อและท้ายหน้า) · เดสก์ท็อปยังเห็นสองปุ่ม
 */
export function FloatButtons({ t }: { t: Dict }) {
  const line = hasValue(LINE_URL);
  const phone = hasValue(PHONE);
  const root = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const [ready, setReady] = useState(false);
  const [shown, setShown] = useState(false);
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

  useEffect(() => {
    if (!shown) setOpen(false);
  }, [shown]);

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
    <div className="float" ref={root} data-ready={ready ? "" : undefined} data-shown={shown ? "" : undefined} data-open={open ? "" : undefined}>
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
