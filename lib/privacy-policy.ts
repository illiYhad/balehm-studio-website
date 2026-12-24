/**
 * นโยบายความเป็นส่วนตัว · ข้อความไทยคัดคำต่อคำจากฉบับที่อนุมัติ (Google Doc 1vIYyJFlQVw7h5zh6X7-ePJFOCc2gnFtNqwdi0py_cHQ · สำเนาที่ tests/fixtures/privacy_th.md)
 * ห้ามแก้คำในไฟล์นี้โดยไม่มีฉบับอนุมัติใหม่ · ภาษาอังกฤษแปลตรงความหมาย ฉบับไทยเป็นหลัก
 * UPDATED = วันที่ขึ้นเว็บ · ต้องตรงกับวันที่ merge เข้า main
 */

export type PolicyItem = string | { label: string; value: string; href: string };
export type PolicyBlock = { p: string } | { ul: PolicyItem[] };
export type PolicySection = { heading: string; blocks: PolicyBlock[] };
export type Policy = {
  title: string;
  updatedLabel: string;
  intro: string;
  sections: PolicySection[];
};

export const UPDATED = { th: "25 ธันวาคม 2569", en: "25 December 2026" } as const;

const EMAIL = "suriyabalem@gmail.com";
const PHONE_DISPLAY = "083-881-8839";
const PHONE_TEL = "tel:+66838818839";

export const PRIVACY_TH: Policy = {
  title: "นโยบายความเป็นส่วนตัว",
  updatedLabel: "ปรับปรุงล่าสุด",
  intro:
    'Balehm Tech Studio ("เรา") ดูแลเว็บไซต์นี้ และเป็นผู้ควบคุมข้อมูลส่วนบุคคลที่คุณกรอกผ่านเว็บไซต์ ตามพระราชบัญญัติคุ้มครองข้อมูลส่วนบุคคล พ.ศ. 2562',
  sections: [
    {
      heading: "1. ข้อมูลที่เราเก็บ",
      blocks: [
        { p: "เมื่อคุณส่งฟอร์มขอใบเสนอราคาหรือขอให้ติดต่อกลับ เราเก็บ:" },
        {
          ul: [
            "ชื่อ และช่องทางติดต่อที่คุณกรอก (เบอร์โทร หรือ LINE)",
            "ชื่อธุรกิจ แพ็กเกจหรือหัวข้อที่สนใจ ช่วงเวลาที่สะดวกให้โทรกลับ ช่วงงบประมาณที่คุณเลือก (ถ้ามี) หน้าที่คุณส่งฟอร์มเข้ามา และข้อความที่คุณเขียน",
            "เวลาที่ส่งและเวลาที่คุณติ๊กยินยอม",
            "ค่ารหัสที่แปลงมาจากที่อยู่ IP (ไม่ใช่ IP ตัวจริง) ใช้กันการส่งซ้ำและสแปม",
          ],
        },
        { p: "เว็บไซต์นี้ไม่มีระบบสมาชิก ไม่รับชำระเงิน และไม่ใช้คุกกี้โฆษณาหรือตัวติดตามจากบริษัทโฆษณา" },
      ],
    },
    {
      heading: "2. เราใช้ข้อมูลทำอะไร",
      blocks: [
        { ul: ["ติดต่อกลับตามที่คุณขอ ส่งใบเสนอราคา และคุยเรื่องงานที่คุณสนใจ", "กันสแปมและการใช้งานผิดปกติ"] },
        { p: "ฐานทางกฎหมาย: ความยินยอมของคุณ และการดำเนินการตามคำขอของคุณก่อนทำสัญญา" },
      ],
    },
    {
      heading: "3. ข้อมูลเก็บไว้ที่ไหน และใครเห็น",
      blocks: [
        {
          ul: [
            "ข้อมูลฟอร์มเก็บใน Google Sheets ของเรา และเราได้รับอีเมลแจ้งเตือนทาง Gmail",
            "เว็บไซต์ฝากไว้กับ Vercel ซึ่งอาจบันทึกข้อมูลการเข้าใช้ทางเทคนิคตามปกติของผู้ให้บริการ",
            "ผู้ให้บริการเหล่านี้อาจเก็บข้อมูลบนเซิร์ฟเวอร์นอกประเทศไทย",
            "คนที่เห็นข้อมูลคือทีมงานของเราที่ต้องติดต่อกลับเท่านั้น เราไม่ขายหรือให้ข้อมูลแก่ผู้อื่นเพื่อการตลาด",
          ],
        },
      ],
    },
    {
      heading: "4. เก็บนานเท่าไร",
      blocks: [
        {
          ul: [
            "ถ้าไม่ได้จ้างงานกัน เราลบข้อมูลภายใน 1 ปีนับจากการติดต่อครั้งล่าสุด",
            "ถ้าจ้างงานกัน เราเก็บข้อมูลที่จำเป็นต่อเอกสารบัญชีและภาษีตามระยะเวลาที่กฎหมายกำหนด",
          ],
        },
      ],
    },
    {
      heading: "5. สิทธิ์ของคุณ",
      blocks: [
        {
          p: "คุณขอดู ขอสำเนา ขอแก้ ขอลบ ขอให้หยุดใช้ หรือถอนความยินยอมได้ทุกเมื่อ โดยติดต่อเราตามข้อ 7 · การถอนความยินยอมไม่กระทบสิ่งที่ทำไปแล้วก่อนหน้า · ถ้าเห็นว่าเราใช้ข้อมูลไม่ถูกต้อง คุณร้องเรียนต่อสำนักงานคณะกรรมการคุ้มครองข้อมูลส่วนบุคคลได้",
        },
      ],
    },
    {
      heading: "6. ข่าวสาร (ถ้าเลือกรับ)",
      blocks: [
        {
          p: "ถ้าคุณติ๊กรับข่าว เราจะส่งข่าวแพ็กเกจหรือกิจกรรมของเราไปยังช่องทางที่คุณให้ไว้ · ไม่ติ๊กก็ยังขอให้ติดต่อกลับได้ตามปกติ · ขอยกเลิกได้ทุกเมื่อ",
        },
      ],
    },
    {
      heading: "7. ติดต่อเรื่องข้อมูลส่วนบุคคล",
      blocks: [
        {
          ul: [
            { label: "อีเมล", value: EMAIL, href: `mailto:${EMAIL}` },
            { label: "โทร", value: PHONE_DISPLAY, href: PHONE_TEL },
            "LINE: illiYhad",
          ],
        },
      ],
    },
    {
      heading: "8. การเปลี่ยนแปลงนโยบาย",
      blocks: [{ p: "ถ้าเราแก้นโยบายนี้ จะแสดงวันที่ปรับปรุงล่าสุดไว้ด้านบนของหน้านี้" }],
    },
  ],
};

export const PRIVACY_EN: Policy = {
  title: "Privacy Policy",
  updatedLabel: "Last updated",
  intro:
    'Balehm Tech Studio ("we") runs this website and is the data controller of the personal data you enter through it, under the Personal Data Protection Act B.E. 2562 (2019).',
  sections: [
    {
      heading: "1. Data we collect",
      blocks: [
        { p: "When you send the quote request form or ask us to contact you, we collect:" },
        {
          ul: [
            "Your name and the contact channel you enter (phone number or LINE)",
            "Your business name, the package or topic you are interested in, the time that suits you for a call back, the budget range you choose (if any), the page you sent the form from, and the message you write",
            "The time you send the form and the time you tick consent",
            "A code converted from your IP address (not the actual IP) to prevent duplicate submissions and spam",
          ],
        },
        { p: "This website has no member accounts, takes no payments, and uses no advertising cookies or trackers from advertising companies." },
      ],
    },
    {
      heading: "2. How we use the data",
      blocks: [
        { ul: ["To contact you as you asked, send you a quote, and talk about the work you are interested in", "To prevent spam and abnormal use"] },
        { p: "Legal basis: your consent, and taking steps at your request before entering into a contract." },
      ],
    },
    {
      heading: "3. Where the data is stored and who sees it",
      blocks: [
        {
          ul: [
            "Form data is stored in our Google Sheets, and we receive email notifications through Gmail",
            "The website is hosted on Vercel, which may record technical access data as is normal for the provider",
            "These providers may store data on servers outside Thailand",
            "Only our team members who need to contact you see the data. We do not sell or give the data to others for marketing",
          ],
        },
      ],
    },
    {
      heading: "4. How long we keep it",
      blocks: [
        {
          ul: [
            "If we do not work together, we delete the data within 1 year of the last contact",
            "If we work together, we keep the data needed for accounting and tax documents for the period required by law",
          ],
        },
      ],
    },
    {
      heading: "5. Your rights",
      blocks: [
        {
          p: "You may ask to see, get a copy of, correct, delete, or stop the use of your data, or withdraw your consent, at any time by contacting us as in section 7. Withdrawing consent does not affect what was done before. If you believe we have used your data incorrectly, you may complain to the Office of the Personal Data Protection Committee.",
        },
      ],
    },
    {
      heading: "6. News (if you choose to receive it)",
      blocks: [
        {
          p: "If you tick to receive news, we will send news about our packages or activities to the channel you gave us. If you do not tick it, you can still ask us to contact you as usual. You can unsubscribe at any time.",
        },
      ],
    },
    {
      heading: "7. Contact about personal data",
      blocks: [
        {
          ul: [
            { label: "Email", value: EMAIL, href: `mailto:${EMAIL}` },
            { label: "Phone", value: PHONE_DISPLAY, href: PHONE_TEL },
            "LINE: illiYhad",
          ],
        },
      ],
    },
    {
      heading: "8. Changes to this policy",
      blocks: [{ p: "If we change this policy, we will show the last updated date at the top of this page." }],
    },
  ],
};

export const PRIVACY = { th: PRIVACY_TH, en: PRIVACY_EN } as const;

/** ข้อความทุกบรรทัดตามลำดับบนหน้า (ใช้ในเทสเทียบกับฉบับอนุมัติ) */
export function policyLines(p: Policy, updated: string): string[] {
  const out = [p.title, `${p.updatedLabel}: ${updated}`, p.intro];
  for (const s of p.sections) {
    out.push(s.heading);
    for (const b of s.blocks) {
      if ("p" in b) out.push(b.p);
      else for (const i of b.ul) out.push(typeof i === "string" ? i : `${i.label}: ${i.value}`);
    }
  }
  return out;
}
