"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { findOrCreateClientByName } from "@/lib/data/clients";
import { createJob } from "@/lib/data/jobs";
import type { LegacyEntry } from "@/lib/import/parse";
import type { CategoryId } from "@/lib/types/domain";

export interface ImportGroupDecision {
  key: string;
  action: "create" | "match" | "skip";
  clientId?: string;
  entries: LegacyEntry[];
}

export interface ImportSummary {
  clientsTouched: number;
  jobsCreated: number;
  jobsSkipped: number;
}

// Commits the user's reviewed import groups. Idempotent: entries whose
// legacy `id` (from the old localStorage export) already exists as a
// jobs.legacy_id for this user are skipped, so re-uploading the same file
// twice — or resuming after a partial import — never creates duplicates.
export async function commitImportGroups(groups: ImportGroupDecision[]): Promise<ImportSummary> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not signed in.");

  const allLegacyIds = groups.flatMap((g) => g.entries.map((e) => e.id));
  const { data: existingRows, error: existingError } = await supabase
    .from("jobs")
    .select("legacy_id")
    .in("legacy_id", allLegacyIds.length ? allLegacyIds : ["__none__"]);
  if (existingError) throw new Error(existingError.message);
  const alreadyImported = new Set((existingRows ?? []).map((r) => r.legacy_id));

  let clientsTouched = 0;
  let jobsCreated = 0;
  let jobsSkipped = 0;

  for (const group of groups) {
    if (group.action === "skip") {
      jobsSkipped += group.entries.length;
      continue;
    }

    const client =
      group.action === "match" && group.clientId
        ? { id: group.clientId }
        : await findOrCreateClientByName(group.key);
    clientsTouched += 1;

    for (const entry of group.entries) {
      if (alreadyImported.has(entry.id)) {
        jobsSkipped += 1;
        continue;
      }
      await createJob(
        {
          clientId: client.id,
          categoryId: entry.category as CategoryId,
          description: "",
          jobDate: entry.date,
          income: entry.income || 0,
          materials: entry.materials || 0,
          labor: entry.labor || 0,
          laborLabel: entry.laborTag || "",
        },
        entry.id,
      );
      jobsCreated += 1;
    }
  }

  revalidatePath("/dashboard");
  revalidatePath("/jobs");
  revalidatePath("/clients");
  revalidatePath("/services");

  return { clientsTouched, jobsCreated, jobsSkipped };
}
