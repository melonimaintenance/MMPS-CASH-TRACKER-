"use client";

import { AmountInput } from "@/components/ui/AmountInput";
import { Button } from "@/components/ui/Button";
import type { WizardFormData } from "../JobWizard";

export function MaterialsStep({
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
      <div className="flex items-center gap-2 mb-1 font-mono text-[11px] tracking-widest uppercase text-orange">
        📦 Materials cost
      </div>
      <div className="text-[13px] text-muted mb-3">How much did you spend on materials?</div>
      <AmountInput value={formData.materials} onChange={(v) => setFormData((prev) => ({ ...prev, materials: v }))} />
      <div className="flex gap-2 mt-3">
        <Button type="button" variant="skip" className="flex-1 border border-orange text-orange-l" onClick={onSkip}>
          No materials
        </Button>
        <Button type="button" variant="orange" className="flex-[2]" onClick={onNext}>
          Next: Labor →
        </Button>
      </div>
    </div>
  );
}
