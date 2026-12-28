// ข้อความหน้าผิดพลาด (error.tsx และ global-error.tsx) · แยกจาก Dict หลักเหมือน not-found เพื่อให้ bundle ฝั่ง client เล็ก
// ไม่แสดงข้อความ error ดิบหรือรหัสภายในให้ผู้เข้าชมเห็น
export const ERROR_PAGE = {
  th: {
    title: "เปิดหน้านี้ไม่สำเร็จ",
    lead: "เกิดข้อผิดพลาดขึ้นชั่วคราว ลองใหม่อีกครั้ง หรือกลับหน้าแรก",
    retry: "ลองใหม่",
    home: "กลับหน้าแรก",
  },
  en: {
    title: "This page did not load",
    lead: "Something went wrong on our side. Try again, or head back to the home page.",
    retry: "Try again",
    home: "Back to home",
  },
} as const;

/** ข้อความเมนูและท้ายหน้าของ global-error.tsx · สำเนาจาก th.ts / en.ts เพื่อไม่ให้ทุกหน้าต้องโหลดข้อความครบสองภาษา · tests/error-chrome.test.mjs เช็กว่าตรงกัน */
export const ERROR_CHROME = {
  th: {
    nav: {
      aria: "เมนูหลัก",
      skip: "ข้ามไปที่เนื้อหา",
      menu: { packages: "แพ็กเกจ", services: "บริการ", pricing: "ราคา", work: "ผลงาน", templates: "เทมเพลต", faq: "คำถาม" },
      cta: "ขอใบเสนอราคา",
      langAria: "เปลี่ยนภาษา",
    },
    footer: { contact: "ติดต่อ", privacy: "นโยบายความเป็นส่วนตัว", terms: "ข้อกำหนดการใช้งาน" },
  },
  en: {
    nav: {
      aria: "Main menu",
      skip: "Skip to content",
      menu: { packages: "Packages", services: "Services", pricing: "Pricing", work: "Work", templates: "Templates", faq: "FAQ" },
      cta: "Get a quote",
      langAria: "Change language",
    },
    footer: { contact: "Contact", privacy: "Privacy policy", terms: "Terms of use" },
  },
};
