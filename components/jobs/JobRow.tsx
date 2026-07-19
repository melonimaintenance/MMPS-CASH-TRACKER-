"use client";

import Link from "next/link";
import { fmt } from "@/lib/utils/currency";
import { fmtDate } from "@/lib/utils/dates";
import { deleteJob } from "@/lib/data/jobs";
import { ConfirmDeleteButton } from "@/components/ui/ConfirmDeleteButton";
import { StatusBadge } from "./StatusBadge";
import type { Category, JobFinancials } from "@/lib/types/domain";

export function JobRow({
  job,
  clientName,
  category,
  isLast,
}: {
  job: JobFinancials;
  clientName: string;
  category: Category | undefined;
  isLast: boolean;
}) {
  return (
    <div className={`px-3.5 py-3 ${isLast ? "" : "border-b border-line"}`}>
      <div className="flex justify-between items-start gap-2">
        <Link href={`/jobs/${job.jobId}`} className="min-w-0 flex-1">
          <div className="font-mono text-[10px] text-muted mb-0.5">{fmtDate(job.jobDate)}</div>
          <div className="text-sm font-semibold text-white truncate">{clientName}</div>
          {job.description && <div className="text-xs text-muted truncate mt-0.5">{job.description}</div>}
          <div className="flex gap-1.5 mt-1 flex-wrap">
            {category && (
              <span
                className="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold"
                style={{ background: `${category.color}20`, color: category.color, border: `1px solid ${category.color}40` }}
              >
                {category.label}
              </span>
            )}
            <StatusBadge status={job.status} />
          </div>
        </Link>
        <div className="flex items-center gap-2 shrink-0">
          <div>
            <div className="text-[13px] font-extrabold text-lime text-right">{fmt(job.income)}</div>
            <div
              className="text-[11px] font-bold text-right"
              style={{ color: job.profit >= 0 ? "var(--teal)" : "var(--red)" }}
            >
              ↳ {fmt(job.profit)}
            </div>
          </div>
          <ConfirmDeleteButton onConfirm={() => deleteJob(job.jobId)} />
        </div>
      </div>
      {(job.materials > 0 || job.labor > 0) && (
        <div className="flex gap-2.5 mt-1.5 font-mono text-[10px]">
          {job.materials > 0 && <span className="text-orange">Mat: {fmt(job.materials)}</span>}
          {job.labor > 0 && (
            <span className="text-purple-l">
              Labor: {fmt(job.labor)}
              {job.laborTags ? ` [${job.laborTags}]` : ""}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
