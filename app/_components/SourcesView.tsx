"use client";

import { useEffect, useRef } from "react";
import { ZONE_BY_CODE, displayTitle, type SourceDoc, type ZoneCode } from "../_lib/zones";
import { ZoneSwatch } from "./ZoneParts";
import { ArrowUpLeft } from "./Icons";

export type SourcesFocus = { code: ZoneCode; sectionId?: string | null; nonce: number };

export function SourcesView({
  docs,
  activeCode,
  focus,
  onSelect,
  sectionCites,
  onAsk,
}: {
  docs: SourceDoc[];
  activeCode: ZoneCode;
  focus: SourcesFocus | null;
  onSelect: (code: ZoneCode) => void;
  sectionCites: Map<string, number>;
  onAsk: (prompt: string) => void;
}) {
  const doc = docs.find((d) => d.code === activeCode) ?? docs[0];
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  useEffect(() => {
    if (!focus?.sectionId) return;
    const el = document.getElementById(focus.sectionId);
    if (!el) return;
    el.scrollIntoView({ behavior: "smooth", block: "start" });
    el.classList.remove("section-flash");
    void el.offsetWidth;
    el.classList.add("section-flash");
    el.focus({ preventScroll: true });
  }, [focus]);

  function onTabKey(e: React.KeyboardEvent, idx: number) {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const next = (idx + (e.key === "ArrowRight" ? 1 : -1) + docs.length) % docs.length;
    onSelect(docs[next].code);
    tabRefs.current[docs[next].code]?.focus();
  }

  if (!doc) {
    return <p className="text-[15px] text-ink-2">No source documents are loaded.</p>;
  }
  const zone = ZONE_BY_CODE[doc.code];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-cond text-[30px] font-bold uppercase leading-none tracking-[0.01em] text-navy-900">
          Sources
        </h1>
        <p className="mt-2 max-w-[62ch] text-[15px] leading-relaxed text-ink-2">
          The assistant answers only from these {docs.length} manuals. Each one is an access zone; answers
          show which zones they drew on.
        </p>
      </div>

      <div
        role="tablist"
        aria-label="Source manuals"
        className="grid grid-cols-2 gap-2 sm:grid-cols-4"
      >
        {docs.map((d, i) => {
          const selected = d.code === doc.code;
          const z = ZONE_BY_CODE[d.code];
          return (
            <button
              key={d.code}
              ref={(el) => {
                tabRefs.current[d.code] = el;
              }}
              role="tab"
              id={`tab-${d.code}`}
              aria-selected={selected}
              aria-controls={`panel-${d.code}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => onSelect(d.code)}
              onKeyDown={(e) => onTabKey(e, i)}
              className={[
                "flex min-h-[56px] items-center gap-3 rounded-lg border px-3 py-2.5 text-left transition-colors duration-200 ease-out",
                selected
                  ? "border-navy-900 bg-navy-900 text-white"
                  : "border-line bg-panel text-ink hover:border-line-strong",
              ].join(" ")}
            >
              <ZoneSwatch code={d.code} className="h-7 w-2.5" />
              <span className="min-w-0">
                <span className="block font-cond text-[19px] font-bold leading-none tracking-[0.02em]">{d.code}</span>
                <span className={["mt-1 block truncate text-[13px] font-medium", selected ? "text-shell-soft" : "text-ink-2"].join(" ")}>
                  {z.short}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      <section
        role="tabpanel"
        id={`panel-${doc.code}`}
        aria-labelledby={`tab-${doc.code}`}
        className="overflow-hidden rounded-xl border border-line bg-panel shadow-card"
      >
        <div aria-hidden className="h-2" style={{ backgroundColor: zone.color }} />
        <header className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3 border-b border-line-soft px-4 py-4 sm:px-6">
          <div className="min-w-0">
            <h2 className="text-[21px] font-semibold leading-tight text-ink">
              {displayTitle(doc.title)}
            </h2>
            <p className="mt-1 text-[14px] text-ink-2">
              Zone {doc.code}
              {doc.tier ? <> · {doc.tier} source</> : null} · {doc.sections.length} sections
            </p>
          </div>
          {doc.tier === "Primary" ? (
            <span className="rounded-md bg-gold-wash px-2.5 py-1 font-cond text-[14px] font-semibold uppercase tracking-[0.05em] text-gold-ink">
              Takes priority when sources conflict
            </span>
          ) : null}
        </header>

        <ol>
          {doc.sections.map((s) => {
            const cites = sectionCites.get(s.id) ?? 0;
            return (
              <li
                key={s.id}
                id={s.id}
                tabIndex={-1}
                className="scroll-mt-36 border-t border-line-soft px-4 py-5 first:border-t-0 focus:outline-none sm:px-6"
              >
                <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
                  <h3 className="text-[17px] font-semibold text-ink">{s.title}</h3>
                  <span className="text-[13px] font-medium text-ink-3">
                    {cites === 0
                      ? "Not cited this session"
                      : `Cited in ${cites} ${cites === 1 ? "answer" : "answers"} this session`}
                  </span>
                </div>
                <p className="mt-2 max-w-[68ch] whitespace-pre-wrap text-[15.5px] leading-relaxed text-ink">
                  {s.body || "No text in this section."}
                </p>
                <button
                  type="button"
                  onClick={() =>
                    onAsk(`What does the ${displayTitle(doc.title)} say about ${s.title.toLowerCase()}?`)
                  }
                  className="mt-3 inline-flex min-h-[40px] items-center gap-1.5 rounded-md px-2 -ml-2 text-[14px] font-semibold text-navy-700 transition-colors duration-200 ease-out hover:bg-tint"
                >
                  <ArrowUpLeft className="h-4 w-4" />
                  Ask about this section
                </button>
              </li>
            );
          })}
        </ol>
      </section>

      <p className="text-[13px] text-ink-3">Fictional SMC materials, created for a portfolio demo.</p>
    </div>
  );
}
