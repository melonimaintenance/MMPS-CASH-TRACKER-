"use client";

import { useState } from "react";
import { ClientPicker } from "@/components/clients/ClientPicker";
import { CategoryChipPicker } from "@/components/jobs/CategoryChipPicker";
import { AmountInput } from "@/components/ui/AmountInput";
import { Button } from "@/components/ui/Button";
import type { Category, Client } from "@/lib/types/domain";
import type { WizardFormData } from "../JobWizard";

export function IncomeStep({
  formData,
  setFormData,
  categories,
  onCancel,
  onNext,
}: {
  formData: WizardFormData;
  setFormData: (updater: (prev: WizardFormData) => WizardFormData) => void;
  categories: Category[];
  onCancel: () => void;
  onNext: () => void;
}) {
  const [error, setError] = useState("");

  function handleNext() {
    if (!formData.client) {
      setError("Pick or add a client.");
      return;
    }
    if (!formData.category) {
      setError("Pick a category.");
      return;
    }
    const v = parseFloat(formData.income);
    if (!v || v <= 0) {
      setError("Enter the income amount.");
      return;
    }
    setError("");
    onNext();
  }

  function selectClient(client: Client) {
    setFormData((prev) => ({ ...prev, client }));
  }

  return (
    <div>
      <label className="lbl block text-[10px] font-mono uppercase tracking-widest text-muted mb-1 mt-2.5">
        Client
      </label>
      <ClientPicker selected={formData.client} onSelect={selectClient} />

      <label className="lbl block text-[10px] font-mono uppercase tracking-widest text-muted mb-1 mt-2.5">
        Job notes (optional)
      </label>
      <input
        type="text"
        placeholder="e.g. Front and back mow & edge"
        value={formData.description}
        onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
      />

      <label className="lbl block text-[10px] font-mono uppercase tracking-widest text-muted mb-1 mt-2.5">
        Category
      </label>
      <CategoryChipPicker
        categories={categories}
        value={formData.category}
        onChange={(id) => setFormData((prev) => ({ ...prev, category: id }))}
      />

      <label className="lbl block text-[10px] font-mono uppercase tracking-widest text-muted mb-1 mt-2.5">
        Date
      </label>
      <input
        type="date"
        value={formData.jobDate}
        onChange={(e) => setFormData((prev) => ({ ...prev, jobDate: e.target.value }))}
      />

      <label className="lbl block text-[10px] font-mono uppercase tracking-widest text-muted mb-1 mt-2.5">
        Income charged to client
      </label>
      <AmountInput value={formData.income} onChange={(v) => setFormData((prev) => ({ ...prev, income: v }))} />

      {error && <div className="text-[#FF6B5B] text-xs mt-1.5">{error}</div>}

      <div className="flex gap-2 mt-3">
        <Button type="button" variant="cancel" className="flex-1" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="button" variant="green" className="flex-[2]" onClick={handleNext}>
          Next: Materials →
        </Button>
      </div>
    </div>
  );
}
