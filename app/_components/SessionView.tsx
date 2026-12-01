"use client";

import type { AnswerAnalysis, ConfidenceLevel } from "../_lib/response";
import { ZONES, ZONE_BY_CODE, displayTitle, type SourceDoc, type ZoneCode } from "../_lib/zones";
import { AccessRow, ConfidenceBars, ConfidenceTag, ZoneSwatch, confidenceMeta } from "./ZoneParts";
import { formatLatency, formatTime, type Exchange } from "./AnswerCard";
import { ChevronRight } from "./Icons";

export type SessionRow = { exchange: Exchange; analysis: AnswerAnalysis };

export type SessionStats = {
  rows: SessionRow[];
  answered: SessionRow[];
  zoneCounts: Map<ZoneCode, number>;
  confCounts: Map<ConfidenceLevel, number>;
  sectionCites: Map<string, number>;
  totalSections: number;
  coveredSections: number;
};

export function computeStats(rows: SessionRow[], docs: SourceDoc[]): SessionStats {
  const answered = rows.filter((r) => !r.exchange.streaming && r.exchange.content.length > 0);
  const zoneCounts = new Map<ZoneCode, number>();
  const confCounts = new Map<ConfidenceLevel, number>();
  const sectionCites = new Map<string, number>();
  for (const r of answered) {
    r.analysis.zones.forEach((z) => zoneCounts.set(z, (zoneCounts.get(z) ?? 0) + 1));
    r.analysis.sectionIds.forEach((s) => sectionCites.set(s, (sectionCites.get(s) ?? 0) + 1));
    const c = r.analysis.unsafe ? "ESCALATE" : r.analysis.confidence;
    if (c) confCounts.set(c, (confCounts.get(c) ?? 0) + 1);
  }
  const totalSections = docs.reduce((n, d) => n + d.sections.length, 0);
  return {
    rows,
    answered,
    zoneCounts,
    confCounts,
    sectionCites,
    totalSections,
    coveredSections: sectionCites.size,
  };
}

/* Status marks: reserved, always shipped with bar-count glyph and label. */
const CONF_MARK: Record<ConfidenceLevel, string> = {
  HIGH: "#1F7A4D",
  MEDIUM: "#E5AE00",
  LOW: "#D9730D",
  ESCALATE: "#B42318",
};
const LEVELS: ConfidenceLevel[] = ["HIGH", "MEDIUM", "LOW", "ESCALATE"];

function Panel({ title, note, children }: { title: string; note?: string; children: React.ReactNode }) {
  return (
    <section className="rounded-xl border border-line bg-panel p-4 shadow-card sm:p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 className="font-cond text-[19px] font-bold uppercase tracking-[0.03em] text-navy-900">{title}</h2>
        {note ? <p className="text-[13px] font-medium text-ink-3">{note}</p> : null}
      </div>
      <div className="mt-4">{children}</div>
    </section>
  );
}

export function ManualsChart({
  stats,
  docs,
  compact,
}: {
  stats: SessionStats;
  docs: SourceDoc[];
  compact?: boolean;
}) {
  const total = stats.answered.length;
  return (
    <ul className={compact ? "space-y-2.5" : "space-y-3.5"} aria-label="Answers citing each manual">
      {ZONES.map((z) => {
        const n = stats.zoneCounts.get(z.code) ?? 0;
        const pct = total ? (n / total) * 100 : 0;
        const doc = docs.find((d) => d.code === z.code);
        const cited = doc?.sections.filter((s) => stats.sectionCites.has(s.id)).map((s) => s.title) ?? [];
        return (
          <li
            key={z.code}
            tabIndex={compact ? undefined : 0}
            className={[
              "group relative grid items-center gap-x-3",
              compact ? "grid-cols-[40px_1fr_auto]" : "grid-cols-[124px_1fr_auto] sm:grid-cols-[200px_1fr_auto]",
            ].join(" ")}
          >
            <span className="flex min-w-0 items-start gap-2 sm:items-center">
              <ZoneSwatch code={z.code} className="mt-[5px] h-2.5 w-2.5 sm:mt-0" />
              <span className="min-w-0 sm:flex sm:items-center sm:gap-2">
                <span className="block font-cond text-[15px] font-semibold leading-tight tracking-[0.03em] text-ink">{z.code}</span>
                {!compact ? <span className="block text-[13px] leading-tight text-ink-2 sm:text-[13.5px]">{z.short}</span> : null}
              </span>
            </span>
            <span className="relative h-3.5 rounded-r-[4px] bg-tint">
              {n > 0 ? (
                <span
                  className="absolute inset-y-0 left-0 rounded-r-[4px] transition-[width] duration-500 ease-out"
                  style={{ width: `${pct}%`, backgroundColor: z.color }}
                />
              ) : null}
            </span>
            <span className="min-w-[3.5ch] text-right text-[13.5px] font-semibold text-ink">
              {n}
              {!compact ? <span className="font-normal text-ink-3"> of {total}</span> : null}
            </span>
            {!compact ? (
              <span
                role="tooltip"
                className="pointer-events-none absolute bottom-full left-[150px] z-10 mb-2 hidden w-max max-w-[260px] rounded-md bg-navy-900 px-3 py-2 text-[13px] leading-snug text-white opacity-0 shadow-lift transition-opacity duration-150 group-hover:opacity-100 group-focus:opacity-100 sm:left-[200px] sm:block"
              >
                <span className="font-semibold">{doc ? displayTitle(doc.title) : z.short}</span>
                <span className="block text-shell-soft">
                  Cited in {n} of {total} {total === 1 ? "answer" : "answers"}
                  {cited.length ? ` · ${cited.join(", ")}` : ""}
                </span>
              </span>
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}

export function ConfidenceMix({ stats, compact }: { stats: SessionStats; compact?: boolean }) {
  const total = LEVELS.reduce((n, l) => n + (stats.confCounts.get(l) ?? 0), 0);
  return (
    <div>
      {total > 0 ? (
        <div className="flex h-4 gap-[2px] overflow-hidden rounded-[4px]" role="img" aria-label={LEVELS.map((l) => `${confidenceMeta(l).label}: ${stats.confCounts.get(l) ?? 0}`).join(", ")}>
          {LEVELS.map((l) => {
            const n = stats.confCounts.get(l) ?? 0;
            if (!n) return null;
            return (
              <span
                key={l}
                title={`${confidenceMeta(l).label}: ${n}`}
                className="h-full transition-[flex-grow] duration-500 ease-out"
                style={{ flexGrow: n, flexBasis: 0, backgroundColor: CONF_MARK[l] }}
              />
            );
          })}
        </div>
      ) : (
        <div className="h-4 rounded-[4px] bg-tint" aria-hidden />
      )}
      <ul className={["mt-3 grid gap-x-4 gap-y-1.5", compact ? "grid-cols-2" : "grid-cols-2 sm:grid-cols-4"].join(" ")}>
        {LEVELS.map((l) => (
          <li key={l} className="flex items-center gap-2 text-[13.5px] text-ink-2">
            <span style={{ color: CONF_MARK[l] }} className="inline-flex w-4 justify-center">
              <ConfidenceBars level={l} />
            </span>
            <span className="truncate">{confidenceMeta(l).label.replace(" confidence", "")}</span>
            <span className="ml-auto font-semibold text-ink">{stats.confCounts.get(l) ?? 0}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function SessionView({
  stats,
  docs,
  onOpenAnswer,
  onOpenSection,
  onGoWorkspace,
}: {
  stats: SessionStats;
  docs: SourceDoc[];
  onOpenAnswer: (id: string) => void;
  onOpenSection: (t: { code: ZoneCode; sectionId?: string | null }) => void;
  onGoWorkspace: () => void;
}) {
  const n = stats.rows.length;
  const high = stats.confCounts.get("HIGH") ?? 0;
  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-cond text-[30px] font-bold uppercase leading-none tracking-[0.01em] text-navy-900">
          Session
        </h1>
        <p className="mt-2 max-w-[62ch] text-[15px] leading-relaxed text-ink-2">
          {n === 0
            ? "Nothing asked yet. Queries, sources and confidence from this browser session will collect here."
            : `${n} ${n === 1 ? "query" : "queries"} this session · ${high} answered with high confidence · ${stats.coveredSections} of ${stats.totalSections} manual sections referenced.`}
        </p>
        {n === 0 ? (
          <button
            type="button"
            onClick={onGoWorkspace}
            className="mt-4 inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-navy-900 px-4 text-[15px] font-semibold text-white transition-colors duration-200 ease-out hover:bg-navy-700"
          >
            Ask a question
            <ChevronRight className="h-4 w-4" />
          </button>
        ) : null}
      </div>

      {n > 0 ? (
        <>
          <div className="grid gap-4 lg:grid-cols-2">
            <Panel title="Manuals cited" note="Answers that drew on each manual">
              <ManualsChart stats={stats} docs={docs} />
            </Panel>
            <Panel title="Confidence" note={`${stats.answered.length} rated ${stats.answered.length === 1 ? "answer" : "answers"}`}>
              <ConfidenceMix stats={stats} />
            </Panel>
          </div>

          <Panel title="Section coverage" note={`${stats.coveredSections} of ${stats.totalSections} sections`}>
            <div className="space-y-4">
              {docs.map((d) => (
                <div key={d.code} className="grid gap-2 sm:grid-cols-[200px_1fr] sm:gap-4">
                  <p className="flex items-center gap-2">
                    <ZoneSwatch code={d.code} className="h-2.5 w-2.5" />
                    <span className="font-cond text-[15px] font-semibold tracking-[0.03em] text-ink">{d.code}</span>
                    <span className="truncate text-[13.5px] text-ink-2">{ZONE_BY_CODE[d.code].short}</span>
                  </p>
                  <ul className="flex flex-wrap gap-1.5">
                    {d.sections.map((s) => {
                      const c = stats.sectionCites.get(s.id) ?? 0;
                      return (
                        <li key={s.id}>
                          <button
                            type="button"
                            onClick={() => onOpenSection({ code: d.code, sectionId: s.id })}
                            className={[
                              "inline-flex min-h-[34px] items-center gap-2 rounded-md border px-2.5 text-[13.5px] transition-colors duration-200 ease-out",
                              c
                                ? "border-line-strong bg-white font-semibold text-ink hover:border-navy-600"
                                : "border-dashed border-line-strong bg-tint text-ink-3 hover:text-ink",
                            ].join(" ")}
                          >
                            <span
                              aria-hidden
                              className="h-2 w-2 rounded-[2px]"
                              style={c ? { backgroundColor: ZONE_BY_CODE[d.code].color } : { boxShadow: "inset 0 0 0 1.5px #B9C3D1" }}
                            />
                            {s.title}
                            {c ? <span className="font-normal text-ink-3">×{c}</span> : <span className="sr-only">(not cited)</span>}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </div>
          </Panel>

          <Panel title="Query log" note="Newest first">
            <ul className="-mx-4 sm:hidden">
              {[...stats.rows].reverse().map(({ exchange: ex, analysis }) => (
                <li key={ex.id} className="border-t border-line-soft first:border-t-0">
                  <button
                    type="button"
                    onClick={() => onOpenAnswer(ex.id)}
                    className="w-full px-4 py-3.5 text-left transition-colors duration-200 ease-out hover:bg-tint"
                  >
                    <span className="flex items-baseline gap-3">
                      <span className="font-cond text-[19px] font-bold text-navy-900">Q{String(ex.number).padStart(2, "0")}</span>
                      <span className="text-[13px] text-ink-3">
                        {formatTime(ex.askedAt)}
                        {formatLatency(ex) ? ` · ${formatLatency(ex)}` : ""}
                      </span>
                    </span>
                    <span className="mt-1 block text-[15px] font-medium leading-snug text-ink">{ex.question}</span>
                    <span className="mt-2.5 flex flex-wrap items-center gap-2">
                      {analysis.unsafe ? null : <AccessRow active={analysis.zones} size="sm" scanning={ex.streaming && analysis.zones.size === 0} />}
                      {analysis.unsafe ? <ConfidenceTag level="ESCALATE" /> : analysis.confidence ? <ConfidenceTag level={analysis.confidence} /> : null}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
            <div className="-mx-4 hidden overflow-x-auto sm:-mx-5 sm:block">
              <table className="w-full min-w-[640px] border-collapse text-left text-[14px]">
                <thead>
                  <tr className="border-b border-line text-[13.5px] font-semibold uppercase tracking-[0.04em] text-ink-3">
                    <th scope="col" className="py-2 pl-4 pr-2 font-cond text-[13.5px] sm:pl-5">#</th>
                    <th scope="col" className="px-2 py-2 font-cond text-[13.5px]">Time</th>
                    <th scope="col" className="px-2 py-2 font-cond text-[13.5px]">Question</th>
                    <th scope="col" className="px-2 py-2 font-cond text-[13.5px]">Sources</th>
                    <th scope="col" className="px-2 py-2 font-cond text-[13.5px]">Confidence</th>
                    <th scope="col" className="py-2 pl-2 pr-4 text-right font-cond text-[13.5px] sm:pr-5">Response</th>
                  </tr>
                </thead>
                <tbody>
                  {[...stats.rows].reverse().map(({ exchange: ex, analysis }) => (
                    <tr key={ex.id} className="border-b border-line-soft last:border-b-0 hover:bg-tint">
                      <td className="py-3 pl-4 pr-2 font-cond text-[17px] font-bold text-navy-900 sm:pl-5">
                        Q{String(ex.number).padStart(2, "0")}
                      </td>
                      <td className="whitespace-nowrap px-2 py-3 text-ink-2">{formatTime(ex.askedAt)}</td>
                      <td className="max-w-[320px] px-2 py-3">
                        <button
                          type="button"
                          onClick={() => onOpenAnswer(ex.id)}
                          className="line-clamp-2 text-left font-medium text-ink underline decoration-line-strong underline-offset-[3px] hover:decoration-navy-900"
                        >
                          {ex.question}
                        </button>
                      </td>
                      <td className="px-2 py-3">
                        {analysis.unsafe ? <span className="text-ink-3">—</span> : <AccessRow active={analysis.zones} size="sm" scanning={ex.streaming && analysis.zones.size === 0} />}
                      </td>
                      <td className="px-2 py-3">
                        {analysis.unsafe ? (
                          <ConfidenceTag level="ESCALATE" />
                        ) : analysis.confidence ? (
                          <ConfidenceTag level={analysis.confidence} />
                        ) : (
                          <span className="text-ink-3">{ex.streaming ? "Retrieving…" : "—"}</span>
                        )}
                      </td>
                      <td className="whitespace-nowrap py-3 pl-2 pr-4 text-right text-ink-2 sm:pr-5">
                        {formatLatency(ex) ?? "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Panel>
        </>
      ) : null}
    </div>
  );
}
