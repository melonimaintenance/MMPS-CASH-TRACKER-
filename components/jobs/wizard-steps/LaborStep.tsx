"use client";

import { AmountInput } from "@/components/ui/AmountInput";
import { Button } from "@/components/ui/Button";
import type { WizardFormData } from "../JobWizard";

export function LaborStep({
  formData,
  setFormData,
  onSkip,
  onNext,
}: {
  formData: WizardFormData;
  setFormData: (updater: (prev: WizardFormData) => WizardFormData) => void;
  onSkip: () => void;
  onNext: () => void;
}) {
  return (
    <div>
      <div className="flex items-center gap-2 mb-1 font-mono text-[11px] tracking-widest uppercase text-purple-l">
        🪖 Labor cost
      </div>
      <div className="text-[13px] text-muted mb-3">Did you pay anyone to help?</div>
      <AmountInput value={formData.laborAmt} onChange={(v) => setFormData((prev) => ({ ...prev, laborAmt: v }))} />
      <label className="lbl block text-[10px] font-mono uppercase tracking-widest text-muted mb-1 mt-2.5">
        Tag (e.g. Dad, Jake)
      </label>
      <input
        type="text"
        placeholder="Who helped?"
        value={formData.laborTag}
        onChange={(e) => setFormData((prev) => ({ ...prev, laborTag: e.target.value }))}
      />
      <div className="flex gap-2 mt-3">
        <Button type="button" variant="skip" className="flex-1 border border-purple text-purple-l" onClick={onSkip}>
          No labor
        </Button>
        <Button type="button" variant="purple" className="flex-[2]" onClick={onNext}>
          Review →
        </Button>
      </div>
    </div>
  );
}
