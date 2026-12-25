// ไม่มี import: ไฟล์นี้ถูกเทสด้วย node --test โดยตรง (tests/form1.test.mjs)

/** ผลการส่งไป Apps Script: ok = ชีตตอบ ok · fail = ตอบชัดเจนว่าไม่สำเร็จ · unsure = หมดเวลา ไม่รู้ว่าแถวถูกบันทึกหรือยัง */
export type PostResult = "ok" | "fail" | "unsure";

/** รหัสคำขอ 1 รหัสต่อการกรอก 1 ครั้ง (UUID) · ใช้กันแถวซ้ำเมื่อกดส่งซ้ำ */
const REQUEST_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const isRequestId = (v: unknown): v is string => typeof v === "string" && REQUEST_ID.test(v);
/** ค่าจากฟอร์ม: รูปแบบไม่ถูกต้องหรือไม่มี = ไม่ส่งรหัส (ทำแบบเดิม) */
export const requestIdFrom = (v: FormDataEntryValue | null): string | null => (isRequestId(v) ? v.toLowerCase() : null);
export const newRequestId = () => globalThis.crypto.randomUUID();

/** ส่งข้อมูลฟอร์มไป Apps Script · สำเร็จตัดสินจาก JSON ok === true เท่านั้น (ไม่ใช่ res.ok) · HTML/พัง = fail · หมดเวลา = unsure */
export async function postInquiry(url: string, payload: Record<string, unknown>, timeoutMs = 10000): Promise<PostResult> {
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
    // เช็กก่อน res.json(): หน้า error ของ Google เป็น HTML ต้องตกเป็น fail ไม่ throw
    if (!res.ok || !(res.headers.get("content-type") ?? "").includes("application/json")) return "fail";
    const data: unknown = await res.json();
    return typeof data === "object" && data !== null && (data as { ok?: unknown }).ok === true ? "ok" : "fail";
  } catch (e) {
    const name = (e as { name?: string } | null)?.name;
    return name === "TimeoutError" || name === "AbortError" ? "unsure" : "fail";
  }
}
