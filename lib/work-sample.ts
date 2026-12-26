// ตัวอย่างหน้าผลงาน · ใช้เฉพาะตอนพัฒนา (next dev) · build ปกติต้องไม่มีไฟล์นี้ในผลลัพธ์
// ข้อความทุกช่องขึ้นต้น "ตัวอย่าง:" · ไม่ใช่เนื้อหาของลูกค้าจริง
import type { WorkDetail } from "./work";

export const SAMPLE_WORK: WorkDetail = {
  slug: "sample",
  name: { th: "ผลงานตัวอย่าง", en: "Sample work" },
  image: "/pf/aiko.jpg",
  problem: { th: "ตัวอย่าง: โจทย์ของลูกค้าเขียนตรงนี้", en: "Example: the client's brief goes here" },
  did: [
    { th: "ตัวอย่าง: สิ่งที่ทำข้อ 1", en: "Example: what we did, item 1" },
    { th: "ตัวอย่าง: สิ่งที่ทำข้อ 2", en: "Example: what we did, item 2" },
  ],
  result: [
    { th: "ตัวอย่าง: ผลลัพธ์ข้อ 1", en: "Example: result 1" },
    { th: "ตัวอย่าง: ผลลัพธ์ข้อ 2", en: "Example: result 2" },
    { th: "ตัวอย่าง: ผลลัพธ์ข้อ 3", en: "Example: result 3" },
  ],
  gallery: ["/pf/boonsai.jpg", "/pf/luminary.jpg"],
  link: "https://example.com",
  codeUrl: "https://example.com/code",
  note: { th: "ตัวอย่าง: หมายเหตุ", en: "Example: note" },
};
