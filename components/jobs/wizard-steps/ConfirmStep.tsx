"use client";

import { Button } from "@/components/ui/Button";
import { fmt } from "@/lib/utils/currency";
import { fmtDateLong } from "@/lib/utils/dates";
import type { Category } from "@/lib/types/domain";
import type { WizardFormData } from "../JobWizard";

export function ConfirmStep({
  formData,
  category,
  onBack,
  onSave,
  saving,
}: {
  formData: WizardFormData;
  category: Category | undefined;
  onBack: () => void;
  onSave: () => void;
  saving: boolean;
}) {
  const inc = parseFloat(formData.income) || 0;
  const mat = parseFloat(formData.materials) || 0;
  const lab = parseFloat(formData.laborAmt) || 0;
  const profit = inc - mat - lab;

  return (
    <div>
      <div className="font-mono text-[11px] tracking-widest uppercase text-lime mb-2.5">Confirm job</div>
      <div className="text-[15px] font-bold mb-1.5 text-white">{formData.client?.name}</div>
      {formData.description && <div className="text-sm text-muted mb-1.5">{formData.description}</div>}
      {category && (
        <div
          className="inline-block px-2.5 py-1 rounded-full text-[11px] font-bold mb-2.5"
          style={{ background: `${category.color}25`, border: `1px solid ${category.color}55`, color: category.color }}
        >
          {category.label}
        </div>
      )}
      <div className="text-xs font-mono text-muted mb-3">{fmtDateLong(formData.jobDate)}</div>

      <Row label="Income" value={fmt(inc)} color="var(--green)" />
      {mat > 0 && <Row label="Materials" value={`−${fmt(mat)}`} color="var(--orange)" />}
      {lab > 0 && (
        <Row label={`Labor${formData.laborTag ? ` (${formData.laborTag})` : ""}`} value={`−${fmt(lab)}`} color="var(--purple-l)" />
      )}
      <div className="h-px bg-line my-2.5" />
      <div className="flex justify-between text-[15px]">
        <span className="font-bold text-cream">Gross profit</span>
        <span className="font-extrabold" style={{ color: profit >= 0 ? "var(--teal)" : "var(--red)" }}>
          {fmt(profit)}
        </span>
      </div>

      <div className="flex gap-2 mt-3">
        <Button type="button" variant="cancel" className="flex-1" onClick={onBack} disabled={saving}>
          ← Back
        </Button>
        <Button type="button" variant="green" className="flex-[2] text-[15px]" onClick={onSave} disabled={saving}>
          {saving ? "Saving…" : "Save job ✓"}
        </Button>
      </div>
    </div>
  );
}

function Row({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div className="flex justify-between py-1 text-[13px]">
      <span className="text-muted">{label}</span>
      <span className="font-bold" style={{ color }}>
        {value}
      </span>
    </div>
  );
}
