import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AnswerHelper } from "@/components/AnswerHelper";
import { CompareTable } from "@/components/CompareTable";
import QuoteCalculator from "@/components/QuoteCalculator";
import { BUNDLE_GROUPS, PACKAGE_CARE_DAYS, PACKAGE_PAGES, priceText } from "@/lib/content";
import { buildHelperEntries } from "@/lib/helper";
import { JsonLd } from "@/components/JsonLd";
import { crumbs, packagesGraphLd } from "@/lib/jsonld-data";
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
  const entries = buildHelperEntries({
    slugs: PACKAGE_PAGES,
    groups: BUNDLE_GROUPS,
    priceText,
    unitText: (i) => t.unit[i.unit],
    itemName: (i) => t.items[i.id],
    pages: t.detail.pages,
    durations: t.compare.duration,
    careDays: PACKAGE_CARE_DAYS,
    careTemplate: t.compare.careDays,
    keywords: t.helper.keywords,
    hrefOf: (slug) => localePath(lang, `/packages/${slug}`),
  });
  return (
    <>
      <JsonLd data={packagesGraphLd(lang, t)} />
      <JsonLd data={crumbs(lang, [{ name: t.metaTitle, path: "/packages" }])} />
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
            {BUNDLE_GROUPS.map((g, gi) => {
              const text = t.groups[g.group as keyof typeof t.groups];
              return (
                <div className="card price-card bundle" key={g.group}>
                  <Image className="bundle-img" src={(lang === "en" && g.imgEn) || g.img} alt={text.title} width={1600} height={900} sizes="(max-width: 768px) 100vw, 33vw" priority={gi === 0} />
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
          <CompareTable lang={lang} t={t} />
          <AnswerHelper t={t.helper} entries={entries} intents={t.helper.intents} />
          <p className="muted all-extra">{t.allExtra}</p>
          <QuoteCalculator lang={lang} t={t} openLabel={getDict(lang).summary.open} />
        </div>
      </div>
    </>
  );
}
