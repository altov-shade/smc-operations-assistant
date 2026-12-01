// Client-safe zone model: each knowledge-base manual is an access "zone",
// identified by a printed code and a color, the way a credential marks access.

export type ZoneCode = "OPS" | "WX" | "CRD" | "FAN";

export type Zone = {
  code: ZoneCode;
  /** Short name for tight spaces (chips, legends). */
  short: string;
  /** Hex used for marks: fills, swatches, bars. Never as a text color. */
  color: string;
  /** Text color that passes 4.5:1 when printed on the zone fill. */
  on: string;
  /** Matches how the assistant cites this manual in free text. */
  match: RegExp;
  /** Knowledge-base file this zone is read from. */
  file: string;
};

export const ZONES: Zone[] = [
  {
    code: "OPS",
    short: "Operations Manual",
    color: "#B8860B",
    on: "#0B1F3A",
    match: /operations\s+manual/i,
    file: "championship-operations-manual.md",
  },
  {
    code: "WX",
    short: "Weather & Emergency",
    color: "#2569B8",
    on: "#FFFFFF",
    match: /weather\s*(?:&|and)\s*emergency/i,
    file: "weather-emergency-guide.md",
  },
  {
    code: "CRD",
    short: "Credentialing",
    color: "#BF4420",
    on: "#FFFFFF",
    match: /credential(?:ing)?\s+polic/i,
    file: "credentialing-policies.md",
  },
  {
    code: "FAN",
    short: "Fan Experience",
    color: "#1E9A88",
    on: "#0B1F3A",
    match: /fan\s+experience/i,
    file: "fan-experience-standards.md",
  },
];

export const ZONE_BY_CODE: Record<ZoneCode, Zone> = Object.fromEntries(
  ZONES.map((z) => [z.code, z]),
) as Record<ZoneCode, Zone>;

export type SourceSection = {
  id: string;
  title: string;
  body: string;
};

export type SourceDoc = {
  code: ZoneCode;
  title: string;
  tier: "Primary" | "Secondary" | "Supplemental" | null;
  sections: SourceSection[];
};

export function sectionId(code: ZoneCode, title: string): string {
  return `${code.toLowerCase()}-${title
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")}`;
}

/** Strip the conference prefix for display: "Southern Metro Conference X" -> "X". */
export function displayTitle(title: string): string {
  return title.replace(/^(?:southern metro conference|smc)\s+/i, "").trim();
}

export function zoneForText(text: string): Zone | null {
  return ZONES.find((z) => z.match.test(text)) ?? null;
}

export type Citation = {
  zone: Zone | null;
  /** Section id when the cited section exists in the library. */
  sectionId: string | null;
  sectionTitle: string | null;
  raw: string;
};

/**
 * Resolve a free-text citation such as "SMC Weather & Emergency Guide | Lightning Policy"
 * to a zone and, where possible, a library section.
 */
export function resolveCitation(raw: string, docs: SourceDoc[]): Citation {
  const text = raw.replace(/^\[|\]$/g, "").trim();
  const [docPart, ...rest] = text.split("|");
  const zone = zoneForText(docPart) ?? zoneForText(text);
  let sectionTitle: string | null = null;
  let id: string | null = null;
  if (zone) {
    const doc = docs.find((d) => d.code === zone.code);
    const haystack = (rest.join("|") || text).toLowerCase();
    const hit = doc?.sections.find((s) => haystack.includes(s.title.toLowerCase()));
    if (hit) {
      sectionTitle = hit.title;
      id = hit.id;
    } else if (rest.length) {
      sectionTitle = rest.join("|").trim() || null;
    }
  }
  return { zone, sectionId: id, sectionTitle, raw: text };
}
