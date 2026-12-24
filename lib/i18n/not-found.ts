// ข้อความหน้า 404 แยกจาก Dict หลัก · not-found.tsx เป็น client component (อ่าน params ไม่ได้ ต้องดู pathname) · แยกไฟล์ให้ bundle ฝั่ง client เล็ก
export const NOT_FOUND = {
  th: {
    title: "ไม่พบหน้าที่คุณต้องการ",
    lead: "ลิงก์อาจเปลี่ยนหรือถูกลบไปแล้ว ลองกลับหน้าแรก หรือดูแพ็กเกจของเรา",
    home: "กลับหน้าแรก",
    packages: "ดูแพ็กเกจ",
  },
  en: {
    title: "Page not found",
    lead: "The link may have changed or been removed. Head back to the home page, or see our packages.",
    home: "Back to home",
    packages: "See packages",
  },
} as const;
