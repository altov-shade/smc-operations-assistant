import { resolveCitation, type Citation, type SourceDoc, type ZoneCode } from "./zones";

/* ---------- Defense-in-depth content sanitizer (unchanged) ---------- */

const LEAK_PATTERNS: RegExp[] = [
  /sk-ant-[A-Za-z0-9_-]{8,}/i, // Anthropic API key
  /\bcurl\s+(?:-|https?:\/\/)/i, // curl invocation
  /--header\s+["']/i, // curl --header flag
  /\s-H\s+["'][^"']+:/i, // curl -H short flag with header
  /["']x-api-key["']\s*:/i, // raw header JSON
  /["']anthropic-version["']\s*:/i, // raw API request payload
  /Headers\.append/i, // fetch internal error
  /\bat\s+[\w$.<>]+\s+\([^)]+:\d+:\d+\)/, // stack trace frame
  /\bTypeError:|\bSyntaxError:|\bReferenceError:/i, // raw error class
];

export function looksLikeLeakedDebugOutput(text: string): boolean {
  if (!text) return false;
  return LEAK_PATTERNS.some((re) => re.test(text));
}

/* ---------- Response parsing (unchanged logic) ---------- */

export type ParsedSection = {
  heading: string | null;
  lines: string[];
};

export type ParsedResponse = {
  confidence?: string;
  sections: ParsedSection[];
};

const SECTION_LABELS = [
  "PRIMARY GUIDANCE SOURCE",
  "EVENT OPERATIONS GUIDANCE",
  "SUPPORTING SOURCES",
  "CONFIDENCE",
  "OPEN QUESTIONS",
  "KEY PROCEDURAL LANGUAGE",
  "EVENT STAFF TAKEAWAYS",
] as const;

export function parseResponse(text: string): ParsedResponse {
  if (!text) return { sections: [] };
  const lines = text.split(/\r?\n/);
  const sections: ParsedSection[] = [{ heading: null, lines: [] }];

  for (const raw of lines) {
    const trimmed = raw.trim();
    const heading = SECTION_LABELS.find(
      (label) => trimmed === `${label}:` || trimmed.toUpperCase() === `${label}:`,
    );
    if (heading) {
      sections.push({ heading, lines: [] });
    } else {
      sections[sections.length - 1].lines.push(raw);
    }
  }

  // Extract confidence value and drop the section
  let confidence: string | undefined;
  const out: ParsedSection[] = [];
  for (const s of sections) {
    if (s.heading === "CONFIDENCE") {
      const first = s.lines.map((l) => l.trim()).find((l) => l.length > 0);
      if (first) {
        confidence = first
          .replace(/^\[/, "")
          .replace(/\]$/, "")
          .split(/[\s/]+/)[0]
          .trim();
      }
      continue;
    }
    if (s.heading === null && s.lines.every((l) => l.trim().length === 0)) continue;
    out.push(s);
  }

  return { confidence, sections: out };
}

export function extractBullets(lines: string[]): string[] {
  const out: string[] = [];
  for (const raw of lines) {
    const t = raw.trim();
    if (!t) continue;
    if (t.startsWith("•") || t.startsWith("- ") || t.startsWith("* ")) {
      out.push(t.replace(/^[•\-\*]\s*/, ""));
    }
  }
  return out;
}

export type SubSource = { label: string; citation: string; body: string };

export function splitSupportingSources(lines: string[]): SubSource[] {
  const subs: SubSource[] = [];
  let current: SubSource | null = null;
  let mode: "citation" | "guidance" | "body" = "citation";

  for (const raw of lines) {
    const t = raw.trim();
    const labelMatch = t.match(/^SOURCE\s*\d+\s*:?$/i);
    if (labelMatch) {
      if (current) subs.push(current);
      current = { label: t.replace(/:$/, ""), citation: "", body: "" };
      mode = "citation";
      continue;
    }
    if (!current) continue;
    if (/^GUIDANCE\s*:?$/i.test(t)) {
      mode = "body";
      continue;
    }
    if (!t) continue;
    if (mode === "citation" && !current.citation) {
      current.citation = t.replace(/^\[|\]$/g, "");
      mode = "guidance";
    } else {
      current.body = current.body ? `${current.body} ${t}` : t;
    }
  }
  if (current) subs.push(current);
  return subs;
}

/* ---------- Answer analysis for zones, coverage and the session view ---------- */

export type ConfidenceLevel = "HIGH" | "MEDIUM" | "LOW" | "ESCALATE";

export function normalizeConfidence(v?: string): ConfidenceLevel | null {
  const u = (v ?? "").toUpperCase();
  return u === "HIGH" || u === "MEDIUM" || u === "LOW" || u === "ESCALATE" ? u : null;
}

export type AnswerAnalysis = {
  unsafe: boolean;
  parsed: ParsedResponse;
  confidence: ConfidenceLevel | null;
  primary: Citation | null;
  supporting: { sub: SubSource; citation: Citation }[];
  zones: Set<ZoneCode>;
  sectionIds: Set<string>;
};

export function analyzeAnswer(content: string, docs: SourceDoc[]): AnswerAnalysis {
  const unsafe = looksLikeLeakedDebugOutput(content);
  const parsed = unsafe ? { sections: [] } : parseResponse(content);
  const zones = new Set<ZoneCode>();
  const sectionIds = new Set<string>();
  let primary: Citation | null = null;
  const supporting: AnswerAnalysis["supporting"] = [];

  const note = (c: Citation) => {
    if (c.zone) zones.add(c.zone.code);
    if (c.sectionId) sectionIds.add(c.sectionId);
  };

  for (const s of parsed.sections) {
    if (s.heading === "PRIMARY GUIDANCE SOURCE") {
      const value = s.lines.find((l) => l.trim().length > 0)?.trim() ?? "";
      if (value) {
        primary = resolveCitation(value, docs);
        note(primary);
      }
    } else if (s.heading === "SUPPORTING SOURCES") {
      for (const sub of splitSupportingSources(s.lines)) {
        const citation = resolveCitation(sub.citation, docs);
        note(citation);
        supporting.push({ sub, citation });
      }
    }
  }

  return {
    unsafe,
    parsed,
    confidence: normalizeConfidence(parsed.confidence),
    primary,
    supporting,
    zones,
    sectionIds,
  };
}
