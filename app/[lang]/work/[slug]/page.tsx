import { JsonLd } from "@/components/JsonLd";
import { crumbs } from "@/lib/jsonld-data";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PORTFOLIO, WORK_DETAILS } from "@/lib/content";
import { getDict, isLang, localePath } from "@/lib/i18n";
import { pageMeta } from "@/lib/meta";
import { hasText, localImage, safeHttps, visibleFields, workDetails, type WorkDetail } from "@/lib/work";

type Props = { params: Promise<{ lang: string; slug: string }> };

export const dynamicParams = false;

/** ตัวอย่างโหลดเฉพาะตอนพัฒนา · build ปกติ NODE_ENV=production ทำให้กิ่งนี้ถูกตัดทิ้ง (ไม่มีไฟล์ตัวอย่างในผลลัพธ์) */
async function loadDetails(): Promise<Record<string, WorkDetail>> {
  const sample = process.env.NODE_ENV === "development" ? (await import("@/lib/work-sample")).SAMPLE_WORK : null;
  return workDetails(WORK_DETAILS, sample);
}

export async function generateStaticParams() {
  const slugs = Object.keys(await loadDetails());
  return (["th", "en"] as const).flatMap((lang) => slugs.map((slug) => ({ lang, slug })));
}

function resolve(lang: "th" | "en", slug: string, d: WorkDetail, work: ReturnType<typeof getDict>["work"]) {
  const idx = PORTFOLIO.findIndex((p) => p.slug === slug);
  const p = idx >= 0 ? PORTFOLIO[idx] : null;
  return {
    name: p ? work.items[idx].name : (d.name?.[lang] ?? slug),
    summary: p ? work.items[idx].meta : "",
    image: localImage(d.image) ? (d.image as string) : (p?.img ?? ""),
    status: p ? work.status[p.status] : "",
    statusKey: p?.status ?? "",
  };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params;
  const d = (await loadDetails())[slug];
  if (!isLang(lang) || !d) return {};
  const r = resolve(lang, slug, d, getDict(lang).work);
  const t = getDict(lang);
  return pageMeta({ lang, path: `/work/${slug}`, title: r.name, description: r.summary || d.problem?.[lang] || r.name, ogLocale: t.meta.ogLocale });
}

export default async function WorkDetailPage({ params }: Props) {
  const { lang, slug } = await params;
  const d = (await loadDetails())[slug];
  if (!isLang(lang) || !d) notFound();
  const t = getDict(lang).work;
  const r = resolve(lang, slug, d, t);
  const show = visibleFields(d);
  const L = t.detail;

  return (
    <>
      <JsonLd data={crumbs(lang, [{ name: t.metaTitle, path: "/work" }, { name: r.name, path: `/work/${slug}` }])} />
      <div className="page-head">
        <div className="wrap">
          <div className="section-head">
            <Link className="eyebrow" href={localePath(lang, "/work")}>
              {L.back}
            </Link>
            <h1>{r.name}</h1>
            {r.status && <span className={`status status-${r.statusKey}`}>{r.status}</span>}
            {r.summary && <p className="muted">{r.summary}</p>}
          </div>
        </div>
      </div>
      <div className="page-body">
        <div className="wrap detail">
          {r.image && (
            <div className="work-hero">
              <Image src={r.image} alt={r.name} fill sizes="(max-width: 900px) 100vw, 820px" priority />
            </div>
          )}
          {show.includes("problem") && d.problem && hasText(d.problem) && (
            <section className="card detail-block">
              <h2>{L.problem}</h2>
              <p>{d.problem[lang]}</p>
            </section>
          )}
          {show.includes("did") && (
            <section className="card detail-block">
              <h2>{L.did}</h2>
              <ul>
                {(d.did ?? []).filter(hasText).map((x) => (
                  <li key={x.th}>{x[lang]}</li>
                ))}
              </ul>
            </section>
          )}
          {show.includes("result") && (
            <section className="card detail-block">
              <h2>{L.result}</h2>
              <ul>
                {(d.result ?? []).filter(hasText).slice(0, 3).map((x) => (
                  <li key={x.th}>{x[lang]}</li>
                ))}
              </ul>
            </section>
          )}
          {show.includes("gallery") && (
            <section className="card detail-block">
              <h2>{L.gallery}</h2>
              <div className="work-gallery">
                {(d.gallery ?? []).filter(localImage).map((g) => (
                  <div className="work-shot" key={g}>
                    <Image src={g} alt={`${r.name} · ${g.split("/").pop()?.replace(/\.[a-z]+$/i, "")}`} fill sizes="(max-width: 900px) 100vw, 400px" />
                  </div>
                ))}
              </div>
            </section>
          )}
          {show.includes("note") && d.note && (
            <section className="card detail-block">
              <h2>{L.note}</h2>
              <p className="muted">{d.note[lang]}</p>
            </section>
          )}
          <div className="detail-cta">
            {show.includes("link") && (
              <a className="btn btn-ghost" href={d.link} target="_blank" rel="noopener noreferrer">
                {L.open} ↗
              </a>
            )}
            {show.includes("code") && safeHttps(d.codeUrl) && (
              <a className="btn btn-ghost" href={d.codeUrl} target="_blank" rel="noopener noreferrer">
                {L.code}
              </a>
            )}
            <Link className="btn btn-primary" href={localePath(lang, `/?work=${slug}#contact`)}>
              {t.want}
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
