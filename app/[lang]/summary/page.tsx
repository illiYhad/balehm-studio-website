import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SummaryView } from "@/components/SummaryView";
import { getDict, isLang } from "@/lib/i18n";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  // หน้านี้ไว้พิมพ์ ไม่ต้องให้ค้นหาเจอ
  return { title: getDict(lang).summary.metaTitle, robots: { index: false, follow: false } };
}

export default async function SummaryPage({ params }: Props) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  return <SummaryView lang={lang} t={getDict(lang)} />;
}
