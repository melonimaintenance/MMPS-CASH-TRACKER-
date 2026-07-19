"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { GlassCard } from "@/components/ui/GlassCard";
import { fmt } from "@/lib/utils/currency";
import type { Client, JobFinancials } from "@/lib/types/domain";

type SortBy = "income" | "name";

export function ClientList({ clients, jobs }: { clients: Client[]; jobs: JobFinancials[] }) {
  const [sortBy, setSortBy] = useState<SortBy>("income");

  const rows = useMemo(() => {
    const totals = new Map<string, { income: number; profit: number; count: number }>();
    jobs.forEach((j) => {
      const t = totals.get(j.clientId) ?? { income: 0, profit: 0, count: 0 };
      t.income += j.income;
      t.profit += j.profit;
      t.count += 1;
      totals.set(j.clientId, t);
    });
    const list = clients.map((c) => ({ client: c, ...(totals.get(c.id) ?? { income: 0, profit: 0, count: 0 }) }));
    if (sortBy === "income") return list.sort((a, b) => b.income - a.income);
    return list.sort((a, b) => a.client.name.localeCompare(b.client.name));
  }, [clients, jobs, sortBy]);

  if (!clients.length) {
    return (
      <div className="text-muted italic text-center py-10 text-sm">
        No clients yet — add one from the job wizard or the button above.
      </div>
    );
  }

  return (
    <div>
      <div className="flex gap-1.5 mb-3">
        {(["income", "name"] as SortBy[]).map((opt) => (
          <button
            key={opt}
            type="button"
            onClick={() => setSortBy(opt)}
            className={`flex-1 py-1.5 rounded-[10px] border font-mono text-[10px] tracking-widest uppercase cursor-pointer ${
              sortBy === opt ? "text-lime border-lime" : "text-muted border-edge bg-transparent"
            }`}
            style={sortBy === opt ? { background: "rgba(168,224,99,.15)" } : undefined}
          >
            Sort by {opt}
          </button>
        ))}
      </div>

      <GlassCard className="rounded-2xl overflow-hidden">
        {rows.map((row, i) => (
          <Link
            key={row.client.id}
            href={`/clients/${row.client.id}`}
            className={`flex justify-between items-center gap-2.5 px-3.5 py-3 ${i === rows.length - 1 ? "" : "border-b border-line"}`}
          >
            <div className="min-w-0">
              <div className="text-sm font-semibold text-white truncate">{row.client.name}</div>
              <div className="font-mono text-[10px] text-muted mt-0.5">
                {row.count} job{row.count === 1 ? "" : "s"}
              </div>
            </div>
            <div className="text-right shrink-0">
              <div className="text-sm font-extrabold text-lime">{fmt(row.income)}</div>
              <div className="text-[11px] font-bold" style={{ color: row.profit >= 0 ? "var(--teal)" : "var(--red)" }}>
                {fmt(row.profit)}
              </div>
            </div>
          </Link>
        ))}
      </GlassCard>
    </div>
  );
}
