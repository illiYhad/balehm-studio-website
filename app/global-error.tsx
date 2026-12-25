"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Footer } from "@/components/Footer";
import { Nav } from "@/components/Nav";
import { getDict } from "@/lib/i18n";
import { ERROR_PAGE } from "@/lib/i18n/error-page";
import "./globals.css";

// ฟอนต์ของเว็บโหลดใน layout หลักซึ่งถูกแทนที่อยู่ จึงใช้ฟอนต์ระบบแทน
const SYSTEM_FONTS = { "--nf-thai": "system-ui", "--nf-inter": "system-ui", "--nf-bebas": "system-ui" } as React.CSSProperties;

/** ใช้เมื่อ layout หลักล้ม · ต้องมี html/body เอง · ดู pathname เพื่อเลือกภาษา (/en/* = อังกฤษ นอกนั้นไทย) · ไม่แสดงข้อความ error ดิบหรือรหัสภายใน */
export default function GlobalError({ retry }: { error: Error & { digest?: string }; retry: () => void }) {
  const path = usePathname() || "/";
  const lang = path === "/en" || path.startsWith("/en/") ? "en" : "th";
  const t = ERROR_PAGE[lang];
  return (
    <html lang={lang} style={SYSTEM_FONTS}>
      <body>
        <Nav lang={lang} t={getDict(lang)} />
        <main id="main" tabIndex={-1}>
          <div className="center-page">
            <div className="wrap">
              <h1>{t.title}</h1>
              <p className="muted">{t.lead}</p>
              <div className="hero-ctas">
                <button type="button" className="btn btn-primary" onClick={() => retry()}>
                  {t.retry}
                </button>
                <Link className="btn btn-ghost" href={lang === "en" ? "/en" : "/"}>
                  {t.home}
                </Link>
              </div>
            </div>
          </div>
        </main>
        <Footer lang={lang} t={getDict(lang)} />
      </body>
    </html>
  );
}
