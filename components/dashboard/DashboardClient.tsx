"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { HeroProfitCard } from "./HeroProfitCard";
import { PeriodToggle } from "./PeriodToggle";
import { DrilldownModal } from "./DrilldownModal";
import { getPeriodRange, type Period } from "@/lib/utils/dates";
import { sumField } from "@/lib/utils/dashboard-calc";
import type { Category, JobFinancials } from "@/lib/types/domain";

export function DashboardClient({ jobs, categories }: { jobs: JobFinancials[]; categories: Category[] }) {
  const [period, setPeriod] = useState<Period>("fy");
  const [modalOpen, setModalOpen] = useState(false);

  const range = useMemo(() => getPeriodRange(period), [period]);
  const income = useMemo(() => sumField(jobs, range.start, range.end, "income"), [jobs, range]);
  const materials = useMemo(() => sumField(jobs, range.start, range.end, "materials"), [jobs, range]);
  const labor = useMemo(() => sumField(jobs, range.start, range.end, "labor"), [jobs, range]);

  return (
    <div className="pb-4">
      <Link href="/jobs/new" className="block mb-3">
        <Button variant="green" className="w-full flex items-center justify-center gap-2">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5}>
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          Log a job
        </Button>
      </Link>

      <PeriodToggle value={period} onChange={setPeriod} />

      <HeroProfitCard
        period={period}
        range={range}
        income={income}
        materials={materials}
        labor={labor}
        onOpen={() => setModalOpen(true)}
      />

      {jobs.length === 0 && (
        <div className="text-muted italic text-center py-10 text-sm">
          No jobs logged yet — tap &quot;Log a job&quot; to get started.
        </div>
      )}

      <DrilldownModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        initialPeriod={period}
        jobs={jobs}
        categories={categories}
      />
    </div>
  );
}
