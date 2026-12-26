import { jsonLdText } from "@/lib/seo";

/** ข้อมูลให้ Google อ่าน (JSON-LD) · escape ใน jsonLdText · ข้อมูลมาจากโค้ดฝั่งเซิร์ฟเวอร์เท่านั้น */
export function JsonLd({ data }: { data: Parameters<typeof jsonLdText>[0] }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdText(data) }} />;
}
