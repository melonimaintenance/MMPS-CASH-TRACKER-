// Hand-written types mirroring supabase/migrations/0001_init.sql.
// Once a live Supabase project exists, these can be regenerated with:
//   supabase gen types typescript --project-id <ref> > lib/types/database.ts
//
// NOTE: these use `type` object literals rather than `interface` on
// purpose — supabase-js's generic constraints (Row extends
// Record<string, unknown>, etc.) resolve to `never` for tables/views
// declared with `interface`, which silently breaks all .from()/.rpc()
// type inference. This matches what `supabase gen types` itself emits.

export type CategoryId =
  | "mowing"
  | "landscaping"
  | "maintenance"
  | "pressure"
  | "handyman"
  | "other";

export type JobStatus =
  | "quoted"
  | "scheduled"
  | "in_progress"
  | "completed"
  | "invoiced"
  | "paid"
  | "cancelled";

export type TransactionType = "income" | "materials" | "labor";

export type JobCategoryRow = {
  id: CategoryId;
  label: string;
  color: string;
  sort_order: number;
};

export type ClientRow = {
  id: string;
  user_id: string;
  name: string;
  email: string | null;
  phone: string | null;
  address: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
};

export type JobRow = {
  id: string;
  user_id: string;
  client_id: string;
  category_id: CategoryId;
  description: string | null;
  job_date: string;
  status: JobStatus;
  scheduled_start: string | null;
  scheduled_end: string | null;
  legacy_id: string | null;
  created_at: string;
  updated_at: string;
};

export type TransactionRow = {
  id: string;
  user_id: string;
  job_id: string;
  type: TransactionType;
  amount: number;
  label: string | null;
  occurred_on: string;
  created_at: string;
};

export type JobFinancialsRow = {
  job_id: string;
  user_id: string;
  client_id: string;
  category_id: CategoryId;
  description: string | null;
  job_date: string;
  status: JobStatus;
  income: number;
  materials: number;
  labor: number;
  profit: number;
  labor_tags: string | null;
};

export type Database = {
  public: {
    Tables: {
      job_categories: {
        Row: JobCategoryRow;
        Insert: JobCategoryRow;
        Update: Partial<JobCategoryRow>;
        Relationships: [];
      };
      clients: {
        Row: ClientRow;
        Insert: Omit<ClientRow, "id" | "created_at" | "updated_at"> & { id?: string };
        Update: Partial<Omit<ClientRow, "id" | "user_id">>;
        Relationships: [];
      };
      jobs: {
        Row: JobRow;
        Insert: Omit<JobRow, "id" | "created_at" | "updated_at"> & { id?: string };
        Update: Partial<Omit<JobRow, "id" | "user_id">>;
        Relationships: [];
      };
      transactions: {
        Row: TransactionRow;
        Insert: Omit<TransactionRow, "id" | "created_at"> & { id?: string };
        Update: Partial<Omit<TransactionRow, "id" | "user_id">>;
        Relationships: [];
      };
    };
    Views: {
      v_job_financials: { Row: JobFinancialsRow; Relationships: [] };
    };
    Functions: {
      create_job_with_transactions: {
        Args: {
          p_client_id: string;
          p_category_id: string;
          p_description: string | null;
          p_job_date: string;
          p_status: string | null;
          p_income: number | null;
          p_materials: number | null;
          p_labor: number | null;
          p_labor_label: string | null;
          p_legacy_id?: string | null;
        };
        Returns: string;
      };
    };
  };
};
