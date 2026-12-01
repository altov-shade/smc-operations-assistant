import fs from "node:fs";
import path from "node:path";
import { ZONES, sectionId, type SourceDoc } from "./zones";

/**
 * Read the knowledge-base manuals for the Sources library. Read-only; the
 * chat route keeps its own loader in lib/knowledge-base.ts.
 */
export function loadSourceDocs(): SourceDoc[] {
  const dir = path.join(process.cwd(), "knowledge-base");
  return ZONES.flatMap((zone) => {
    const file = path.join(dir, zone.file);
    if (!fs.existsSync(file)) return [];
    const text = fs.readFileSync(file, "utf8");
    const lines = text.split(/\r?\n/);
    const title = (lines[0] ?? zone.short).replace(/^#\s*/, "").trim();
    const tierMatch = text.match(/^Tier:\s*(\w+)/im);
    const tierRaw = tierMatch?.[1]?.toLowerCase();
    const tier =
      tierRaw === "primary"
        ? "Primary"
        : tierRaw === "secondary"
          ? "Secondary"
          : tierRaw === "supplemental"
            ? "Supplemental"
            : null;

    const sections: SourceDoc["sections"] = [];
    let current: { title: string; body: string[] } | null = null;
    for (const line of lines.slice(1)) {
      const h = line.match(/^##\s+(.+)/);
      if (h) {
        if (current) sections.push(finish(current));
        current = { title: h[1].trim(), body: [] };
      } else if (current) {
        current.body.push(line);
      }
    }
    if (current) sections.push(finish(current));

    function finish(s: { title: string; body: string[] }) {
      return {
        id: sectionId(zone.code, s.title),
        title: s.title,
        body: s.body.join("\n").trim(),
      };
    }

    return [{ code: zone.code, title, tier, sections }];
  });
}
