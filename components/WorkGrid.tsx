"use client";

import Image from "next/image";
import { useState } from "react";
import { PORTFOLIO, type WorkType } from "@/lib/content";
import type { Dict } from "@/lib/i18n";

/** filter = ชิปกรอง + ตัวนับ (หน้า /work) · หน้าแรกใช้แบบไม่กรอง */
export default function WorkGrid({ work, filter = false }: { work: Dict["work"]; filter?: boolean }) {
  const [type, setType] = useState<WorkType | "all">("all");
  const all = PORTFOLIO.map((w, i) => ({ ...w, ...work.items[i] }));
  const shown = all.filter((w) => type === "all" || w.type === type);
  const types = [...new Set(all.map((w) => w.type))];

  return (
    <>
      {filter && (
        <div className="filter-bar">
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
      <div className="pf">
        {shown.map((w) => {
          const body = (
            <>
              <div className="shot">
                <Image src={w.img} alt={w.name} fill sizes="(max-width: 900px) 100vw, 380px" />
              </div>
              <div className="meta">
                <span className={`status status-${w.status}`}>{work.status[w.status]}</span>
                <h3>{w.name}</h3>
                <small>{w.meta}</small>
                {filter && w.status !== "closed" && <span className="go">{w.url.replace(/^https:\/\/(www\.)?/, "")} ↗</span>}
              </div>
            </>
          );
          return w.status === "closed" ? (
            <div className="card" key={w.url}>
              {body}
            </div>
          ) : (
            <a className="card" href={w.url} target="_blank" rel="noopener" key={w.url}>
              {body}
            </a>
          );
        })}
      </div>
    </>
  );
}
