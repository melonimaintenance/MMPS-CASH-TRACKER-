"use server";

import { createClient } from "@/lib/supabase/server";
import type { Category } from "@/lib/types/domain";

export async function getCategories(): Promise<Category[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("job_categories")
    .select("id, label, color")
    .order("sort_order");
  if (error) throw new Error(error.message);
  return data ?? [];
}
