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
