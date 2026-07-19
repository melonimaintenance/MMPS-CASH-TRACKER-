import { notFound } from "next/navigation";
import { getJobDetail } from "@/lib/data/jobs";
import { getClient } from "@/lib/data/clients";
import { getCategories } from "@/lib/data/categories";
import { JobEditForm } from "@/components/jobs/JobEditForm";

export default async function EditJobPage({ params }: { params: Promise<{ jobId: string }> }) {
  const { jobId } = await params;
  const job = await getJobDetail(jobId);
  if (!job) notFound();

  const [client, categories] = await Promise.all([getClient(job.clientId), getCategories()]);
  if (!client) notFound();

  return (
    <div className="pb-4">
      <div className="font-mono text-[10px] tracking-[0.18em] uppercase text-lime mb-3">Edit job</div>
      <JobEditForm job={job} client={client} categories={categories} />
    </div>
  );
}
