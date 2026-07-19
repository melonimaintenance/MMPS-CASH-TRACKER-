import type { JobStatus } from "@/lib/types/domain";

const STATUS_LABEL: Record<JobStatus, string> = {
  quoted: "Quoted",
  scheduled: "Scheduled",
  in_progress: "In progress",
  completed: "Completed",
  invoiced: "Invoiced",
  paid: "Paid",
  cancelled: "Cancelled",
};

const STATUS_COLOR: Record<JobStatus, string> = {
  quoted: "#9B59B6",
  scheduled: "#5DADE2",
  in_progress: "#F39C12",
  completed: "#2ECC71",
  invoiced: "#1ABC9C",
  paid: "#A8E063",
  cancelled: "#E74C3C",
};

export function StatusBadge({ status }: { status: JobStatus }) {
  const color = STATUS_COLOR[status];
  return (
    <span
      className="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold"
      style={{ background: `${color}20`, color, border: `1px solid ${color}40` }}
    >
      {STATUS_LABEL[status]}
    </span>
  );
}
