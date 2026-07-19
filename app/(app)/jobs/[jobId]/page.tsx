import Link from "next/link";
import { notFound } from "next/navigation";
import { getJobDetail } from "@/lib/data/jobs";
import { getClient } from "@/lib/data/clients";
import { getCategories } from "@/lib/data/categories";
import { GlassCard } from "@/components/ui/GlassCard";
import { StatusBadge } from "@/components/jobs/StatusBadge";
import { JobDetailDelete } from "@/components/jobs/JobDetailDelete";
import { fmt } from "@/lib/utils/currency";
import { fmtDateLong } from "@/lib/utils/dates";

export default async function JobDetailPage({ params }: { params: Promise<{ jobId: string }> }) {
  const { jobId } = await params;
  const job = await getJobDetail(jobId);
  if (!job) notFound();

  const [client, categories] = await Promise.all([getClient(job.clientId), getCategories()]);
  const category = categories.find((c) => c.id === job.categoryId);

  return (
    <div className="pb-4">
      <div className="flex items-center justify-between mb-3">
        <div className="font-mono text-[10px] tracking-[0.18em] uppercase text-lime">Job detail</div>
        <div className="flex gap-2">
          <Link href={`/jobs/${job.jobId}/edit`} className="text-xs font-bold text-lime">
            Edit
          </Link>
          <JobDetailDelete jobId={job.jobId} />
        </div>
      </div>

      <GlassCard className="rounded-2xl p-4 mb-4">
        <div className="text-lg font-bold text-white">{client?.name ?? "Unknown client"}</div>
        {job.description && <div className="text-sm text-muted mt-1">{job.description}</div>}
        <div className="flex gap-1.5 mt-2 items-center flex-wrap">
          {category && (
            <span
              className="inline-block px-2.5 py-1 rounded-full text-[11px] font-bold"
              style={{ background: `${category.color}25`, border: `1px solid ${category.color}55`, color: category.color }}
            >
              {category.label}
            </span>
          )}
          <StatusBadge status={job.status} />
        </div>
        <div className="text-xs font-mono text-muted mt-2">{fmtDateLong(job.jobDate)}</div>

        <div className="h-px bg-line my-3" />

        <Row label="Income" value={fmt(job.income)} color="var(--lime)" />
        {job.materials > 0 && <Row label="Materials" value={`−${fmt(job.materials)}`} color="var(--orange)" />}
        {job.labor > 0 && (
          <Row label={`Labor${job.laborTags ? ` (${job.laborTags})` : ""}`} value={`−${fmt(job.labor)}`} color="var(--purple-l)" />
        )}
        <div className="h-px bg-line my-2.5" />
        <div className="flex justify-between text-[15px]">
          <span className="font-bold text-cream">Gross profit</span>
          <span className="font-extrabold" style={{ color: job.profit >= 0 ? "var(--teal)" : "var(--red)" }}>
            {fmt(job.profit)}
          </span>
        </div>
      </GlassCard>
    </div>
  );
}

function Row({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div className="flex justify-between py-1 text-[13px]">
      <span className="text-muted">{label}</span>
      <span className="font-bold" style={{ color }}>
        {value}
      </span>
    </div>
  );
}
