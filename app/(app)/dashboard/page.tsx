import { getJobFinancials } from "@/lib/data/jobs";
import { getCategories } from "@/lib/data/categories";
import { DashboardClient } from "@/components/dashboard/DashboardClient";

export default async function DashboardPage() {
  const [jobs, categories] = await Promise.all([getJobFinancials(), getCategories()]);

  return <DashboardClient jobs={jobs} categories={categories} />;
}
