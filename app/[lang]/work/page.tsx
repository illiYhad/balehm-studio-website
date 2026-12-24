import { JsonLd } from "@/components/JsonLd";
import { crumbs } from "@/lib/jsonld-data";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import WorkGrid from "@/components/WorkGrid";
import { getDict, isLang } from "@/lib/i18n";
import { pageMeta } from "@/lib/meta";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const t = getDict(lang);
  return pageMeta({ lang, path: "/work", title: t.work.metaTitle, description: t.work.metaDescription, ogLocale: t.meta.ogLocale });
}

export default async function WorkPage({ params }: Props) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const t = getDict(lang);
  return (
    <>
      <JsonLd data={crumbs(lang, [{ name: t.work.metaTitle, path: "/work" }])} />
      <div className="page-head">
        <div className="wrap">
          <div className="section-head">
            <span className="eyebrow">{t.work.eyebrow}</span>
            <h1>{t.work.title}</h1>
            <p className="muted">{t.work.lead}</p>
          </div>
        </div>
      </div>
      <div className="page-body">
        <div className="wrap">
          <WorkGrid lang={lang} work={t.work} filter />
        </div>
      </div>
    </>
  );
}
