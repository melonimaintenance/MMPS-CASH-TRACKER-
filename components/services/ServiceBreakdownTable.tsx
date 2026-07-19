import { GlassCard } from "@/components/ui/GlassCard";
import { fmt } from "@/lib/utils/currency";
import type { CategoryBreakdownEntry } from "@/lib/utils/dashboard-calc";

export function ServiceBreakdownTable({ services }: { services: CategoryBreakdownEntry[] }) {
  const totalIncome = services.reduce((a, s) => a + s.income, 0);

  return (
    <GlassCard className="rounded-2xl overflow-hidden">
      <div className="grid grid-cols-4 px-3.5 py-1.5 border-b border-line">
        {["Service", "Jobs", "Income", "Profit"].map((h, i) => (
          <div key={h} className={`font-mono text-[9px] tracking-widest uppercase text-muted ${i > 0 ? "text-right" : ""}`}>
            {h}
          </div>
        ))}
      </div>
      {services.map((s, i) => {
        const pct = totalIncome > 0 ? Math.round((s.income / totalIncome) * 100) : 0;
        return (
          <div key={s.id} className={`px-3.5 py-3 ${i === services.length - 1 ? "" : "border-b border-line"}`}>
            <div className="flex justify-between items-center gap-2.5 mb-1.5">
              <div className="flex items-center gap-2 min-w-0">
                <span className="w-2.5 h-2.5 rounded-full inline-block shrink-0" style={{ background: s.color }} />
                <span className="text-sm font-bold text-white">{s.label}</span>
              </div>
              <div className="flex gap-3 shrink-0 items-center">
                <span className="font-mono text-[11px] text-muted">{s.count}</span>
                <span className="text-sm font-bold" style={{ color: s.color }}>
                  {fmt(s.income)}
                </span>
                <span className="text-sm font-bold" style={{ color: s.profit >= 0 ? "var(--teal)" : "var(--red)" }}>
                  {fmt(s.profit)}
                </span>
              </div>
            </div>
            <div className="h-[5px] rounded overflow-hidden" style={{ background: "var(--line)" }}>
              <div className="h-full rounded transition-all" style={{ background: s.color, width: `${pct}%` }} />
            </div>
            <div className="font-mono text-[9px] text-muted mt-1">{pct}% of income</div>
          </div>
        );
      })}
    </GlassCard>
  );
}
