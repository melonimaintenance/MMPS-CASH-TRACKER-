import { fmt, exGst, gstComponent } from "@/lib/utils/currency";
import type { Period, PeriodRange } from "@/lib/utils/dates";

export function HeroProfitCard({
  period,
  range,
  income,
  materials,
  labor,
  onOpen,
}: {
  period: Period;
  range: PeriodRange;
  income: number;
  materials: number;
  labor: number;
  onOpen: () => void;
}) {
  const profit = income - materials - labor;
  const isFy = period === "fy";

  return (
    <div
      onClick={onOpen}
      className="rounded-2xl p-[18px] px-5 mb-3 border cursor-pointer"
      style={{
        background: "linear-gradient(135deg,#0F3D2A 0%,#0A2A1E 100%)",
        borderColor: "rgba(46,204,113,.35)",
        boxShadow: "0 10px 32px -10px rgba(46,204,113,.3)",
      }}
    >
      <div className="font-mono text-[9px] tracking-[0.2em] uppercase text-green mb-1">
        Gross profit — {range.label}
      </div>
      <div className="text-[36px] font-extrabold leading-none mb-3" style={{ color: profit >= 0 ? "var(--lime)" : "var(--red)" }}>
        {fmt(profit)}
      </div>
      <div className="grid grid-cols-3 gap-2">
        <SubStat label="Income" value={fmt(income)} color="var(--lime)" />
        <SubStat label="Materials" value={fmt(materials)} color="var(--orange)" />
        <SubStat label="Labor" value={fmt(labor)} color="var(--purple-l)" />
      </div>

      {isFy && (
        <>
          <div className="flex gap-2 mt-2.5">
            <div
              className="flex-1 rounded-[10px] p-2.5 px-3"
              style={{ background: "rgba(168,224,99,0.12)", border: "1px solid rgba(168,224,99,0.25)" }}
            >
              <div className="font-mono text-[9px] tracking-widest uppercase text-lime mb-0.5">FY Total Income</div>
              <div className="text-xl font-extrabold text-lime">{fmt(income)}</div>
            </div>
            <div
              className="flex-1 rounded-[10px] p-2.5 px-3"
              style={{ background: "rgba(26,188,156,0.12)", border: "1px solid rgba(26,188,156,0.25)" }}
            >
              <div className="font-mono text-[9px] tracking-widest uppercase text-teal mb-0.5">FY Net Profit</div>
              <div className="text-xl font-extrabold text-teal">{fmt(profit)}</div>
            </div>
          </div>

          <div
            className="mt-3 rounded-[10px] p-2.5 px-3 flex flex-col gap-1"
            style={{ background: "rgba(26,188,156,0.12)", border: "1px solid rgba(26,188,156,0.3)" }}
          >
            <div className="font-mono text-[9px] tracking-widest uppercase text-teal mb-1">GST estimate this FY</div>
            <div className="flex justify-between items-center">
              <div>
                <div className="text-[22px] font-extrabold text-teal">{fmt(gstComponent(income))}</div>
                <div className="font-mono text-[9px] text-muted mt-0.5">11% of your FY income</div>
              </div>
              <div className="text-right">
                <div className="font-mono text-[9px] text-muted">FY income (inc GST)</div>
                <div className="text-sm font-bold text-lime">{fmt(income)}</div>
                <div className="font-mono text-[9px] text-muted mt-1">Ex GST</div>
                <div className="text-sm font-bold text-cream">{fmt(exGst(income))}</div>
              </div>
            </div>
            <div className="font-mono text-[8px] text-muted mt-1.5 leading-snug">
              Estimates based on income you&apos;ve logged here — not a record of actual bank/EFT receipts or a
              substitute for real accounting.
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function SubStat({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div className="text-center rounded-[10px] py-2 px-1" style={{ background: "rgba(0,0,0,.2)" }}>
      <div className="font-mono text-[8px] tracking-wide uppercase text-muted mb-0.5">{label}</div>
      <div className="text-sm font-extrabold" style={{ color }}>
        {value}
      </div>
    </div>
  );
}
