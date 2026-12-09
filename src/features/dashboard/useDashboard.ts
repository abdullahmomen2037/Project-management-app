import { useQuery } from "@tanstack/react-query";
import { useAuth } from "../../app/providers/AuthProvider";
import { SCHEMAS, findRecords } from "../../lib/blocks/gateway";

export type HoursRow = { projectId: string; minutes: number; entryDate?: string };
export type RevenueRow = { total: number; invoiceDate?: string; status: string };
export type OverdueTask = {
  ItemId: string;
  title: string;
  status: string;
  dueDate?: string;
  assigneeName?: string;
  projectId: string;
};

export function useDashboardTime() {
  const { status } = useAuth();
  return useQuery({
    enabled: status === "authenticated",
    queryKey: ["data", "dashboard", "time"],
    queryFn: () => findRecords<HoursRow>(SCHEMAS.TimeEntry, ["projectId", "minutes", "entryDate"], { pageSize: 1000 })
  });
}

export function useDashboardProjects() {
  const { status } = useAuth();
  return useQuery({
    enabled: status === "authenticated",
    queryKey: ["data", "dashboard", "projects"],
    queryFn: () => findRecords<{ ItemId: string; name: string }>(SCHEMAS.Project, ["name"], { pageSize: 500 })
  });
}

export function useDashboardInvoices(enabled: boolean) {
  const { status } = useAuth();
  return useQuery({
    enabled: status === "authenticated" && enabled,
    queryKey: ["data", "dashboard", "invoices"],
    queryFn: () => findRecords<RevenueRow>(SCHEMAS.Invoice, ["total", "invoiceDate", "status"], { pageSize: 1000 })
  });
}

export function useDashboardTasks() {
  const { status } = useAuth();
  return useQuery({
    enabled: status === "authenticated",
    queryKey: ["data", "dashboard", "tasks"],
    queryFn: () => findRecords<OverdueTask>(SCHEMAS.Task, ["title", "status", "dueDate", "assigneeName", "projectId"], { pageSize: 1000 })
  });
}

export type MonthKey = { key: string; label: string };

export function monthKeyOf(iso: string): string {
  return iso.slice(0, 7);
}

export function hoursByProject(rows: HoursRow[], monthKey: string): Array<{ projectId: string; minutes: number }> {
  const map = new Map<string, number>();
  for (const row of rows) {
    if (!row.entryDate) continue;
    if (monthKeyOf(new Date(row.entryDate).toISOString()) !== monthKey) continue;
    map.set(row.projectId, (map.get(row.projectId) ?? 0) + Number(row.minutes || 0));
  }
  return Array.from(map.entries())
    .map(([projectId, minutes]) => ({ projectId, minutes }))
    .sort((a, b) => b.minutes - a.minutes);
}

export function last12Months(from = new Date()): MonthKey[] {
  const months: MonthKey[] = [];
  for (let i = 11; i >= 0; i -= 1) {
    const d = new Date(from.getFullYear(), from.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    months.push({ key, label: d.toLocaleDateString("en-GB", { month: "short" }) });
  }
  return months;
}

export function revenueByMonth(rows: RevenueRow[], months: MonthKey[]): Array<MonthKey & { total: number }> {
  const totals = new Map<string, number>();
  for (const row of rows) {
    if (row.status !== "Sent" && row.status !== "Paid") continue;
    if (!row.invoiceDate) continue;
    const key = monthKeyOf(new Date(row.invoiceDate).toISOString());
    totals.set(key, (totals.get(key) ?? 0) + Number(row.total || 0));
  }
  return months.map((month) => ({ ...month, total: totals.get(month.key) ?? 0 }));
}

export function isOverdue(task: OverdueTask, today = new Date()): boolean {
  if (!task.dueDate || task.status === "Done") return false;
  const start = new Date(today);
  start.setHours(0, 0, 0, 0);
  return new Date(task.dueDate).getTime() < start.getTime();
}

export function overdueTasks(tasks: OverdueTask[]): OverdueTask[] {
  return tasks.filter((task) => isOverdue(task)).sort((a, b) => (a.dueDate ?? "").localeCompare(b.dueDate ?? ""));
}
