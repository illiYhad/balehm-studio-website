import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import QuoteCalculator from "@/components/QuoteCalculator";
import { BUNDLE_GROUPS, PACKAGE_PAGES, priceText } from "@/lib/content";
import { alternatesFor, getDict, isLang, localePath } from "@/lib/i18n";
import { SITE_URL } from "@/lib/site-config";

const pageOf = (group: string) => PACKAGE_PAGES.find((p) => p.group === group)?.slug;

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const t = getDict(lang);
  const title = t.bundles.metaTitle;
  const description = t.bundles.metaDescription;
  const shareTitle = `${title} · Balehm Tech Studio`;
  const images = [{ url: "/pkg/pkg-buildday.png", width: 1600, height: 900, alt: title }];
  return {
    title,
    description,
    alternates: alternatesFor(lang, "/packages"),
    // A page-level openGraph replaces the layout's whole object, so the shared fields are repeated here.
    openGraph: {
      type: "website",
      locale: t.meta.ogLocale,
      alternateLocale: [lang === "en" ? "th_TH" : "en_US"],
      url: `${SITE_URL}${localePath(lang, "/packages")}`,
      siteName: "Balehm Tech Studio",
      title: shareTitle,
      description,
      images,
    },
    twitter: { card: "summary_large_image", title: shareTitle, description, images },
  };
}

export default async function PackagesPage({ params }: Props) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const t = getDict(lang).bundles;
  return (
    <>
      <div className="page-head">
        <div className="wrap">
          <div className="section-head">
            <span className="eyebrow">{t.eyebrow}</span>
            <h1>{t.title}</h1>
            <p className="muted">{t.lead}</p>
            <p className="muted">{t.note}</p>
          </div>
        </div>
      </div>
      <div className="page-body">
        <div className="wrap">
          <div className="grid-3">
            {BUNDLE_GROUPS.map((g) => {
              const text = t.groups[g.group as keyof typeof t.groups];
              return (
                <div className="card price-card bundle" key={g.group}>
                  <Image className="bundle-img" src={(lang === "en" && g.imgEn) || g.img} alt={text.title} width={1600} height={900} sizes="(max-width: 768px) 100vw, 33vw" />
                  <h2>{text.title}</h2>
                  {"badge" in text && <span className="status status-prototype">{text.badge}</span>}
                  <dl>
                    {g.items.map((i) => (
                      <div key={i.id}>
                        <dt>{t.items[i.id]}</dt>
                        <dd>
                          <b>{priceText(i)}</b> {t.unit[i.unit]}
                        </dd>
                        {t.bonus[i.id] && <dd className="extra">{t.bonus[i.id]}</dd>}
                      </div>
                    ))}
                  </dl>
                  <ul>
                    {text.points.map((p) => (
                      <li key={p}>{p}</li>
                    ))}
                  </ul>
                  {pageOf(g.group) && (
                    <Link className="btn btn-ghost" href={localePath(lang, `/packages/${pageOf(g.group)}`)}>
                      {t.detail.view}
                    </Link>
                  )}
                  <Link className="btn btn-ghost" href={localePath(lang, `/?quote=${g.group}#contact`)}>
                    {t.quote}
                  </Link>
                </div>
              );
            })}
          </div>
          <p className="muted all-extra">{t.allExtra}</p>
          <QuoteCalculator lang={lang} t={t} />
        </div>
      </div>
    </>
  );
}
