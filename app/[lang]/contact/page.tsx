import { JsonLd } from "@/components/JsonLd";
import { crumbs } from "@/lib/jsonld-data";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CallbackForm } from "@/components/CallbackForm";
import { CONTACT_REPLY_TIME, CONTACT_TOPICS } from "@/lib/content";
import { alternatesFor, getDict, isLang, localePath } from "@/lib/i18n";
import { EMAIL, LINE_ID, LINE_URL, PHONE, PHONE_DISPLAY, PHONE_TEL, SITE_URL, hasValue } from "@/lib/site-config";
import { OG_IMAGE } from "@/lib/meta";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const t = getDict(lang);
  const title = t.contactPage.metaTitle;
  const description = t.contactPage.metaDescription;
  const shareTitle = `${title} · Balehm Tech Studio`;
  const images = [OG_IMAGE];
  return {
    title,
    description,
    alternates: alternatesFor(lang, "/contact"),
    // A page-level openGraph replaces the layout's whole object, so the shared fields are repeated here.
    openGraph: {
      type: "website",
      locale: t.meta.ogLocale,
      alternateLocale: [lang === "en" ? "th_TH" : "en_US"],
      url: `${SITE_URL}${localePath(lang, "/contact")}`,
      siteName: "Balehm Tech Studio",
      title: shareTitle,
      description,
      images,
    },
    twitter: { card: "summary_large_image", title: shareTitle, description, images },
  };
}

export default async function ContactPage({ params }: Props) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const t = getDict(lang);
  const p = t.contactPage;
  const reply = CONTACT_REPLY_TIME[lang];
  // The family name is wrapped on its own so a narrow screen never breaks it in the middle.
  const familyName = "บ้าเหล็ม";
  const [storyStart, storyEnd] = p.nameStory.split(familyName);
  return (
    <>
      <JsonLd data={crumbs(lang, [{ name: t.contactPage.metaTitle, path: "/contact" }])} />
      <div className="page-head">
        <div className="wrap">
          <div className="section-head">
            <span className="eyebrow">{p.eyebrow}</span>
            <h1>{p.title}</h1>
            <p className="muted">{p.lead}</p>
          </div>
        </div>
      </div>
      <div className="page-body">
        <div className="wrap contact-page">
          <div className="contact-side">
            <h2>{p.topicsTitle}</h2>
            <ul className="topics">
              {CONTACT_TOPICS.map((k) => (
                <li key={k}>{t.callback.topicLabels[k]}</li>
              ))}
            </ul>
            <h2>{p.channels}</h2>
            <div className="chips">
              {hasValue(LINE_URL) && (
                <a className="chip" href={LINE_URL} target="_blank" rel="noopener">
                  {hasValue(LINE_ID) ? `LINE: ${LINE_ID}` : "LINE"}
                </a>
              )}
              {hasValue(PHONE) && (
                <a className="chip" href={PHONE_TEL}>
                  {t.contact.phone}: {PHONE_DISPLAY}
                </a>
              )}
              {hasValue(EMAIL) && (
                <a className="chip" href={`mailto:${EMAIL}`}>
                  {t.contact.email}: {EMAIL}
                </a>
              )}
            </div>
            {hasValue(reply) && (
              <p className="muted">
                {t.callback.replyTime} {reply}
              </p>
            )}
          </div>
          <CallbackForm lang={lang} t={t} source="contact" />
        </div>
        <div className="wrap">
          <p className="muted name-story">
            {storyStart}
            <span>{familyName}</span>
            {storyEnd}
          </p>
        </div>
      </div>
    </>
  );
}
