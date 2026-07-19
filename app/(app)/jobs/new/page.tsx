import { getCategories } from "@/lib/data/categories";
import { JobWizard } from "@/components/jobs/JobWizard";

export default async function NewJobPage() {
  const categories = await getCategories();
  return (
    <div className="pb-4">
      <JobWizard categories={categories} />
    </div>
  );
}
