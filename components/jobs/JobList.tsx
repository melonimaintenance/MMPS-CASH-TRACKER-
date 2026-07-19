import { GlassCard } from "@/components/ui/GlassCard";
import { JobRow } from "./JobRow";
import type { Category, Client, JobFinancials } from "@/lib/types/domain";

export function JobList({
  jobs,
  clients,
  categories,
}: {
  jobs: JobFinancials[];
  clients: Client[];
  categories: Category[];
}) {
  if (!jobs.length) {
    return (
      <div className="text-muted italic text-center py-10 text-sm">No jobs yet — tap Log a job to add one.</div>
    );
  }

  const clientById = new Map(clients.map((c) => [c.id, c]));
  const categoryById = new Map(categories.map((c) => [c.id, c]));

  return (
    <GlassCard className="rounded-2xl overflow-hidden">
      {jobs.map((job, i) => (
        <JobRow
          key={job.jobId}
          job={job}
          clientName={clientById.get(job.clientId)?.name ?? "Unknown client"}
          category={categoryById.get(job.categoryId)}
          isLast={i === jobs.length - 1}
        />
      ))}
    </GlassCard>
  );
}
