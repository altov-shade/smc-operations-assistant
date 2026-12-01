import { ZONES, ZONE_BY_CODE, type ZoneCode } from "../_lib/zones";
import type { ConfidenceLevel } from "../_lib/response";
import { AlertIcon } from "./Icons";

export function ZoneSwatch({ code, className = "h-3 w-3" }: { code: ZoneCode; className?: string }) {
  return (
    <span
      aria-hidden
      className={["inline-block shrink-0 rounded-[3px]", className].join(" ")}
      style={{ backgroundColor: ZONE_BY_CODE[code].color }}
    />
  );
}

/** Code printed beside its swatch; text stays in ink, the swatch carries identity. */
export function ZoneCodeLabel({ code, className = "" }: { code: ZoneCode; className?: string }) {
  return (
    <span className={["inline-flex items-center gap-1.5 font-cond font-semibold tracking-[0.04em] text-ink", className].join(" ")}>
      <ZoneSwatch code={code} className="h-2.5 w-2.5" />
      {code}
    </span>
  );
}

/**
 * The access row: all four zones, filled where this answer drew on that manual,
 * like the zone boxes printed on a credential.
 */
export function AccessRow({
  active,
  scanning,
  animate,
  size = "md",
}: {
  active: Set<ZoneCode>;
  scanning?: boolean;
  /** Animate zones filling in; only while an answer streams, never on remount. */
  animate?: boolean;
  size?: "sm" | "md";
}) {
  const box =
    size === "sm"
      ? "h-6 w-9 text-[13px]"
      : "h-[34px] w-[52px] text-[19px]";
  const names = ZONES.filter((z) => active.has(z.code)).map((z) => z.short);
  const label = scanning
    ? "Checking the four manuals"
    : names.length
      ? `Sources used: ${names.join(", ")}`
      : "No manual cited";
  return (
    <div role="img" aria-label={label} className="flex items-center gap-1">
      {ZONES.map((z, i) => {
        const on = active.has(z.code);
        return (
          <span
            key={z.code}
            className={[
              "relative grid place-items-center overflow-hidden rounded-[5px] font-cond font-bold leading-none tracking-[0.02em]",
              box,
              on ? "" : "border border-line-strong bg-white text-ink-3",
              !on && scanning ? "zone-scan" : "",
            ].join(" ")}
            style={
              on
                ? { color: z.on }
                : scanning
                  ? ({ ["--scan" as string]: `${z.color}33`, animationDelay: `${i * 160}ms` } as React.CSSProperties)
                  : undefined
            }
          >
            {on ? (
              <span aria-hidden className={["absolute inset-0", animate ? "zone-fill" : ""].join(" ")} style={{ backgroundColor: z.color }} />
            ) : null}
            <span className="relative">{z.code}</span>
          </span>
        );
      })}
    </div>
  );
}

const CONF: Record<ConfidenceLevel, { bars: number; label: string; cls: string }> = {
  HIGH: { bars: 3, label: "High confidence", cls: "bg-conf-high text-white" },
  MEDIUM: { bars: 2, label: "Medium confidence", cls: "bg-conf-med text-white" },
  LOW: { bars: 1, label: "Low confidence", cls: "bg-conf-low text-white" },
  ESCALATE: { bars: 0, label: "Escalate", cls: "bg-conf-esc text-white" },
};

export function confidenceMeta(level: ConfidenceLevel) {
  return CONF[level];
}

/** Confidence reads by bar count and words, never by color alone. */
export function ConfidenceBars({ level, className = "" }: { level: ConfidenceLevel; className?: string }) {
  const c = CONF[level];
  if (level === "ESCALATE") return <AlertIcon className={["h-4 w-4", className].join(" ")} />;
  return (
    <span aria-hidden className={["inline-flex items-end gap-[2px]", className].join(" ")}>
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className={["w-[4px] rounded-[1px]", i < c.bars ? "bg-current" : "bg-current opacity-35"].join(" ")}
          style={{ height: 6 + i * 3 }}
        />
      ))}
    </span>
  );
}

export function ConfidenceTag({ level, raw }: { level: ConfidenceLevel | null; raw?: string }) {
  if (!level) {
    if (!raw) return null;
    return (
      <span className="inline-flex items-center gap-2 rounded-md bg-tint px-2.5 py-1 font-cond text-[14px] font-semibold uppercase tracking-[0.04em] text-ink-2">
        {raw}
      </span>
    );
  }
  const c = CONF[level];
  return (
    <span
      className={[
        "inline-flex items-center gap-2 rounded-md px-2.5 py-1 font-cond text-[15px] font-semibold uppercase leading-none tracking-[0.04em]",
        c.cls,
      ].join(" ")}
    >
      <ConfidenceBars level={level} />
      {c.label}
    </span>
  );
}
