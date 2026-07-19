// Pure client-side aggregation helpers, ported 1:1 from the old app's
// getTotals()/sumField()/jobsInRange()/getCatBreakdown(). Operating on the
// already-fetched JobFinancials[] client-side (rather than re-querying
// Postgres per period) matches the original app's approach and is plenty
// fast for a solo tradesperson's dataset size.

import type { Category, JobFinancials } from "@/lib/types/domain";

type Field = "income" | "materials" | "labor";

export function sumField(jobs: JobFinancials[], start: Date, end: Date, field: Field): number {
  return jobs.reduce((acc, j) => {
    const d = new Date(j.jobDate + "T00:00:00");
    return d >= start && d < end ? acc + (j[field] || 0) : acc;
  }, 0);
}

export function jobsInRange(jobs: JobFinancials[], start: Date, end: Date): JobFinancials[] {
  return jobs
    .filter((j) => {
      const d = new Date(j.jobDate + "T00:00:00");
      return d >= start && d < end;
    })
    .sort((a, b) => a.jobDate.localeCompare(b.jobDate));
}

export interface CategoryBreakdownEntry extends Category {
  income: number;
  profit: number;
  count: number;
}

export function getCategoryBreakdown(
  jobs: JobFinancials[],
  categories: Category[],
  start: Date,
  end: Date,
): CategoryBreakdownEntry[] {
  const map: Record<string, { income: number; profit: number; count: number }> = {};
  jobsInRange(jobs, start, end).forEach((j) => {
    const k = j.categoryId || "other";
    map[k] = map[k] || { income: 0, profit: 0, count: 0 };
    map[k].income += j.income || 0;
    map[k].profit += j.profit || 0;
    map[k].count++;
  });
  return categories
    .filter((c) => map[c.id])
    .map((c) => ({ ...c, ...map[c.id] }))
    .sort((a, b) => b.income - a.income);
}
