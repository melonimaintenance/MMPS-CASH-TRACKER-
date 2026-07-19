"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ClientPicker } from "@/components/clients/ClientPicker";
import { CategoryChipPicker } from "@/components/jobs/CategoryChipPicker";
import { AmountInput } from "@/components/ui/AmountInput";
import { Button } from "@/components/ui/Button";
import { GlassCard } from "@/components/ui/GlassCard";
import { updateJob } from "@/lib/data/jobs";
import type { Category, CategoryId, Client, JobFinancials, JobStatus } from "@/lib/types/domain";

const STATUS_OPTIONS: JobStatus[] = ["quoted", "scheduled", "in_progress", "completed", "invoiced", "paid", "cancelled"];

export function JobEditForm({
  job,
  client,
  categories,
}: {
  job: JobFinancials;
  client: Client;
  categories: Category[];
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [selectedClient, setSelectedClient] = useState<Client>(client);
  const [category, setCategory] = useState<CategoryId>(job.categoryId);
  const [description, setDescription] = useState(job.description ?? "");
  const [jobDate, setJobDate] = useState(job.jobDate);
  const [status, setStatus] = useState<JobStatus>(job.status);
  const [income, setIncome] = useState(String(job.income || ""));
  const [materials, setMaterials] = useState(String(job.materials || ""));
  const [laborAmt, setLaborAmt] = useState(String(job.labor || ""));
  const [laborTag, setLaborTag] = useState(job.laborTags ?? "");
  const [error, setError] = useState("");

  function handleSave() {
    if (!parseFloat(income) || parseFloat(income) <= 0) {
      setError("Enter the income amount.");
      return;
    }
    setError("");
    startTransition(async () => {
      await updateJob(job.jobId, {
        clientId: selectedClient.id,
        categoryId: category,
        description,
        jobDate,
        status,
        income: parseFloat(income) || 0,
        materials: parseFloat(materials) || 0,
        labor: parseFloat(laborAmt) || 0,
        laborLabel: laborTag,
      });
      router.push(`/jobs/${job.jobId}`);
    });
  }

  return (
    <GlassCard className="p-[18px] rounded-2xl">
      <Label>Client</Label>
      <ClientPicker selected={selectedClient} onSelect={setSelectedClient} />

      <Label>Job notes</Label>
      <input type="text" value={description} onChange={(e) => setDescription(e.target.value)} />

      <Label>Category</Label>
      <CategoryChipPicker categories={categories} value={category} onChange={setCategory} />

      <Label>Date</Label>
      <input type="date" value={jobDate} onChange={(e) => setJobDate(e.target.value)} />

      <Label>Status</Label>
      <select
        value={status}
        onChange={(e) => setStatus(e.target.value as JobStatus)}
        className="w-full border border-edge rounded-[9px] p-[11px] text-[15px] bg-[#152844] text-cream"
      >
        {STATUS_OPTIONS.map((s) => (
          <option key={s} value={s}>
            {s.replace("_", " ")}
          </option>
        ))}
      </select>

      <Label>Income</Label>
      <AmountInput value={income} onChange={setIncome} />

      <Label>Materials</Label>
      <AmountInput value={materials} onChange={setMaterials} />

      <Label>Labor</Label>
      <AmountInput value={laborAmt} onChange={setLaborAmt} />

      <Label>Labor tag</Label>
      <input type="text" placeholder="Who helped?" value={laborTag} onChange={(e) => setLaborTag(e.target.value)} />

      {error && <div className="text-[#FF6B5B] text-xs mt-1.5">{error}</div>}

      <div className="flex gap-2 mt-4">
        <Button type="button" variant="cancel" className="flex-1" onClick={() => router.back()} disabled={pending}>
          Cancel
        </Button>
        <Button type="button" variant="green" className="flex-[2]" onClick={handleSave} disabled={pending}>
          {pending ? "Saving…" : "Save changes"}
        </Button>
      </div>
    </GlassCard>
  );
}

function Label({ children }: { children: React.ReactNode }) {
  return <label className="block text-[10px] font-mono uppercase tracking-widest text-muted mb-1 mt-2.5">{children}</label>;
}
