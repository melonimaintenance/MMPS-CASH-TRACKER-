"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { GlassCard } from "@/components/ui/GlassCard";
import { ProgressSteps } from "@/components/ui/ProgressSteps";
import { createJob } from "@/lib/data/jobs";
import { todayStr } from "@/lib/utils/dates";
import { IncomeStep } from "./wizard-steps/IncomeStep";
import { MaterialsStep } from "./wizard-steps/MaterialsStep";
import { LaborStep } from "./wizard-steps/LaborStep";
import { ConfirmStep } from "./wizard-steps/ConfirmStep";
import type { Category, CategoryId, Client } from "@/lib/types/domain";

export interface WizardFormData {
  client: Client | null;
  description: string;
  jobDate: string;
  income: string;
  category: CategoryId | "";
  materials: string;
  laborAmt: string;
  laborTag: string;
}

type Step = "income" | "materials" | "labor" | "confirm";
const STEP_ORDER: Step[] = ["income", "materials", "labor"];

export function JobWizard({ categories }: { categories: Category[] }) {
  const router = useRouter();
  const [step, setStep] = useState<Step>("income");
  const [saving, startSaving] = useTransition();
  const [formData, setFormData] = useState<WizardFormData>({
    client: null,
    description: "",
    jobDate: todayStr(),
    income: "",
    category: "",
    materials: "",
    laborAmt: "",
    laborTag: "",
  });

  function handleSave() {
    if (!formData.client || !formData.category) return;
    startSaving(async () => {
      await createJob({
        clientId: formData.client!.id,
        categoryId: formData.category as CategoryId,
        description: formData.description,
        jobDate: formData.jobDate,
        income: parseFloat(formData.income) || 0,
        materials: parseFloat(formData.materials) || 0,
        labor: parseFloat(formData.laborAmt) || 0,
        laborLabel: formData.laborTag,
      });
      router.push("/dashboard");
    });
  }

  const currentIndex = step === "confirm" ? 3 : STEP_ORDER.indexOf(step);
  const category = categories.find((c) => c.id === formData.category);

  return (
    <GlassCard className="p-[18px] rounded-2xl">
      <ProgressSteps total={3} currentIndex={currentIndex} />
      {step === "income" && (
        <IncomeStep
          formData={formData}
          setFormData={setFormData}
          categories={categories}
          onCancel={() => router.push("/dashboard")}
          onNext={() => setStep("materials")}
        />
      )}
      {step === "materials" && (
        <MaterialsStep
          formData={formData}
          setFormData={setFormData}
          onSkip={() => {
            setFormData((prev) => ({ ...prev, materials: "" }));
            setStep("labor");
          }}
          onNext={() => setStep("labor")}
        />
      )}
      {step === "labor" && (
        <LaborStep
          formData={formData}
          setFormData={setFormData}
          onSkip={() => {
            setFormData((prev) => ({ ...prev, laborAmt: "", laborTag: "" }));
            setStep("confirm");
          }}
          onNext={() => setStep("confirm")}
        />
      )}
      {step === "confirm" && (
        <ConfirmStep formData={formData} category={category} onBack={() => setStep("labor")} onSave={handleSave} saving={saving} />
      )}
    </GlassCard>
  );
}
