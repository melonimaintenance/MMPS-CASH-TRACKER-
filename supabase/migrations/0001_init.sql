-- Meloni Business Hub — Phase 1 foundation schema
-- Clients / Jobs / Transactions (replaces the old flat localStorage entry),
-- plus empty stub tables for Quotes/Calendar/Email (Phases 2-4) so those
-- phases don't need a breaking migration against a live table later.
--
-- IMPORTANT: `income`/`amount` figures throughout this schema represent
-- what the owner has manually logged as charged to a client. They are NOT
-- a record of confirmed bank/EFT receipts and must never be presented as
-- such in the app.

create extension if not exists "pgcrypto";
create extension if not exists moddatetime schema extensions;

-- ── job_categories ──────────────────────────────────────────────────────
create table if not exists job_categories (
  id text primary key,
  label text not null,
  color text not null,
  sort_order int not null default 0
);

alter table job_categories enable row level security;

create policy "categories are readable by anyone signed in"
  on job_categories for select
  to authenticated
  using (true);

-- ── clients ─────────────────────────────────────────────────────────────
create table if not exists clients (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  email text,
  phone text,
  address text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists clients_user_id_idx on clients(user_id);
create index if not exists clients_name_idx on clients(user_id, name);

alter table clients enable row level security;

create policy "owner full access to clients"
  on clients for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create trigger clients_set_updated_at
  before update on clients
  for each row execute function extensions.moddatetime(updated_at);

-- ── jobs ────────────────────────────────────────────────────────────────
create table if not exists jobs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  client_id uuid not null references clients(id) on delete restrict,
  category_id text not null references job_categories(id),
  description text,
  job_date date not null,
  status text not null default 'completed'
    check (status in ('quoted','scheduled','in_progress','completed','invoiced','paid','cancelled')),
  scheduled_start timestamptz,
  scheduled_end timestamptz,
  legacy_id text unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists jobs_user_id_idx on jobs(user_id);
create index if not exists jobs_client_id_idx on jobs(client_id);
create index if not exists jobs_job_date_idx on jobs(user_id, job_date);
create index if not exists jobs_category_idx on jobs(user_id, category_id);

alter table jobs enable row level security;

create policy "owner full access to jobs"
  on jobs for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create trigger jobs_set_updated_at
  before update on jobs
  for each row execute function extensions.moddatetime(updated_at);

-- ── transactions ────────────────────────────────────────────────────────
create table if not exists transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  job_id uuid not null references jobs(id) on delete cascade,
  type text not null check (type in ('income','materials','labor')),
  amount numeric(12,2) not null check (amount >= 0),
  label text,
  occurred_on date not null,
  created_at timestamptz not null default now()
);

create index if not exists transactions_job_id_idx on transactions(job_id);
create index if not exists transactions_user_id_idx on transactions(user_id);

alter table transactions enable row level security;

create policy "owner full access to transactions"
  on transactions for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ── v_job_financials ────────────────────────────────────────────────────
-- Sums each job's transactions into income/materials/labor/profit so the
-- dashboard, jobs list, clients, and services views can query one row per job.
create or replace view v_job_financials as
select
  j.id as job_id,
  j.user_id,
  j.client_id,
  j.category_id,
  j.description,
  j.job_date,
  j.status,
  coalesce(sum(t.amount) filter (where t.type = 'income'), 0)    as income,
  coalesce(sum(t.amount) filter (where t.type = 'materials'), 0) as materials,
  coalesce(sum(t.amount) filter (where t.type = 'labor'), 0)     as labor,
  coalesce(sum(t.amount) filter (where t.type = 'income'), 0)
    - coalesce(sum(t.amount) filter (where t.type = 'materials'), 0)
    - coalesce(sum(t.amount) filter (where t.type = 'labor'), 0) as profit,
  string_agg(distinct t.label, ', ') filter (where t.type = 'labor' and t.label is not null) as labor_tags
from jobs j
left join transactions t on t.job_id = j.id
group by j.id;

-- Views don't inherit RLS from base tables automatically for security-definer
-- contexts, but this view runs with the querying user's privileges (security
-- invoker, the Postgres default), so the `jobs`/`transactions` RLS policies
-- above are what actually restrict rows here.

-- ── create_job_with_transactions RPC ───────────────────────────────────
-- Atomically creates a job plus its income/materials/labor line items so a
-- partial failure can never leave a job with no income transaction. Used by
-- both the job wizard and the legacy-data importer.
create or replace function create_job_with_transactions(
  p_client_id uuid,
  p_category_id text,
  p_description text,
  p_job_date date,
  p_status text,
  p_income numeric,
  p_materials numeric,
  p_labor numeric,
  p_labor_label text,
  p_legacy_id text default null
) returns uuid
language plpgsql
security invoker
as $$
declare
  v_job_id uuid;
begin
  insert into jobs (user_id, client_id, category_id, description, job_date, status, legacy_id)
  values (auth.uid(), p_client_id, p_category_id, p_description, p_job_date,
          coalesce(p_status, 'completed'), p_legacy_id)
  returning id into v_job_id;

  if p_income is not null and p_income > 0 then
    insert into transactions (user_id, job_id, type, amount, occurred_on)
    values (auth.uid(), v_job_id, 'income', p_income, p_job_date);
  end if;

  if p_materials is not null and p_materials > 0 then
    insert into transactions (user_id, job_id, type, amount, occurred_on)
    values (auth.uid(), v_job_id, 'materials', p_materials, p_job_date);
  end if;

  if p_labor is not null and p_labor > 0 then
    insert into transactions (user_id, job_id, type, amount, label, occurred_on)
    values (auth.uid(), v_job_id, 'labor', p_labor, p_labor_label, p_job_date);
  end if;

  return v_job_id;
end;
$$;

-- ── Phase 2-4 stub tables (created now, unused until later phases) ─────
create table if not exists quotes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  client_id uuid not null references clients(id) on delete restrict,
  job_id uuid references jobs(id) on delete set null,
  quote_number text,
  status text not null default 'draft' check (status in ('draft','sent','accepted','declined','expired')),
  issued_date date,
  expiry_date date,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table quotes enable row level security;
create policy "owner full access to quotes" on quotes for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
create trigger quotes_set_updated_at before update on quotes
  for each row execute function extensions.moddatetime(updated_at);

create table if not exists quote_line_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  quote_id uuid not null references quotes(id) on delete cascade,
  category_id text references job_categories(id),
  description text not null,
  quantity numeric(10,2) not null default 1,
  unit_price numeric(12,2) not null default 0,
  sort_order int not null default 0
);
alter table quote_line_items enable row level security;
create policy "owner full access to quote_line_items" on quote_line_items for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

create table if not exists calendar_links (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  job_id uuid not null references jobs(id) on delete cascade,
  google_calendar_id text not null,
  google_event_id text not null,
  event_start timestamptz,
  event_end timestamptz,
  synced_at timestamptz not null default now(),
  unique (user_id, google_event_id)
);
alter table calendar_links enable row level security;
create policy "owner full access to calendar_links" on calendar_links for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

create table if not exists email_links (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  job_id uuid references jobs(id) on delete set null,
  client_id uuid references clients(id) on delete set null,
  gmail_message_id text not null,
  gmail_thread_id text,
  subject text,
  snippet text,
  received_at timestamptz,
  linked_at timestamptz not null default now(),
  unique (user_id, gmail_message_id)
);
alter table email_links enable row level security;
create policy "owner full access to email_links" on email_links for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Holds the Gmail/Calendar API OAuth grant (Phase 2/3). Distinct from
-- Supabase Auth — signing into this app never grants Gmail/Calendar scopes.
-- Server-only: no anon/authenticated client should ever select this table
-- directly, so it gets no permissive RLS policy — access goes through
-- service-role server code exclusively.
create table if not exists google_credentials (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  refresh_token text not null,
  scope text not null,
  access_token text,
  access_token_expires_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table google_credentials enable row level security;
create trigger google_credentials_set_updated_at before update on google_credentials
  for each row execute function extensions.moddatetime(updated_at);
