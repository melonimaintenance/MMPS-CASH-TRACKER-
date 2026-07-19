import type { Period } from "@/lib/utils/dates";

const OPTIONS: { id: Period; label: string }[] = [
  { id: "week", label: "Week" },
  { id: "month", label: "Month" },
  { id: "fy", label: "This FY" },
];

export function PeriodToggle({ value, onChange }: { value: Period; onChange: (p: Period) => void }) {
  return (
    <div className="flex gap-1.5 mb-3">
      {OPTIONS.map((opt) => {
        const active = opt.id === value;
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => onChange(opt.id)}
            className={`flex-1 py-2 px-1 rounded-[10px] border font-mono text-[10px] tracking-widest uppercase transition-colors cursor-pointer ${
              active ? "text-lime border-lime" : "text-muted border-edge bg-transparent"
            }`}
            style={active ? { background: "rgba(168,224,99,.15)" } : undefined}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
