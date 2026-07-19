import { getJobFinancials } from "@/lib/data/jobs";
import { getCategories } from "@/lib/data/categories";
import { getCategoryBreakdown } from "@/lib/utils/dashboard-calc";
import { GlassCard } from "@/components/ui/GlassCard";
import { ServicesDoughnut } from "@/components/services/ServicesDoughnut";
import { ServiceBreakdownTable } from "@/components/services/ServiceBreakdownTable";

const ALL_TIME_START = new Date(2000, 0, 1);
const ALL_TIME_END = new Date(2100, 0, 1);

export default async function ServicesPage() {
  const [jobs, categories] = await Promise.all([getJobFinancials(), getCategories()]);
  const services = getCategoryBreakdown(jobs, categories, ALL_TIME_START, ALL_TIME_END);

  if (!services.length) {
    return (
      <div className="pb-4">
        <div className="font-mono text-[10px] tracking-[0.18em] uppercase text-lime mb-3">Services</div>
        <div className="text-muted italic text-center py-10 text-sm">
          Tag a service when logging jobs to see them here.
        </div>
      </div>
    );
  }

  return (
    <div className="pb-4">
      <div className="font-mono text-[10px] tracking-[0.18em] uppercase text-lime mb-1">Services</div>
      <div className="font-mono text-[10px] text-muted mb-4">
        {services.length} service{services.length !== 1 ? "s" : ""} · all time
      </div>

      <GlassCard className="rounded-2xl p-4 mb-4">
        <ServicesDoughnut services={services} />
      </GlassCard>

      <ServiceBreakdownTable services={services} />
    </div>
  );
}
