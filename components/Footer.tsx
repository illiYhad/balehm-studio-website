import Link from "next/link";
import type { Dict, Lang } from "@/lib/i18n";
import { localePath } from "@/lib/i18n/path";

export function Footer({ lang, t }: { lang: Lang; t: Pick<Dict, "footer"> }) {
  return (
    <footer>
      <div className="wrap">
        <div>© 2026 Balehm Tech Studio · balehmstudio.com</div>
        <div className="links">
          <Link href={localePath(lang, "/contact")}>{t.footer.contact}</Link>
          <span aria-hidden="true">·</span>
          <Link href={localePath(lang, "/privacy")}>{t.footer.privacy}</Link>
          <span aria-hidden="true">·</span>
          <Link href={localePath(lang, "/terms")}>{t.footer.terms}</Link>
        </div>
      </div>
    </footer>
  );
}
