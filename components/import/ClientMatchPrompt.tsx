"use client";

import { fmt } from "@/lib/utils/currency";
import type { ImportGroup } from "@/lib/import/parse";
import type { Client } from "@/lib/types/domain";
import type { ImportGroupDecision } from "@/lib/data/import";

export function ClientMatchPrompt({
  group,
  existingClients,
  decision,
  onChange,
}: {
  group: ImportGroup;
  existingClients: Client[];
  decision: ImportGroupDecision;
  onChange: (decision: ImportGroupDecision) => void;
}) {
  return (
    <div className="glass rounded-xl p-3.5 mb-2.5">
      <div className="flex justify-between items-start gap-2 mb-2">
        <div className="min-w-0">
          <div className="text-sm font-semibold text-white truncate">{group.displayName}</div>
          <div className="text-xs text-muted mt-0.5">
            {group.entries.length} job{group.entries.length === 1 ? "" : "s"} · {fmt(group.totalIncome)}
          </div>
        </div>
      </div>

      <div className="flex gap-1.5 mb-2">
        {(["create", "match", "skip"] as const).map((action) => (
          <button
            key={action}
            type="button"
            onClick={() => onChange({ ...decision, action, clientId: action === "match" ? decision.clientId : undefined })}
            className={`flex-1 py-1.5 rounded-lg border font-mono text-[10px] tracking-widest uppercase cursor-pointer ${
              decision.action === action ? "text-lime border-lime" : "text-muted border-edge bg-transparent"
            }`}
            style={decision.action === action ? { background: "rgba(168,224,99,.15)" } : undefined}
          >
            {action === "create" ? "New client" : action === "match" ? "Match existing" : "Skip"}
          </button>
        ))}
      </div>

      {decision.action === "match" && (
        <select
          value={decision.clientId ?? ""}
          onChange={(e) => onChange({ ...decision, clientId: e.target.value || undefined })}
          className="w-full border border-edge rounded-[9px] p-2.5 text-sm bg-[#152844] text-cream"
        >
          <option value="">Choose a client…</option>
          {existingClients.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      )}
    </div>
  );
}
