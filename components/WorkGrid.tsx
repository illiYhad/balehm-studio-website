"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { NO_LINK_STATUS, PORTFOLIO, WORK_DETAILS, type WorkType } from "@/lib/content";
import type { Dict, Lang } from "@/lib/i18n";
import { localePath } from "@/lib/i18n/path";
import { hasText, matchesQuery, safeHttps, visibleFields, workDetails } from "@/lib/work";

/** filter = ค้นหา + ชิปกรอง + ตัวนับ (หน้า /work) · หน้าแรกใช้แบบไม่กรอง
 *  ช่อง โจทย์/สิ่งที่ทำ/ผลลัพธ์/หมายเหตุ ของการ์ดมาจาก WORK_DETAILS · ว่าง = ซ่อน */
export default function WorkGrid({ lang, work, filter = false }: { lang: Lang; work: Dict["work"]; filter?: boolean }) {
  const [type, setType] = useState<WorkType | "all">("all");
  const [q, setQ] = useState("");
  const details = workDetails(WORK_DETAILS, null);
  const all = PORTFOLIO.map((w, i) => ({ ...w, ...work.items[i] }));
  const shown = all.filter((w) => (type === "all" || w.type === type) && matchesQuery(q, w.name, w.meta));
  const types = [...new Set(all.map((w) => w.type))];

  return (
    <>
      {filter && (
        <div className="filter-bar">
          <div className="field work-search">
            <label htmlFor="work-q">{work.search}</label>
            <input id="work-q" type="search" value={q} maxLength={60} placeholder={work.searchPh} autoComplete="off" onChange={(e) => setQ(e.target.value)} />
          </div>
          <div className="chips">
            {(["all", ...types] as const).map((k) => (
              <button type="button" className="chip" aria-pressed={type === k} onClick={() => setType(k)} key={k}>
                {k === "all" ? work.filterAll : work.types[k]}
              </button>
            ))}
          </div>
          <p className="muted" role="status">
            {shown.length} {work.count}
          </p>
        </div>
      )}
      {filter && shown.length === 0 && <p className="muted">{work.noResult}</p>}
      <div className="pf">
        {shown.map((w, wi) => {
          const d = details[w.slug];
          const fields = d ? visibleFields(d) : [];
          const internal = !!d;
          const external = !NO_LINK_STATUS.includes(w.status);
          const body = (
            <>
              <div className="shot">
                <Image src={w.img} alt={w.name} fill sizes="(max-width: 900px) 100vw, 380px" priority={wi === 0} />
              </div>
              <div className="meta">
                <span className={`status status-${w.status}`}>{work.status[w.status]}</span>
                <h3>{w.name}</h3>
                <small>{w.meta}</small>
                {d && hasText(d.problem) && <small className="pf-extra">{d.problem[lang]}</small>}
                {d?.did && fields.includes("did") && (
                  <ul className="pf-list">
                    {d.did.filter(hasText).map((x) => (
                      <li key={x.th}>{x[lang]}</li>
                    ))}
                  </ul>
                )}
                {d?.result && fields.includes("result") && (
                  <ul className="pf-list">
                    {d.result.filter(hasText).slice(0, 3).map((x) => (
                      <li key={x.th}>{x[lang]}</li>
                    ))}
                  </ul>
                )}
                {d && hasText(d.note) && <small className="pf-extra">{d.note[lang]}</small>}
                {filter && !internal && external && <span className="go">{w.url.replace(/^https:\/\/(www\.)?/, "")} ↗</span>}
                {filter && internal && <span className="go">{work.detail.more} →</span>}
              </div>
            </>
          );
          const card = internal ? (
            <Link className="card" href={localePath(lang, `/work/${w.slug}`)} key={w.slug}>
              {body}
            </Link>
          ) : external ? (
            <a className="card" href={w.url} target="_blank" rel="noopener" key={w.slug}>
              {body}
            </a>
          ) : (
            <div className="card" key={w.slug}>
              {body}
            </div>
          );
          if (!filter) return card;
          return (
            <div className="pf-item" key={w.slug}>
              {card}
              <div className="pf-actions">
                <Link className="btn btn-ghost" href={localePath(lang, `/?work=${w.slug}#contact`)}>
                  {work.want}
                </Link>
                {d && safeHttps(d.codeUrl) && (
                  <a className="btn btn-ghost" href={d.codeUrl} target="_blank" rel="noopener noreferrer">
                    {work.detail.code}
                  </a>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}
