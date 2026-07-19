"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { CategoryId, JobFinancials, JobStatus, JobWizardInput } from "@/lib/types/domain";
import type { JobFinancialsRow } from "@/lib/types/database";

function toJobFinancials(row: JobFinancialsRow): JobFinancials {
  return {
    jobId: row.job_id,
    clientId: row.client_id,
    categoryId: row.category_id,
    description: row.description,
    jobDate: row.job_date,
    status: row.status,
    income: Number(row.income),
    materials: Number(row.materials),
    labor: Number(row.labor),
    profit: Number(row.profit),
    laborTags: row.labor_tags,
  };
}

export async function getJobFinancials(): Promise<JobFinancials[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("v_job_financials")
    .select("*")
    .order("job_date", { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []).map(toJobFinancials);
}

export async function getJobDetail(jobId: string): Promise<JobFinancials | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("v_job_financials")
    .select("*")
    .eq("job_id", jobId)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data ? toJobFinancials(data) : null;
}

// Creates a job plus its income/materials/labor transactions atomically via
// the create_job_with_transactions RPC. Used by both the wizard and the
// legacy-data importer. `legacyId` (old localStorage entry id) makes repeat
// imports idempotent — see lib/data/import.ts.
export async function createJob(input: JobWizardInput, legacyId?: string): Promise<string> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("create_job_with_transactions", {
    p_client_id: input.clientId,
    p_category_id: input.categoryId,
    p_description: input.description || null,
    p_job_date: input.jobDate,
    p_status: "completed",
    p_income: input.income || 0,
    p_materials: input.materials || 0,
    p_labor: input.labor || 0,
    p_labor_label: input.laborLabel || null,
    p_legacy_id: legacyId ?? null,
  });
  if (error) throw new Error(error.message);
  revalidatePath("/dashboard");
  revalidatePath("/jobs");
  revalidatePath("/clients");
  revalidatePath("/services");
  return data as string;
}

export interface JobEditInput {
  clientId: string;
  categoryId: CategoryId;
  description: string;
  jobDate: string;
  status: JobStatus;
  income: number;
  materials: number;
  labor: number;
  laborLabel: string;
}

// Updates a job's core fields, then replaces its transactions wholesale
// (simplest correct approach for Phase 1, where a job has at most one
// income/materials/labor transaction each).
export async function updateJob(jobId: string, input: JobEditInput): Promise<void> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not signed in.");

  const { error: jobError } = await supabase
    .from("jobs")
    .update({
      client_id: input.clientId,
      category_id: input.categoryId,
      description: input.description || null,
      job_date: input.jobDate,
      status: input.status,
    })
    .eq("id", jobId);
  if (jobError) throw new Error(jobError.message);

  const { error: deleteError } = await supabase.from("transactions").delete().eq("job_id", jobId);
  if (deleteError) throw new Error(deleteError.message);

  const rows = [];
  if (input.income > 0) {
    rows.push({
      user_id: user.id,
      job_id: jobId,
      type: "income" as const,
      amount: input.income,
      label: null,
      occurred_on: input.jobDate,
    });
  }
  if (input.materials > 0) {
    rows.push({
      user_id: user.id,
      job_id: jobId,
      type: "materials" as const,
      amount: input.materials,
      label: null,
      occurred_on: input.jobDate,
    });
  }
  if (input.labor > 0) {
    rows.push({
      user_id: user.id,
      job_id: jobId,
      type: "labor" as const,
      amount: input.labor,
      label: input.laborLabel || null,
      occurred_on: input.jobDate,
    });
  }
  if (rows.length) {
    const { error: insertError } = await supabase.from("transactions").insert(rows);
    if (insertError) throw new Error(insertError.message);
  }

  revalidatePath("/dashboard");
  revalidatePath("/jobs");
  revalidatePath(`/jobs/${jobId}`);
  revalidatePath("/clients");
  revalidatePath("/services");
}

export async function deleteJob(jobId: string): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase.from("jobs").delete().eq("id", jobId);
  if (error) throw new Error(error.message);
  revalidatePath("/dashboard");
  revalidatePath("/jobs");
  revalidatePath("/clients");
  revalidatePath("/services");
}

export async function deleteJobAndRedirect(jobId: string): Promise<void> {
  await deleteJob(jobId);
  redirect("/jobs");
}
