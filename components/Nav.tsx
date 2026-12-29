import Image from "next/image";
import Link from "next/link";
import { LangSwitch } from "@/components/LangSwitch";
import { MenuBar } from "@/components/MenuBar";
import { navItems } from "@/components/nav-items";
import type { Dict, Lang } from "@/lib/i18n";
import { localePath } from "@/lib/i18n/path";

export function Nav({ lang, t }: { lang: Lang; t: Pick<Dict, "nav"> }) {
  const items = navItems(lang, t);
  return (
    <nav className="nav" aria-label={t.nav.aria}>
      <div className="wrap">
        <Link className="brand" href={localePath(lang, "/")}>
          <Image src="/balehm-icon-dark-256.png" alt="" width={40} height={40} priority />
          <span className="brand-text">
            <span className="brand-name">Balehm</span> <span className="brand-sub">Tech Studio</span>
          </span>
        </Link>
        <div className="menu">
          {items.map((i) => (
            <Link key={i.key} href={i.href}>
              {i.label}
            </Link>
          ))}
        </div>
        <div className="nav-end">
          <LangSwitch lang={lang} label={t.nav.langAria} />
          <Link className="btn btn-primary" href={localePath(lang, "/#contact")}>
            {t.nav.cta}
          </Link>
        </div>
      </div>
      <MenuBar items={items} />
    </nav>
  );
}
