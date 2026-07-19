import type { CategoryId, JobStatus, TransactionType } from "./database";

export type { CategoryId, JobStatus, TransactionType };

export interface Category {
  id: CategoryId;
  label: string;
  color: string;
}

export interface Client {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  address: string | null;
  notes: string | null;
}

export interface JobFinancials {
  jobId: string;
  clientId: string;
  categoryId: CategoryId;
  description: string | null;
  jobDate: string;
  status: JobStatus;
  income: number;
  materials: number;
  labor: number;
  profit: number;
  laborTags: string | null;
}

export interface JobWizardInput {
  clientId: string;
  categoryId: CategoryId;
  description: string;
  jobDate: string;
  income: number;
  materials: number;
  labor: number;
  laborLabel: string;
}
