import Link from "next/link";
import { BUNDLE_GROUPS, PACKAGE_CARE_DAYS, PACKAGE_PAGES, priceText } from "@/lib/content";
import type { Dict, Lang } from "@/lib/i18n";
import { localePath } from "@/lib/i18n/path";

/** ตารางเทียบ 6 แพ็กเกจ · ราคาจาก BUNDLE_GROUPS (priceText) ตัวเดียวกับการ์ด · ค่าที่ไม่มี = ขีด · มือถือเลื่อนในกรอบ */
export function CompareTable({ lang, t }: { lang: Lang; t: Dict["bundles"] }) {
  const c = t.compare;
  return (
    <section className="compare" aria-labelledby="compare-title">
      <h2 id="compare-title">{c.title}</h2>
      <p className="muted compare-hint">{c.scrollHint}</p>
      <div className="compare-scroll" tabIndex={0} role="region" aria-labelledby="compare-title">
        <table>
          <thead>
            <tr>
              <th scope="col">{c.cols.package}</th>
              <th scope="col">{c.cols.price}</th>
              <th scope="col">{c.cols.duration}</th>
              <th scope="col">{c.cols.gets}</th>
              <th scope="col">{c.cols.care}</th>
            </tr>
          </thead>
          <tbody>
            {PACKAGE_PAGES.map((p) => {
              const g = BUNDLE_GROUPS.find((x) => x.group === p.group);
              const page = t.detail.pages[p.slug];
              const days = PACKAGE_CARE_DAYS[p.slug];
              return (
                <tr key={p.slug}>
                  <th scope="row">
                    <Link href={localePath(lang, `/packages/${p.slug}`)}>{page.title}</Link>
                  </th>
                  <td>
                    {(g?.items ?? []).map((i, _n, all) => (
                      <div key={i.id}>
                        {all.length > 1 && <span className="compare-name">{t.items[i.id]}: </span>}
                        <b>{priceText(i)}</b> {t.unit[i.unit]}
                      </div>
                    ))}
                  </td>
                  <td>{c.duration[p.slug] || c.dash}</td>
                  <td>{page.lead}</td>
                  <td>{typeof days === "number" ? c.careDays.replace("{n}", String(days)) : c.dash}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
