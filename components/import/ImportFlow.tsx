"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ImportUploader } from "./ImportUploader";
import { ImportPreviewTable } from "./ImportPreviewTable";
import { GlassCard } from "@/components/ui/GlassCard";
import { Button } from "@/components/ui/Button";
import { groupEntriesByDesc, type LegacyEntry, type ImportGroup } from "@/lib/import/parse";
import { commitImportGroups, type ImportGroupDecision, type ImportSummary } from "@/lib/data/import";
import type { Client } from "@/lib/types/domain";

type Stage = "upload" | "preview" | "done";

export function ImportFlow({ existingClients }: { existingClients: Client[] }) {
  const router = useRouter();
  const [stage, setStage] = useState<Stage>("upload");
  const [groups, setGroups] = useState<ImportGroup[]>([]);
  const [decisions, setDecisions] = useState<ImportGroupDecision[]>([]);
  const [summary, setSummary] = useState<ImportSummary | null>(null);
  const [committing, startCommitting] = useTransition();

  function handleParsed(entries: LegacyEntry[]) {
    const grouped = groupEntriesByDesc(entries);
    setGroups(grouped);
    setDecisions(
      grouped.map((g) => {
        const exactMatch = existingClients.find((c) => c.name.toLowerCase() === g.key.toLowerCase());
        return exactMatch
          ? { key: g.key, action: "match", clientId: exactMatch.id, entries: g.entries }
          : { key: g.key, action: "create", entries: g.entries };
      }),
    );
    setStage("preview");
  }

  function handleCommit() {
    startCommitting(async () => {
      const result = await commitImportGroups(decisions);
      setSummary(result);
      setStage("done");
    });
  }

  function reset() {
    setGroups([]);
    setDecisions([]);
    setSummary(null);
    setStage("upload");
  }

  if (stage === "upload") {
    return <ImportUploader onParsed={handleParsed} />;
  }

  if (stage === "preview") {
    return (
      <ImportPreviewTable
        groups={groups}
        existingClients={existingClients}
        decisions={decisions}
        onDecisionChange={(i, d) => setDecisions((prev) => prev.map((x, idx) => (idx === i ? d : x)))}
        onCommit={handleCommit}
        onCancel={reset}
        committing={committing}
      />
    );
  }

  return (
    <GlassCard className="rounded-2xl p-5 text-center">
      <div className="text-lg font-bold text-lime mb-2">Import complete</div>
      <div className="text-sm text-muted mb-1">{summary?.jobsCreated} jobs imported</div>
      <div className="text-sm text-muted mb-1">{summary?.clientsTouched} client groups matched or created</div>
      {!!summary?.jobsSkipped && (
        <div className="text-sm text-muted mb-1">{summary.jobsSkipped} jobs skipped (already imported, or set to skip)</div>
      )}
      <div className="flex gap-2 mt-4">
        <Button type="button" variant="cancel" className="flex-1" onClick={reset}>
          Import another file
        </Button>
        <Button type="button" variant="green" className="flex-[2]" onClick={() => router.push("/dashboard")}>
          Go to dashboard
        </Button>
      </div>
    </GlassCard>
  );
}
