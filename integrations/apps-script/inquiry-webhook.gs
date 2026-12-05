/**
 * K-BTS-SPLIT.1 · ฟอร์มขอใบเสนอราคา balehmstudio.com → Google Sheet
 * วางโค้ดนี้ใน Extensions › Apps Script ของชีต "BTS Inquiries" แล้ว Deploy เป็น Web app (ดู README.md ในโฟลเดอร์เดียวกัน)
 *
 * - เว็บส่ง POST JSON: { secret, name, contact, business, package, template_code, message, consent_at, ip_hash }
 * - secret ต้องตรง Script Property INQUIRY_SECRET ไม่ตรง = ไม่บันทึก ตอบ { ok: false }
 * - บันทึก 1 แถวในแท็บ "inquiries" (สร้างหัวตารางให้ถ้ายังไม่มี) แล้วส่งอีเมลแจ้งเจ้าของสคริปต์
 * - อีเมลพัง (เช่นโควต้าเต็ม) ไม่ทำให้การบันทึกล้ม ยังตอบ { ok: true }
 * - ไฟล์นี้ไม่มีอีเมล / secret / URL จริง
 */
var SHEET_NAME = "inquiries";
var COLUMNS = ["created_at", "name", "contact", "business", "package", "template_code", "message", "consent_at", "ip_hash"];

function doPost(e) {
  var body;
  try {
    body = JSON.parse((e && e.postData && e.postData.contents) || "{}");
  } catch (err) {
    return reply_({ ok: false, error: "bad_json" });
  }

  var expected = PropertiesService.getScriptProperties().getProperty("INQUIRY_SECRET");
  if (!expected || typeof body.secret !== "string" || body.secret !== expected) {
    return reply_({ ok: false, error: "unauthorized" });
  }

  var row = COLUMNS.map(function (key) {
    return key === "created_at" ? new Date().toISOString() : safeCell_(body[key]);
  });

  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
  } catch (err) {
    return reply_({ ok: false, error: "busy" });
  }
  try {
    sheet_().appendRow(row);
  } catch (err) {
    return reply_({ ok: false, error: "append_failed" });
  } finally {
    lock.releaseLock();
  }

  // ส่งอีเมลหลังบันทึกแถวแล้วเท่านั้น · พังก็ยังถือว่าบันทึกสำเร็จ
  try {
    MailApp.sendEmail({
      to: Session.getEffectiveUser().getEmail(),
      subject: "[BTS] ขอใบเสนอราคาใหม่: " + String(body.name || "-").slice(0, 60),
      body: COLUMNS.map(function (key, i) { return key + ": " + row[i]; }).join("\n"),
    });
  } catch (err) {
    console.warn("sendEmail failed: " + err);
  }

  return reply_({ ok: true });
}

/** แท็บ inquiries · ไม่มี = สร้างพร้อมหัวตาราง */
function sheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
  if (sh.getLastRow() === 0) sh.appendRow(COLUMNS);
  return sh;
}

/** กันสูตรชีต: ค่าที่ขึ้นต้น = + - @ tab หรือ carriage return เติม ' นำหน้าให้เป็นข้อความ */
function safeCell_(value) {
  if (value === null || value === undefined) return "";
  var s = String(value).slice(0, 5000);
  return /^[=+\-@\t\r]/.test(s) ? "'" + s : s;
}

function reply_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
