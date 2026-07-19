"use client";

import { useMemo, useState } from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend,
  type ChartOptions,
} from "chart.js";
import { Bar } from "react-chartjs-2";
import { Modal } from "@/components/ui/Modal";
import { fmt } from "@/lib/utils/currency";
import {
  startOfFY,
  startOfWeek,
  fyLabel,
  fmtDate,
  fmtShort,
  MONTHS_SHORT,
  MONTHS_FULL,
  DAYS_SHORT,
  type Period,
} from "@/lib/utils/dates";
import { sumField, jobsInRange, getCategoryBreakdown } from "@/lib/utils/dashboard-calc";
import type { Category, JobFinancials } from "@/lib/types/domain";

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

type Level = "fy" | "month" | "week";
interface StackEntry {
  level: Level;
  refDate: Date;
}
interface ChartPoint {
  label: string;
  income: number;
  materials: number;
  labor: number;
  profit: number;
  start: Date;
  end: Date;
}

function buildLevel(level: Level, refDate: Date, jobs: JobFinancials[]) {
  let rangeStart: Date, rangeEnd: Date, title: string, sub: string;
  let chartData: ChartPoint[];

  if (level === "fy") {
    rangeStart = startOfFY(refDate);
    rangeEnd = new Date(rangeStart.getFullYear() + 1, rangeStart.getMonth(), 1);
    title = fyLabel(refDate);
    sub = "Financial Year";
    chartData = Array.from({ length: 12 }, (_, i) => {
      const s = new Date(rangeStart.getFullYear(), rangeStart.getMonth() + i, 1);
      const e = new Date(rangeStart.getFullYear(), rangeStart.getMonth() + i + 1, 1);
      return {
        label: MONTHS_SHORT[s.getMonth()],
        income: sumField(jobs, s, e, "income"),
        materials: sumField(jobs, s, e, "materials"),
        labor: sumField(jobs, s, e, "labor"),
        profit: sumField(jobs, s, e, "income") - sumField(jobs, s, e, "materials") - sumField(jobs, s, e, "labor"),
        start: s,
        end: e,
      };
    });
  } else if (level === "month") {
    const y = refDate.getFullYear();
    const m = refDate.getMonth();
    rangeStart = new Date(y, m, 1);
    rangeEnd = new Date(y, m + 1, 1);
    title = `${MONTHS_FULL[m]} ${y}`;
    sub = "Month";
    const days = new Date(y, m + 1, 0).getDate();
    chartData = Array.from({ length: days }, (_, i) => {
      const s = new Date(y, m, i + 1);
      const e = new Date(y, m, i + 2);
      return {
        label: String(i + 1),
        income: sumField(jobs, s, e, "income"),
        materials: sumField(jobs, s, e, "materials"),
        labor: sumField(jobs, s, e, "labor"),
        profit: sumField(jobs, s, e, "income") - sumField(jobs, s, e, "materials") - sumField(jobs, s, e, "labor"),
        start: s,
        end: e,
      };
    });
  } else {
    rangeStart = startOfWeek(refDate);
    rangeEnd = new Date(rangeStart);
    rangeEnd.setDate(rangeEnd.getDate() + 7);
    const last = new Date(rangeEnd);
    last.setDate(last.getDate() - 1);
    title = `${fmtShort(rangeStart)} – ${fmtShort(last)}`;
    sub = "Week";
    chartData = Array.from({ length: 7 }, (_, i) => {
      const s = new Date(rangeStart);
      s.setDate(s.getDate() + i);
      const e = new Date(s);
      e.setDate(e.getDate() + 1);
      return {
        label: DAYS_SHORT[i],
        income: sumField(jobs, s, e, "income"),
        materials: sumField(jobs, s, e, "materials"),
        labor: sumField(jobs, s, e, "labor"),
        profit: sumField(jobs, s, e, "income") - sumField(jobs, s, e, "materials") - sumField(jobs, s, e, "labor"),
        start: s,
        end: e,
      };
    });
  }

  return { rangeStart, rangeEnd, title, sub, chartData };
}

export function DrilldownModal({
  open,
  onClose,
  initialPeriod,
  jobs,
  categories,
}: {
  open: boolean;
  onClose: () => void;
  initialPeriod: Period;
  jobs: JobFinancials[];
  categories: Category[];
}) {
  const [stack, setStack] = useState<StackEntry[]>([{ level: initialPeriod, refDate: new Date() }]);
  const [openJobId, setOpenJobId] = useState<string | null>(null);

  function handleClose() {
    setStack([{ level: initialPeriod, refDate: new Date() }]);
    setOpenJobId(null);
    onClose();
  }

  const current = stack[stack.length - 1];
  const { rangeStart, rangeEnd, title, sub, chartData } = useMemo(
    () => buildLevel(current.level, current.refDate, jobs),
    [current.level, current.refDate, jobs],
  );

  const periodJobs = useMemo(() => jobsInRange(jobs, rangeStart, rangeEnd), [jobs, rangeStart, rangeEnd]);
  const tI = periodJobs.reduce((a, j) => a + j.income, 0);
  const tM = periodJobs.reduce((a, j) => a + j.materials, 0);
  const tL = periodJobs.reduce((a, j) => a + j.labor, 0);
  const tP = tI - tM - tL;

  const catBreakdown = useMemo(
    () => getCategoryBreakdown(jobs, categories, rangeStart, rangeEnd),
    [jobs, categories, rangeStart, rangeEnd],
  );

  const categoryById = useMemo(() => new Map(categories.map((c) => [c.id, c])), [categories]);

  const data = {
    labels: chartData.map((d) => d.label),
    datasets: [
      { label: "Income", data: chartData.map((d) => d.income), backgroundColor: "#A8E063bb", borderRadius: 3 },
      { label: "Materials", data: chartData.map((d) => d.materials), backgroundColor: "#E8892Abb", borderRadius: 3 },
      { label: "Labor", data: chartData.map((d) => d.labor), backgroundColor: "#9B59B6bb", borderRadius: 3 },
      { label: "Profit", data: chartData.map((d) => d.profit), backgroundColor: "#1ABC9Cbb", borderRadius: 3 },
    ],
  };

  const options: ChartOptions<"bar"> = {
    responsive: true,
    maintainAspectRatio: false,
    onClick: (_evt, elements) => {
      if (!elements.length || current.level !== "fy") return;
      const point = chartData[elements[0].index];
      setStack((s) => [...s, { level: "month", refDate: point.start }]);
      setOpenJobId(null);
    },
    plugins: {
      legend: { labels: { color: "#7FA8D4", font: { size: 10 }, boxWidth: 10 } },
      tooltip: {
        callbacks: { label: (ctx) => `${ctx.dataset.label}: ${fmt(ctx.raw as number)}` },
        backgroundColor: "#1E3352",
        borderColor: "#2E4D7A",
        borderWidth: 1,
        titleColor: "#F0EAD6",
        bodyColor: "#F0EAD6",
      },
    },
    scales: {
      x: {
        ticks: {
          color: "#7FA8D4",
          font: { size: 9 },
          maxRotation: current.level === "month" ? 45 : 0,
          minRotation: current.level === "month" ? 45 : 0,
          autoSkip: true,
          maxTicksLimit: current.level === "month" ? 16 : 31,
        },
        grid: { display: false },
      },
      y: {
        ticks: { color: "#7FA8D4", font: { size: 9 }, callback: (v) => `$${v}` },
        grid: { color: "#2A4068" },
      },
    },
  };

  return (
    <Modal open={open} onClose={handleClose}>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          {stack.length > 1 && (
            <button
              type="button"
              onClick={() => setStack((s) => s.slice(0, -1))}
              className="w-[34px] h-[34px] border border-edge rounded-lg flex items-center justify-center cursor-pointer"
            >
              ◀
            </button>
          )}
          <div>
            <div className="font-mono text-[9px] tracking-[0.18em] uppercase text-muted">{sub}</div>
            <div className="text-lg font-extrabold">{title}</div>
          </div>
        </div>
        <button
          type="button"
          onClick={handleClose}
          className="w-[34px] h-[34px] border border-edge rounded-lg flex items-center justify-center cursor-pointer"
        >
          ✕
        </button>
      </div>

      <div className="grid grid-cols-4 gap-2 mb-4">
        <Tile label="Income" value={fmt(tI)} color="var(--lime)" />
        <Tile label="Materials" value={fmt(tM)} color="var(--orange)" />
        <Tile label="Labor" value={fmt(tL)} color="var(--purple-l)" />
        <Tile label="Profit" value={fmt(tP)} color={tP >= 0 ? "var(--teal)" : "var(--red)"} />
      </div>

      <div className="h-[210px] mb-1">
        <Bar data={data} options={options} />
      </div>
      <div className="text-[10px] text-muted text-center mb-4 italic">
        {current.level === "fy" ? "Tap a month to drill down" : " "}
      </div>

      {catBreakdown.length > 0 && (
        <>
          <div className="font-mono text-[10px] tracking-widest uppercase text-lime mb-2">By job type</div>
          <div className="glass rounded-xl overflow-hidden mb-4">
            <div className="grid grid-cols-4 px-3.5 py-1.5 border-b border-line">
              {["Category", "Jobs", "Income", "Profit"].map((h, i) => (
                <div
                  key={h}
                  className={`font-mono text-[8px] tracking-widest uppercase text-muted ${i > 0 ? "text-right" : ""}`}
                >
                  {h}
                </div>
              ))}
            </div>
            {catBreakdown.map((c, i) => (
              <div
                key={c.id}
                className={`grid grid-cols-4 gap-2 items-center px-3.5 py-2.5 ${i === catBreakdown.length - 1 ? "" : "border-b border-line"}`}
              >
                <div className="flex items-center">
                  <span className="w-2 h-2 rounded-full mr-1.5 inline-block" style={{ background: c.color }} />
                  <span className="text-sm">{c.label}</span>
                </div>
                <div className="text-xs text-muted text-right">{c.count}</div>
                <div className="text-xs font-bold text-right" style={{ color: c.color }}>
                  {fmt(c.income)}
                </div>
                <div className="text-xs font-bold text-right" style={{ color: c.profit >= 0 ? "var(--teal)" : "var(--red)" }}>
                  {fmt(c.profit)}
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {periodJobs.length > 0 && (
        <>
          <div className="font-mono text-[10px] tracking-widest uppercase text-lime mb-2">
            Jobs ({periodJobs.length})
          </div>
          <div className="glass rounded-xl overflow-hidden">
            {periodJobs
              .slice()
              .reverse()
              .map((j, i, arr) => {
                const cat = categoryById.get(j.categoryId);
                const isOpen = openJobId === j.jobId;
                return (
                  <div key={j.jobId}>
                    <div
                      onClick={() => setOpenJobId(isOpen ? null : j.jobId)}
                      className={`px-3.5 py-2.5 flex justify-between items-center gap-2 cursor-pointer ${i === arr.length - 1 ? "" : "border-b border-line"}`}
                    >
                      <div className="min-w-0">
                        <div className="font-mono text-[9px] text-muted">{fmtDate(j.jobDate)}</div>
                        <div className="text-sm text-white truncate">{j.description || "Job"}</div>
                        {cat && (
                          <span
                            className="inline-block mt-0.5 px-1.5 py-0.5 rounded-full text-[9px] font-bold"
                            style={{ background: `${cat.color}20`, color: cat.color }}
                          >
                            {cat.label}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <div className="text-right">
                          <div className="text-sm font-extrabold text-lime">{fmt(j.income)}</div>
                          <div className="text-[11px]" style={{ color: j.profit >= 0 ? "var(--teal)" : "var(--red)" }}>
                            {fmt(j.profit)}
                          </div>
                        </div>
                        <span className="text-muted text-xs">▼</span>
                      </div>
                    </div>
                    {isOpen && (
                      <div className="px-3.5 pb-3.5" style={{ background: "rgba(0,0,0,.15)" }}>
                        <div className="rounded-lg p-2.5 px-3" style={{ background: "rgba(255,255,255,.04)" }}>
                          {j.income > 0 && <DetailRow label="Income" value={fmt(j.income)} color="var(--lime)" />}
                          {j.materials > 0 && (
                            <DetailRow label="Materials" value={`−${fmt(j.materials)}`} color="var(--orange)" />
                          )}
                          {j.labor > 0 && (
                            <DetailRow
                              label={`Labor${j.laborTags ? ` (${j.laborTags})` : ""}`}
                              value={`−${fmt(j.labor)}`}
                              color="var(--purple-l)"
                            />
                          )}
                          <div className="h-px bg-line my-2" />
                          <div className="flex justify-between text-sm">
                            <span className="font-bold">Gross profit</span>
                            <span className="font-extrabold" style={{ color: j.profit >= 0 ? "var(--teal)" : "var(--red)" }}>
                              {fmt(j.profit)}
                            </span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
          </div>
        </>
      )}
    </Modal>
  );
}

function Tile({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div className="text-center rounded-[10px] py-2.5 px-2" style={{ background: "rgba(255,255,255,.05)" }}>
      <div className="font-mono text-[8px] uppercase text-muted mb-0.5">{label}</div>
      <div className="font-extrabold text-[13px]" style={{ color }}>
        {value}
      </div>
    </div>
  );
}

function DetailRow({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div className="flex justify-between text-xs py-0.5">
      <span className="text-muted">{label}</span>
      <span className="font-bold" style={{ color }}>
        {value}
      </span>
    </div>
  );
}
