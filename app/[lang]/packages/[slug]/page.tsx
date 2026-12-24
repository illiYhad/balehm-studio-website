import { JsonLd } from "@/components/JsonLd";
import { crumbs, packageServiceLd } from "@/lib/jsonld-data";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CallbackForm } from "@/components/CallbackForm";
import { SeminarRounds } from "@/components/SeminarRounds";
import { bangkokToday, hasArea, hasPayment } from "@/lib/blocks";
import { BUNDLE_GROUPS, PACKAGE_AREA, PACKAGE_EXTRA, PAYMENT_INFO, SEMINAR_ROUNDS, fillPoc, PACKAGE_PAGES, packagePage, priceText, visibleExtras } from "@/lib/content";
import type { ExtraKey } from "@/lib/content";
import { alternatesFor, getDict, isLang, localePath } from "@/lib/i18n";
import { hasValue, LINE_URL, SITE_URL } from "@/lib/site-config";

type Props = { params: Promise<{ lang: string; slug: string }> };

export const dynamicParams = false;
export function generateStaticParams() {
  return (["th", "en"] as const).flatMap((lang) => PACKAGE_PAGES.map((p) => ({ lang, slug: p.slug })));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isLang(lang) || !packagePage(slug)) return {};
  const t = getDict(lang);
  const page = t.bundles.detail.pages[slug];
  const path = `/packages/${slug}`;
  const shareTitle = `${page.title} · Balehm Tech Studio`;
  const images = [{ url: "/pkg/pkg-buildday.png", width: 1600, height: 900, alt: page.title }];
  return {
    title: page.title,
    description: page.metaDescription,
    alternates: alternatesFor(lang, path),
    // A page-level openGraph replaces the layout's whole object, so the shared fields are repeated here.
    openGraph: {
      type: "website",
      locale: t.meta.ogLocale,
      alternateLocale: [lang === "en" ? "th_TH" : "en_US"],
      url: `${SITE_URL}${localePath(lang, path)}`,
      siteName: "Balehm Tech Studio",
      title: shareTitle,
      description: page.metaDescription,
      images,
    },
    twitter: { card: "summary_large_image", title: shareTitle, description: page.metaDescription, images },
  };
}

export default async function PackageDetailPage({ params }: Props) {
  const { lang, slug } = await params;
  const meta = packagePage(slug);
  if (!isLang(lang) || !meta) notFound();
  const t = getDict(lang).bundles;
  const d = t.detail;
  const page = d.pages[slug];
  const group = BUNDLE_GROUPS.find((g) => g.group === meta.group);
  if (!group) notFound();
  const groupText = t.groups[group.group as keyof typeof t.groups];
  const extra = PACKAGE_EXTRA[meta.slug];
  const shown = visibleExtras(extra);
  const area = PACKAGE_AREA[meta.slug];
  const blocks = d.blocks;

  const renderExtra = (k: ExtraKey) => {
    switch (k) {
      case "schedule":
        return (
          <ul>
            {extra.schedule.map((s) => (
              <li key={s.time}>
                <b>{s.time}</b> · {s.text[lang]}
              </li>
            ))}
          </ul>
        );
      case "faq":
        return (
          <dl className="detail-faq">
            {extra.faq.map((f) => (
              <div key={f.q.th}>
                <dt>{f.q[lang]}</dt>
                <dd>{f.a[lang]}</dd>
              </div>
            ))}
          </dl>
        );
      default:
        return (
          <ul>
            {extra[k].map((x) => (
              <li key={x.th}>{x[lang]}</li>
            ))}
          </ul>
        );
    }
  };

  return (
    <>
      <JsonLd data={packageServiceLd(lang, t, slug)} />
      <JsonLd data={crumbs(lang, [{ name: t.metaTitle, path: "/packages" }, { name: page.title, path: `/packages/${slug}` }])} />
      <div className="page-head">
        <div className="wrap">
          <div className="section-head">
            <Link className="eyebrow" href={localePath(lang, "/packages")}>
              {d.back}
            </Link>
            <h1>{page.title}</h1>
            {"badge" in groupText && <span className="status status-prototype">{groupText.badge}</span>}
            <p className="muted">{page.lead}</p>
          </div>
        </div>
      </div>
      <div className="page-body">
        <div className="wrap detail">
          <section className="card detail-block">
            <h2>{d.price}</h2>
            <dl className="detail-prices">
              {group.items.map((i) => (
                <div key={i.id}>
                  <dt>{t.items[i.id]}</dt>
                  <dd>
                    <b>{priceText(i)}</b> {t.unit[i.unit]}
                  </dd>
                  {t.bonus[i.id] && <dd className="extra">{t.bonus[i.id]}</dd>}
                </div>
              ))}
            </dl>
            <p className="muted">{t.note}</p>
          </section>
          <section className="card detail-block">
            <h2>{d.forWho}</h2>
            <ul>
              {page.forWho.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
          </section>
          <section className="card detail-block">
            <h2>{d.included}</h2>
            <ul>
              {page.included.map((x) => (
                <li key={x}>{fillPoc(x)}</li>
              ))}
            </ul>
          </section>
          <section className="card detail-block">
            <h2>{d.steps}</h2>
            <ol>
              {page.steps.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ol>
          </section>
          {meta.slug === "seminar" && <SeminarRounds lang={lang} t={d} rounds={SEMINAR_ROUNDS} buildDay={bangkokToday(new Date())} />}
          {hasArea(area) && (
            <section className="card detail-block" data-block="area">
              {area.areas.length > 0 && (
                <>
                  <h2>{blocks.areaTitle}</h2>
                  <ul>
                    {area.areas.map((x) => (
                      <li key={x.th}>{x[lang]}</li>
                    ))}
                  </ul>
                </>
              )}
              {area.travel.length > 0 && (
                <>
                  <h2>{blocks.travelTitle}</h2>
                  <ul>
                    {area.travel.map((x) => (
                      <li key={x.th}>{x[lang]}</li>
                    ))}
                  </ul>
                </>
              )}
            </section>
          )}
          {shown.map((k) => (
            <section className="card detail-block" key={k} data-extra={k}>
              <h2>{d.extras[k]}</h2>
              {renderExtra(k)}
            </section>
          ))}
          <section className="card detail-block">
            <h2>{d.notIncluded}</h2>
            <ul className="not-included">
              {d.notIncludedList.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
          </section>
          {hasPayment(PAYMENT_INFO) && (
            <section className="card detail-block" data-block="payment">
              <h2>{blocks.paymentTitle}</h2>
              {PAYMENT_INFO.methods.length > 0 && (
                <>
                  <h3>{blocks.methods}</h3>
                  <ul>
                    {PAYMENT_INFO.methods.map((x) => (
                      <li key={x.th}>{x[lang]}</li>
                    ))}
                  </ul>
                </>
              )}
              {PAYMENT_INFO.invoice.length > 0 && (
                <>
                  <h3>{blocks.invoice}</h3>
                  <ul>
                    {PAYMENT_INFO.invoice.map((x) => (
                      <li key={x.th}>{x[lang]}</li>
                    ))}
                  </ul>
                </>
              )}
            </section>
          )}
          <div className="detail-cta">
            <Link className="btn btn-primary" href={localePath(lang, `/?quote=${group.group}#contact`)}>
              {d.quote}
            </Link>
            <a
              className="btn btn-ghost"
              href={hasValue(LINE_URL) ? LINE_URL : localePath(lang, "/#contact")}
              {...(hasValue(LINE_URL) ? { target: "_blank", rel: "noopener" } : {})}
            >
              {d.contact}
            </a>
          </div>
          <CallbackForm lang={lang} t={getDict(lang)} source={`package-${meta.slug}`} topic={group.group} brief={meta.slug === "agency"} />
        </div>
      </div>
    </>
  );
}
