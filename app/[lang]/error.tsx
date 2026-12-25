"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ERROR_PAGE } from "@/lib/i18n/error-page";

/** หน้าผิดพลาดใต้ [lang] · error boundary อ่าน params ไม่ได้ → ดู pathname: /en/* = อังกฤษ นอกนั้นไทย · ไม่แสดงข้อความ error ดิบหรือรหัสภายใน */
export default function ErrorPage({ retry }: { error: Error & { digest?: string }; retry: () => void }) {
  const path = usePathname() || "/";
  const en = path === "/en" || path.startsWith("/en/");
  const t = en ? ERROR_PAGE.en : ERROR_PAGE.th;
  return (
    <div className="center-page">
      <div className="wrap">
        <h1>{t.title}</h1>
        <p className="muted">{t.lead}</p>
        <div className="hero-ctas">
          <button type="button" className="btn btn-primary" onClick={() => retry()}>
            {t.retry}
          </button>
          <Link className="btn btn-ghost" href={en ? "/en" : "/"}>
            {t.home}
          </Link>
        </div>
      </div>
    </div>
  );
}
