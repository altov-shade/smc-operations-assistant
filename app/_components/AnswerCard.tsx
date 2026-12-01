"use client";

import type { ReactElement } from "react";
import {
  extractBullets,
  type AnswerAnalysis,
  type ParsedSection,
} from "../_lib/response";
import { ZONE_BY_CODE, displayTitle, type Citation, type SourceDoc, type ZoneCode } from "../_lib/zones";
import { AccessRow, ConfidenceTag, ZoneCodeLabel } from "./ZoneParts";
import { AlertIcon, CheckIcon, ChevronRight, QuestionIcon, Spinner } from "./Icons";

export type Exchange = {
  id: string;
  number: number;
  question: string;
  content: string;
  askedAt: number;
  completedAt: number | null;
  streaming: boolean;
};

export type OpenSection = (target: { code: ZoneCode; sectionId?: string | null }) => void;

export function formatTime(ts: number) {
  return new Date(ts).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

export function formatLatency(ex: Pick<Exchange, "askedAt" | "completedAt">) {
  if (!ex.completedAt) return null;
  return `${((ex.completedAt - ex.askedAt) / 1000).toFixed(1)} s`;
}

export function AnswerCard({
  exchange,
  analysis,
  docs,
  onOpenSection,
}: {
  exchange: Exchange;
  analysis: AnswerAnalysis;
  docs: SourceDoc[];
  onOpenSection: OpenSection;
}) {
  const tag = `Q${String(exchange.number).padStart(2, "0")}`;
  const latency = formatLatency(exchange);
  const { parsed, unsafe } = analysis;
  const working = exchange.streaming && parsed.sections.length === 0;

  return (
    <article
      id={`answer-${exchange.id}`}
      aria-labelledby={`q-${exchange.id}`}
      className={[
        "overflow-hidden rounded-xl border bg-panel shadow-card",
        unsafe ? "border-conf-esc/40" : "border-line",
      ].join(" ")}
    >
      <header className="border-b border-line-soft px-4 pb-3.5 pt-4 sm:px-6">
        <div className="flex items-start gap-3 sm:gap-4">
          <span className="font-cond text-[30px] font-bold leading-[0.85] tracking-[0.01em] text-navy-900">
            {tag}
          </span>
          <h2
            id={`q-${exchange.id}`}
            className="min-w-0 flex-1 whitespace-pre-wrap pt-0.5 text-[16px] font-semibold leading-snug text-ink sm:text-[17px]"
          >
            {exchange.question}
          </h2>
          <p className="shrink-0 pt-1 text-right text-[13.5px] leading-tight text-ink-3">
            <span className="block">{formatTime(exchange.askedAt)}</span>
            {latency ? <span className="block">{latency}</span> : null}
          </p>
        </div>
        {!unsafe ? (
          <div className="mt-3.5 flex flex-wrap items-center justify-between gap-x-4 gap-y-2.5">
            <AccessRow active={analysis.zones} animate={exchange.streaming} scanning={exchange.streaming && analysis.zones.size === 0} />
            {analysis.confidence || parsed.confidence ? (
              <ConfidenceTag level={analysis.confidence} raw={parsed.confidence} />
            ) : exchange.streaming ? (
              <span className="inline-flex items-center gap-2 text-[13px] font-medium text-ink-3">
                <Spinner className="h-3.5 w-3.5" />
                Rating confidence
              </span>
            ) : null}
          </div>
        ) : null}
      </header>

      {unsafe ? (
        <FallbackBody />
      ) : (
        <div className="px-4 py-5 sm:px-6">
          {working ? (
            <p className="flex items-center gap-2.5 text-[15px] text-ink-2" role="status">
              <Spinner className="h-4 w-4 text-navy-700" />
              Retrieving guidance from the four manuals…
            </p>
          ) : null}
          <div className="space-y-6">
            {orderSections(parsed.sections).map((s, i) => (
              <ResponseSection
                key={i}
                section={s}
                analysis={analysis}
                docs={docs}
                onOpenSection={onOpenSection}
              />
            ))}
          </div>
          {exchange.streaming && parsed.sections.length > 0 ? (
            <span aria-hidden className="stream-caret ml-0.5 mt-2 inline-block h-[15px] w-[7px] bg-navy-900 align-[-2px]" />
          ) : null}
          {!exchange.streaming && exchange.content.length === 0 ? (
            <p className="text-[15px] italic text-ink-3">No response.</p>
          ) : null}
        </div>
      )}
    </article>
  );
}

/**
 * Answer first: actions lead, then the source they rest on. The model streams
 * the primary source first, so the actions take the top slot once they arrive.
 */
const ORDER: Record<string, number> = {
  "EVENT OPERATIONS GUIDANCE": 1,
  "PRIMARY GUIDANCE SOURCE": 2,
  "SUPPORTING SOURCES": 3,
  "OPEN QUESTIONS": 4,
  "KEY PROCEDURAL LANGUAGE": 5,
  "EVENT STAFF TAKEAWAYS": 6,
};
function orderSections(sections: ParsedSection[]) {
  return sections
    .map((s, i) => ({ s, i }))
    .sort((a, b) => {
      const ra = a.s.heading ? (ORDER[a.s.heading] ?? 9) : 0;
      const rb = b.s.heading ? (ORDER[b.s.heading] ?? 9) : 0;
      return ra - rb || a.i - b.i;
    })
    .map((x) => x.s);
}

function SectionLabel({ children, tone }: { children: React.ReactNode; tone?: "warn" }) {
  return (
    <h3
      className={[
        "font-cond text-[14px] font-semibold uppercase tracking-[0.06em]",
        tone === "warn" ? "text-conf-low" : "text-ink-2",
      ].join(" ")}
    >
      {children}
    </h3>
  );
}

function CitationButton({
  citation,
  docs,
  onOpenSection,
  children,
}: {
  citation: Citation;
  docs: SourceDoc[];
  onOpenSection: OpenSection;
  children?: React.ReactNode;
}) {
  const zone = citation.zone;
  if (!zone) {
    return (
      <div className="rounded-lg border border-line-soft bg-tint px-3.5 py-3 text-[14.5px] text-ink">
        {citation.raw || "—"}
        {children}
      </div>
    );
  }
  const doc = docs.find((d) => d.code === zone.code);
  return (
    <button
      type="button"
      onClick={() => onOpenSection({ code: zone.code, sectionId: citation.sectionId })}
      className="group flex w-full items-start gap-3 rounded-lg border border-line-soft bg-tint px-3.5 py-3 text-left transition-colors duration-200 ease-out hover:border-line-strong hover:bg-white"
    >
      <ZoneCodeLabel code={zone.code} className="mt-px w-11 shrink-0 text-[15px]" />
      <span className="min-w-0 flex-1">
        <span className="block text-[14.5px] font-semibold leading-snug text-ink">
          {doc ? displayTitle(doc.title) : ZONE_BY_CODE[zone.code].short}
          {citation.sectionTitle ? (
            <span className="font-medium text-ink-2"> · {citation.sectionTitle}</span>
          ) : null}
        </span>
        {children}
      </span>
      <span className="mt-0.5 inline-flex shrink-0 items-center gap-0.5 text-[13px] font-semibold text-navy-700">
        <span className="hidden sm:inline">Open</span>
        <ChevronRight className="h-4 w-4 transition-transform duration-200 ease-out group-hover:translate-x-0.5" />
      </span>
    </button>
  );
}

function ResponseSection({
  section,
  analysis,
  docs,
  onOpenSection,
}: {
  section: ParsedSection;
  analysis: AnswerAnalysis;
  docs: SourceDoc[];
  onOpenSection: OpenSection;
}) {
  if (section.heading === "EVENT OPERATIONS GUIDANCE") {
    const items = extractBullets(section.lines);
    return (
      <section>
        <SectionLabel>Do this</SectionLabel>
        {items.length ? (
          <ol className="mt-2">
            {items.map((b, i) => (
              <li
                key={i}
                className="grid grid-cols-[28px_1fr] gap-2 border-t border-line-soft py-2.5 first:border-t-0 first:pt-1.5"
              >
                <span className="font-cond text-[19px] font-bold leading-[1.2] text-navy-900">{i + 1}</span>
                <span className="text-[16.5px] font-medium leading-[1.45] text-ink">{b}</span>
              </li>
            ))}
          </ol>
        ) : (
          <div className="mt-2">
            <ParagraphLines lines={section.lines} strong />
          </div>
        )}
      </section>
    );
  }

  if (section.heading === "PRIMARY GUIDANCE SOURCE") {
    const value = section.lines.find((l) => l.trim().length > 0)?.trim() ?? "";
    return (
      <section>
        <SectionLabel>Primary source</SectionLabel>
        <div className="mt-2">
          {analysis.primary ? (
            <CitationButton citation={analysis.primary} docs={docs} onOpenSection={onOpenSection} />
          ) : (
            <p className="text-[15px] text-ink">{value || "—"}</p>
          )}
        </div>
      </section>
    );
  }

  if (section.heading === "SUPPORTING SOURCES") {
    if (!analysis.supporting.length) return null;
    return (
      <section>
        <SectionLabel>Supporting sources</SectionLabel>
        <ul className="mt-2 space-y-2">
          {analysis.supporting.map(({ sub, citation }, i) => (
            <li key={i}>
              <CitationButton citation={citation} docs={docs} onOpenSection={onOpenSection}>
                {sub.body ? (
                  <span className="mt-1 block text-[14px] leading-relaxed text-ink-2">{sub.body}</span>
                ) : null}
              </CitationButton>
            </li>
          ))}
        </ul>
      </section>
    );
  }

  if (section.heading === "OPEN QUESTIONS") {
    const items = extractBullets(section.lines);
    if (items.length === 0 && !section.lines.some((l) => l.trim())) return null;
    return (
      <section className="rounded-lg bg-conf-lowWash px-4 py-3.5">
        <div className="flex items-center gap-2 text-conf-low">
          <QuestionIcon className="h-4 w-4" />
          <SectionLabel tone="warn">Open questions</SectionLabel>
        </div>
        <ul className="mt-2 space-y-1.5 pl-6 text-[14.5px] leading-relaxed text-ink">
          {items.map((b, i) => (
            <li key={i} className="list-disc marker:text-conf-low">
              {b}
            </li>
          ))}
        </ul>
        {items.length === 0 ? <ParagraphLines lines={section.lines} /> : null}
      </section>
    );
  }

  if (section.heading === "KEY PROCEDURAL LANGUAGE") {
    const items = extractBullets(section.lines);
    return (
      <section>
        <SectionLabel>Procedural language</SectionLabel>
        <div className="mt-2 space-y-2">
          {items.map((q, i) => (
            <blockquote
              key={i}
              className="rounded-lg bg-tint px-4 py-3 text-[15px] leading-relaxed text-ink"
            >
              “{q.replace(/^[“"']|[”"']$/g, "")}”
            </blockquote>
          ))}
          {items.length === 0 ? <ParagraphLines lines={section.lines} /> : null}
        </div>
      </section>
    );
  }

  if (section.heading === "EVENT STAFF TAKEAWAYS") {
    const items = extractBullets(section.lines);
    return (
      <section>
        <SectionLabel>Staff takeaways</SectionLabel>
        <ul className="mt-2 space-y-2">
          {items.map((t, i) => (
            <li key={i} className="flex items-start gap-2.5 text-[15px] leading-relaxed text-ink">
              <CheckIcon className="mt-[3px] h-[18px] w-[18px] shrink-0 text-conf-high" />
              <span>{t}</span>
            </li>
          ))}
        </ul>
        {items.length === 0 ? <ParagraphLines lines={section.lines} /> : null}
      </section>
    );
  }

  if (!section.heading) {
    if (!section.lines.some((l) => l.trim().length > 0)) return null;
    return <ParagraphLines lines={section.lines} />;
  }

  return (
    <section>
      <SectionLabel>{section.heading}</SectionLabel>
      <div className="mt-2">
        <ParagraphLines lines={section.lines} />
      </div>
    </section>
  );
}

function ParagraphLines({ lines, strong }: { lines: string[]; strong?: boolean }) {
  const nodes: ReactElement[] = [];
  let bullets: string[] = [];
  const text = strong ? "text-[16px] text-ink" : "text-[15px] text-ink";

  const flush = () => {
    if (!bullets.length) return;
    nodes.push(
      <ul key={`ul-${nodes.length}`} className={["mt-1 list-disc space-y-1.5 pl-5 leading-relaxed marker:text-ink-3", text].join(" ")}>
        {bullets.map((b, i) => (
          <li key={i}>{b}</li>
        ))}
      </ul>,
    );
    bullets = [];
  };

  for (const raw of lines) {
    const t = raw.trim();
    if (!t) {
      flush();
      continue;
    }
    if (t.startsWith("•") || t.startsWith("- ") || t.startsWith("* ")) {
      bullets.push(t.replace(/^[•\-\*]\s*/, ""));
    } else {
      flush();
      nodes.push(
        <p key={`p-${nodes.length}`} className={["max-w-[68ch] whitespace-pre-wrap leading-relaxed", text].join(" ")}>
          {t}
        </p>,
      );
    }
  }
  flush();
  return <div className="space-y-2">{nodes}</div>;
}

function FallbackBody() {
  return (
    <div className="space-y-3 px-4 py-5 sm:px-6">
      <div className="flex flex-wrap items-center gap-3">
        <span className="inline-flex items-center gap-2 rounded-md bg-conf-esc px-2.5 py-1 font-cond text-[15px] font-semibold uppercase leading-none tracking-[0.04em] text-white">
          <AlertIcon className="h-4 w-4" />
          Response unavailable
        </span>
      </div>
      <p className="text-[15.5px] font-medium leading-relaxed text-ink">
        The assistant could not return operational guidance for this query.
      </p>
      <p className="max-w-[68ch] text-[14.5px] leading-relaxed text-ink-2">
        This usually means the backend rejected the request or the configuration is incomplete.
        Submit a new query above to retry, or contact the site administrator if the issue persists.
      </p>
    </div>
  );
}
