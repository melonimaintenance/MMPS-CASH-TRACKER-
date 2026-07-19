import { z } from "zod";
import type { CategoryId } from "@/lib/types/domain";

const VALID_CATEGORIES: CategoryId[] = ["mowing", "landscaping", "maintenance", "pressure", "handyman", "other"];

// Matches the flat entry shape the old localStorage app exported
// (see index.html's exportData()/STORE_KEY).
const legacyEntrySchema = z.object({
  id: z.string(),
  date: z.string(),
  desc: z.string().optional().default(""),
  category: z.string().optional().default("other"),
  income: z.coerce.number().optional().default(0),
  materials: z.coerce.number().optional().default(0),
  labor: z.coerce.number().optional().default(0),
  laborTag: z.string().optional().default(""),
});

const legacyExportSchema = z.array(legacyEntrySchema);

export type LegacyEntry = z.infer<typeof legacyEntrySchema>;

export interface ParseResult {
  entries: LegacyEntry[];
  error: string | null;
}

export function parseLegacyExport(raw: string): ParseResult {
  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    return { entries: [], error: "That file isn't valid JSON." };
  }

  const result = legacyExportSchema.safeParse(json);
  if (!result.success) {
    return { entries: [], error: "That doesn't look like a Meloni Cash Flow export file." };
  }

  const entries = result.data.map((e) => ({
    ...e,
    category: (VALID_CATEGORIES.includes(e.category as CategoryId) ? e.category : "other") as string,
  }));

  return { entries, error: null };
}

export interface ImportGroup {
  key: string;
  displayName: string;
  entries: LegacyEntry[];
  totalIncome: number;
}

// Groups legacy entries by their trimmed `desc` field (the old app's
// stand-in for a client name) so the user can map each group onto a real
// client during import.
export function groupEntriesByDesc(entries: LegacyEntry[]): ImportGroup[] {
  const map = new Map<string, LegacyEntry[]>();
  entries.forEach((e) => {
    const key = e.desc.trim() || "Unspecified";
    const list = map.get(key) ?? [];
    list.push(e);
    map.set(key, list);
  });

  return Array.from(map.entries())
    .map(([key, groupEntries]) => ({
      key,
      displayName: key,
      entries: groupEntries,
      totalIncome: groupEntries.reduce((a, e) => a + (e.income || 0), 0),
    }))
    .sort((a, b) => b.totalIncome - a.totalIncome);
}
