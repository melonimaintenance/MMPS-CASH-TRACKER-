"use client";

import { deleteJobAndRedirect } from "@/lib/data/jobs";
import { ConfirmDeleteButton } from "@/components/ui/ConfirmDeleteButton";

export function JobDetailDelete({ jobId }: { jobId: string }) {
  return <ConfirmDeleteButton onConfirm={() => deleteJobAndRedirect(jobId)} />;
}
