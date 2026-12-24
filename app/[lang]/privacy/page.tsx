import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PendingPage } from "@/components/PendingPage";
import { getDict, isLang } from "@/lib/i18n";
import { pageMeta } from "@/lib/meta";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const t = getDict(lang);
  // หน้าแบบ PendingPage (ไม่มีข้อความจริง) = noindex · เอาออกเมื่อเปลี่ยนเป็นข้อความจริง
  return pageMeta({ lang, path: "/privacy", title: t.footer.privacy, description: t.legal.privacyDesc, ogLocale: t.meta.ogLocale, noindex: true });
}

export default async function PrivacyPage({ params }: Props) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const t = getDict(lang);
  return <PendingPage title={t.footer.privacy} pending={t.legal.pending} notice={t.legal.notice} />;
}
