import Image from "next/image";
import Link from "next/link";
import { LangSwitch } from "@/components/LangSwitch";
import { MenuBar } from "@/components/MenuBar";
import { navItems } from "@/components/nav-items";
import { localePath, type Dict, type Lang } from "@/lib/i18n";

export function Nav({ lang, t }: { lang: Lang; t: Dict }) {
  const items = navItems(lang, t);
  return (
    <nav className="nav" aria-label={t.nav.aria}>
      <div className="wrap">
        <Link className="brand" href={localePath(lang, "/")}>
          <Image src="/BTS_badge_256.png" alt="" width={40} height={40} priority />
          <span>BALEHM TECH STUDIO</span>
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
