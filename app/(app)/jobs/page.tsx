import Link from "next/link";
import { getJobFinancials } from "@/lib/data/jobs";
import { getClients } from "@/lib/data/clients";
import { getCategories } from "@/lib/data/categories";
import { JobList } from "@/components/jobs/JobList";
import { Button } from "@/components/ui/Button";

export default async function JobsPage() {
  const [jobs, clients, categories] = await Promise.all([getJobFinancials(), getClients(), getCategories()]);

  return (
    <div className="pb-4">
      <div className="flex items-center justify-between mb-3">
        <div className="font-mono text-[10px] tracking-[0.18em] uppercase text-lime">Job log</div>
        <Link href="/jobs/new">
          <Button variant="green" className="py-1.5 px-3 text-xs">
            + Log a job
          </Button>
        </Link>
      </div>
      <JobList jobs={jobs} clients={clients} categories={categories} />
    </div>
  );
}
