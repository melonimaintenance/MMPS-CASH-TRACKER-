// Ported 1:1 from the old app's date/FY helpers (index.html).

export function todayStr(): string {
  return new Date().toISOString().slice(0, 10);
}

export function startOfWeek(d: Date): Date {
  const dt = new Date(d);
  dt.setDate(dt.getDate() - ((dt.getDay() + 6) % 7));
  dt.setHours(0, 0, 0, 0);
  return dt;
}

// Australian financial year: 1 July - 30 June.
export function startOfFY(d: Date): Date {
  const y = d.getFullYear();
  const m = d.getMonth();
  return m < 6 ? new Date(y - 1, 6, 1) : new Date(y, 6, 1);
}

export function fyLabel(d: Date): string {
  const s = startOfFY(d);
  return `FY ${s.getFullYear()}–${String(s.getFullYear() + 1).slice(2)}`;
}

export type Period = "week" | "month" | "fy";

export interface PeriodRange {
  start: Date;
  end: Date;
  label: string;
}

export function getPeriodRange(period: Period, now: Date = new Date()): PeriodRange {
  if (period === "week") {
    const s = startOfWeek(now);
    const e = new Date(s);
    e.setDate(e.getDate() + 7);
    return { start: s, end: e, label: "This week" };
  }
  if (period === "month") {
    return {
      start: new Date(now.getFullYear(), now.getMonth(), 1),
      end: new Date(now.getFullYear(), now.getMonth() + 1, 1),
      label: "This month",
    };
  }
  const s = startOfFY(now);
  return { start: s, end: new Date(s.getFullYear() + 1, s.getMonth(), 1), label: fyLabel(now) };
}

export function fmtDate(s: string): string {
  return new Date(s + "T00:00:00").toLocaleDateString("en-AU", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function fmtDateLong(s: string): string {
  return new Date(s + "T00:00:00").toLocaleDateString("en-AU", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function fmtShort(d: Date): string {
  return d.toLocaleDateString("en-AU", { day: "numeric", month: "short" });
}

export const MONTHS_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const MONTHS_FULL = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
export const DAYS_SHORT = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
