import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDict, isLang } from "@/lib/i18n";
import { pageMeta } from "@/lib/meta";
import { PRIVACY, UPDATED, type PolicyItem } from "@/lib/privacy-policy";
import styles from "./privacy.module.css";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const t = getDict(lang);
  return pageMeta({ lang, path: "/privacy", title: t.footer.privacy, description: t.legal.privacyDesc, ogLocale: t.meta.ogLocale });
}

function Item({ item }: { item: PolicyItem }) {
  if (typeof item === "string") return <li>{item}</li>;
  return (
    <li>
      {item.label}: <a href={item.href}>{item.value}</a>
    </li>
  );
}

export default async function PrivacyPage({ params }: Props) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const notice = getDict(lang).legal.notice;
  const p = PRIVACY[lang];
  return (
    <>
      <div className="page-head">
        <div className="wrap">
          <div className="section-head">
            {notice && <p className="muted legal-notice">{notice}</p>}
            <h1>{p.title}</h1>
            <p className="muted">
              {p.updatedLabel}: {UPDATED[lang]}
            </p>
            <p>{p.intro}</p>
          </div>
        </div>
      </div>
      <div className="page-body">
        <div className={`wrap ${styles.policy}`}>
          {p.sections.map((s) => (
            <div key={s.heading} className={styles.section}>
              <h2>{s.heading}</h2>
              {s.blocks.map((b, i) =>
                "p" in b ? (
                  <p key={i}>{b.p}</p>
                ) : (
                  <ul key={i}>
                    {b.ul.map((item, j) => (
                      <Item key={j} item={item} />
                    ))}
                  </ul>
                ),
              )}
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
