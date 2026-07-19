# Meloni Business Hub

A job-tracking and client dashboard for Meloni Maintenance, built on Next.js
and Supabase. This is **Phase 1 (foundation)** of a longer-term plan to turn
this into a hub that also connects Gmail and Google Calendar, and includes a
quote builder — see the roadmap below.

> **Note on the numbers in this app:** `income` on a job means what you
> charged/logged for it — not a confirmed bank/EFT receipt. This app is a
> manual planning tool, not an accounting or bank-reconciliation system, and
> it never will be.

## What's here

- `index.html` — the original single-file localStorage app (kept as-is, plus
  a small **Export** button so you can pull your job history into the new
  app — see [Migrating your old data](#migrating-your-old-data)).
- Everything else — the Next.js app: Dashboard, Jobs, Clients, Services, and
  an Import screen, backed by a real Supabase Postgres database instead of
  browser storage.

## Stack

- [Next.js](https://nextjs.org) 16 (App Router, TypeScript, Tailwind CSS v4)
- [Supabase](https://supabase.com) (Postgres + Auth)
- [Chart.js](https://www.chartjs.org) via `react-chartjs-2` for the
  dashboard/services charts
- Deploys to [Vercel](https://vercel.com)

Next.js 16 renamed the `middleware.ts` file convention to `proxy.ts` — that's
what handles session refresh and the auth gate in this app (`proxy.ts` at the
repo root).

## One-time setup

You'll need to create a few accounts/resources yourself — these can't be
provisioned for you:

### 1. Supabase project

1. Create a project at [supabase.com](https://supabase.com) (the
   `ap-southeast-2` Sydney region is closest for AU latency).
2. In **Settings → API Keys**, note your **Project URL**, **publishable key**
   (older projects call this the **anon public key**), and **secret key**
   (older projects call this the **service_role key**).
3. In **Authentication → Providers**, turn **off** "Allow new users to sign
   up" — this app is single-user, and the owner account is created directly
   in the dashboard (next step).
4. In **Authentication → Users**, create one user for yourself
   (`dantemelonini@gmail.com`) with a password.
5. In **Authentication → URL Configuration**, add both
   `http://localhost:3000` and your eventual Vercel domain as allowed
   redirect URLs.

### 2. Apply the database schema

Install the [Supabase CLI](https://supabase.com/docs/guides/cli), then from
this repo:

```bash
supabase login
supabase link --project-ref <your-project-ref>
supabase db push          # applies supabase/migrations/0001_init.sql
psql "$(supabase db url)" -f supabase/seed.sql   # seeds the 6 service categories
```

(Or paste the contents of `supabase/migrations/0001_init.sql` and
`supabase/seed.sql` into the Supabase Dashboard's SQL Editor and run them —
works just as well if you'd rather not install the CLI.)

### 3. Environment variables

```bash
cp .env.local.example .env.local
```

Fill in the three values from step 1. `.env.local` is gitignored.

### 4. Run it locally

```bash
npm install
npm run dev
```

Visit `http://localhost:3000`, sign in with the owner account you created in
step 1.4.

### 5. Deploy

Create a project on [Vercel](https://vercel.com) connected to this repo, and
set the same three environment variables there (Project Settings →
Environment Variables).

## Migrating your old data

Your existing job history lives in `localStorage` in whatever browser/device
you had the old tracker open in (likely your phone, if you'd added it to your
home screen).

1. Open `index.html` on **that device** and tap the **Export** button in the
   header — it downloads a JSON file of your job history.
2. In the new app, go to **Settings → Import old job history** (or
   `/import`), upload that file, and review the client-matching screen:
   each distinct job description from the old app becomes a group you can
   map onto a new client, an existing client, or skip.
3. Confirm the import. Re-uploading the same file again is safe — jobs
   already imported are recognized and skipped, not duplicated.

## Roadmap

This phase intentionally ships the schema for later phases (empty
`quotes`, `quote_line_items`, `calendar_links`, `email_links`, and
`google_credentials` tables) so they don't require a breaking migration
later:

- **Phase 2 — Google Calendar sync**: link jobs to Calendar events.
- **Phase 3 — Gmail integration**: find and associate emails with jobs/clients.
- **Phase 4 — Quote builder**: line-item quotes, PDF/print export, and
  quote → job conversion.

Phase 2 onward needs a Google Cloud OAuth project (client ID/secret) for
Gmail/Calendar API access — separate from, and unrelated to, the Supabase
Auth login above. That setup is covered when Phase 2 starts.
