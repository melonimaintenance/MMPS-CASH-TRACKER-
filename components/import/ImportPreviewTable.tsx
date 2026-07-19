"use client";

import { Button } from "@/components/ui/Button";
import { ClientMatchPrompt } from "./ClientMatchPrompt";
import { fmt } from "@/lib/utils/currency";
import type { ImportGroup } from "@/lib/import/parse";
import type { Client } from "@/lib/types/domain";
import type { ImportGroupDecision } from "@/lib/data/import";

export function ImportPreviewTable({
  groups,
  existingClients,
  decisions,
  onDecisionChange,
  onCommit,
  onCancel,
  committing,
}: {
  groups: ImportGroup[];
  existingClients: Client[];
  decisions: ImportGroupDecision[];
  onDecisionChange: (index: number, decision: ImportGroupDecision) => void;
  onCommit: () => void;
  onCancel: () => void;
  committing: boolean;
}) {
  const totalJobs = groups.reduce((a, g) => a + g.entries.length, 0);
  const toImport = decisions.filter((d) => d.action !== "skip").reduce((a, d) => a + d.entries.length, 0);
  const newClients = decisions.filter((d) => d.action === "create").length;
  const matchInvalid = decisions.some((d) => d.action === "match" && !d.clientId);

  return (
    <div>
      <div className="glass rounded-xl p-3.5 mb-3">
        <div className="text-sm font-semibold mb-1">Dry run summary</div>
        <div className="text-xs text-muted">
          {toImport} of {totalJobs} jobs will be imported · {newClients} new client{newClients === 1 ? "" : "s"} will
          be created
        </div>
        <div className="text-xs text-muted mt-1">Total income across all groups: {fmt(groups.reduce((a, g) => a + g.totalIncome, 0))}</div>
      </div>

      {groups.map((group, i) => (
        <ClientMatchPrompt
          key={group.key}
          group={group}
          existingClients={existingClients}
          decision={decisions[i]}
          onChange={(d) => onDecisionChange(i, d)}
        />
      ))}

      <div className="flex gap-2 mt-3">
        <Button type="button" variant="cancel" className="flex-1" onClick={onCancel} disabled={committing}>
          Start over
        </Button>
        <Button type="button" variant="green" className="flex-[2]" onClick={onCommit} disabled={committing || matchInvalid}>
          {committing ? "Importing…" : "Import jobs"}
        </Button>
      </div>
      {matchInvalid && <div className="text-[#FF6B5B] text-xs mt-2">Pick a client for every group set to &quot;Match existing&quot;.</div>}
    </div>
  );
}
