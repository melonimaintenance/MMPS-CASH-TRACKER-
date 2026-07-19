import Link from "next/link";
import { notFound } from "next/navigation";
import { getClient } from "@/lib/data/clients";
import { getJobFinancials } from "@/lib/data/jobs";
import { getCategories } from "@/lib/data/categories";
import { GlassCard } from "@/components/ui/GlassCard";
import { JobRow } from "@/components/jobs/JobRow";
import { fmt } from "@/lib/utils/currency";

export default async function ClientDetailPage({ params }: { params: Promise<{ clientId: string }> }) {
  const { clientId } = await params;
  const client = await getClient(clientId);
  if (!client) notFound();

  const [allJobs, categories] = await Promise.all([getJobFinancials(), getCategories()]);
  const jobs = allJobs.filter((j) => j.clientId === clientId);
  const categoryById = new Map(categories.map((c) => [c.id, c]));
  const totalIncome = jobs.reduce((a, j) => a + j.income, 0);
  const totalProfit = jobs.reduce((a, j) => a + j.profit, 0);

  return (
    <div className="pb-4">
      <div className="flex items-center justify-between mb-3">
        <div className="font-mono text-[10px] tracking-[0.18em] uppercase text-lime">Client</div>
        <Link href={`/clients/${client.id}/edit`} className="text-xs font-bold text-lime">
          Edit
        </Link>
      </div>

      <GlassCard className="rounded-2xl p-4 mb-4">
        <div className="text-lg font-bold text-white mb-2">{client.name}</div>
        {client.email && <ContactRow label="Email" value={client.email} />}
        {client.phone && <ContactRow label="Phone" value={client.phone} />}
        {client.address && <ContactRow label="Address" value={client.address} />}
        {client.notes && <ContactRow label="Notes" value={client.notes} />}

        <div className="h-px bg-line my-3" />
        <div className="grid grid-cols-2 gap-2.5">
          <div className="rounded-[10px] p-2.5 px-3" style={{ background: "rgba(255,255,255,.04)" }}>
            <div className="font-mono text-[8px] uppercase text-muted mb-1">Total income</div>
            <div className="text-lg font-extrabold text-lime">{fmt(totalIncome)}</div>
          </div>
          <div className="rounded-[10px] p-2.5 px-3" style={{ background: "rgba(255,255,255,.04)" }}>
            <div className="font-mono text-[8px] uppercase text-muted mb-1">Total profit</div>
            <div className="text-lg font-extrabold" style={{ color: totalProfit >= 0 ? "var(--teal)" : "var(--red)" }}>
              {fmt(totalProfit)}
            </div>
          </div>
        </div>
      </GlassCard>

      <div className="font-mono text-[10px] tracking-[0.18em] uppercase text-lime mb-2">
        Job history ({jobs.length})
      </div>
      {jobs.length ? (
        <GlassCard className="rounded-2xl overflow-hidden">
          {jobs.map((job, i) => (
            <JobRow key={job.jobId} job={job} clientName={client.name} category={categoryById.get(job.categoryId)} isLast={i === jobs.length - 1} />
          ))}
        </GlassCard>
      ) : (
        <div className="text-muted italic text-center py-10 text-sm">No jobs logged for this client yet.</div>
      )}
    </div>
  );
}

function ContactRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between text-sm py-1">
      <span className="text-muted">{label}</span>
      <span className="text-cream text-right">{value}</span>
    </div>
  );
}
