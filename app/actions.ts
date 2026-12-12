"use server";

import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { getDict, isLang } from "@/lib/i18n";
import { validateInquiry, type InquiryState } from "@/lib/inquiry";

async function clientIpHash(): Promise<string> {
  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
  // เก็บแค่แฮช ไม่เก็บ IP ดิบ (PDPA · สูตรเดียวกับ Aiko)
  return createHash("sha256").update(`bts:${ip}`).digest("hex").slice(0, 32);
}

/** ไม่ export: ไฟล์ "use server" ทุกฟังก์ชันที่ export เรียกจากเบราว์เซอร์ได้ · ส่งข้อมูลฟอร์มไป Apps Script · ผลสำเร็จตัดสินจาก JSON ok === true เท่านั้น (ไม่ใช่ res.ok) · HTML/พัง/หมดเวลา = false */
async function postInquiry(url: string, payload: Record<string, unknown>, timeoutMs = 10000): Promise<boolean> {
  try {
    // Apps Script ตอบ POST ด้วย 302 ไป googleusercontent → fetch ตาม redirect เอง
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      redirect: "follow",
      cache: "no-store",
      signal: AbortSignal.timeout(timeoutMs),
    });
    // เช็กก่อน res.json(): หน้า error ของ Google เป็น HTML ต้องตกเป็น FAIL ไม่ throw
    if (!res.ok || !(res.headers.get("content-type") ?? "").includes("application/json")) return false;
    const data: unknown = await res.json().catch(() => null);
    return typeof data === "object" && data !== null && (data as { ok?: unknown }).ok === true;
  } catch {
    return false;
  }
}

/**
 * ฟอร์มขอใบเสนอราคา (K-BTS-SPLIT.1) — มี INQUIRY_WEBHOOK_URL + INQUIRY_WEBHOOK_SECRET → ส่งไป Apps Script เขียนลง Google Sheet
 * (integrations/apps-script/) · ไม่มี env → ไม่ error แจ้งให้ทัก LINE แทน · เลิกใช้ตาราง Supabase inquiries แล้ว (docs/legacy/)
 */
export async function submitInquiry(_prev: InquiryState, form: FormData): Promise<InquiryState> {
  // ภาษาของข้อความตอบกลับเท่านั้น (hidden lang) · ไม่บันทึกลงชีต
  const lang = String(form.get("lang") ?? "");
  const m = getDict(isLang(lang) ? lang : "th").inquiry;
  const OK = m.ok;
  const FAIL = m.fail;
  const CLOSED = m.closed;

  // กับดักบอท: ช่องซ่อนที่คนจริงไม่เห็น
  if (String(form.get("website") ?? "") !== "") return { ok: true, message: OK };

  const parsed = validateInquiry(form, m);
  if (!parsed.ok) return { ok: false, message: parsed.message };

  const url = process.env.INQUIRY_WEBHOOK_URL?.trim();
  const secret = process.env.INQUIRY_WEBHOOK_SECRET;
  if (!url || !secret) return { ok: false, fallback: true, message: CLOSED };

  const v = parsed.value;
  const saved = await postInquiry(url, {
    secret,
    name: v.name,
    contact: v.contact,
    business: v.business,
    package: v.package,
    template_code: v.template,
    message: v.message,
    consent_at: new Date().toISOString(),
    ip_hash: await clientIpHash(),
  });
  if (!saved) return { ok: false, fallback: true, message: FAIL };
  return { ok: true, message: OK };
}
