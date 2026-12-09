import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "../../app/providers/AuthProvider";
import { SCHEMAS, insertRecord, findRecords, patchRecord, removeRecord } from "../../lib/blocks/gateway";
import type { RecordAnswer } from "../../lib/blocks/gateway";
import type { TimeEntryRow } from "../timesheet/useTimesheet";

export type InvoiceStatus = "Draft" | "Sent" | "Paid";
export type InvoiceLine = {
  ItemId: string;
  CreatedBy?: string;
  number: string;
  clientId: string;
  clientName?: string;
  projectId: string;
  projectName?: string;
  hours: number;
  amount: number;
  total: number;
  rate: number;
  invoiceDate?: string;
  dueDate?: string;
  status: InvoiceStatus;
};

const INVOICE_FIELDS = [
  "number",
  "clientId",
  "clientName",
  "projectId",
  "projectName",
  "hours",
  "amount",
  "total",
  "rate",
  "invoiceDate",
  "dueDate",
  "status"
];

const BILLABLE_UNBILLED = (row: { billable?: string; invoiceId?: string }) =>
  String(row.billable ?? "") === "Yes" && !row.invoiceId;

export function useInvoices() {
  const { status } = useAuth();
  return useQuery({
    enabled: status === "authenticated",
    queryKey: ["data", "invoices"],
    queryFn: (): Promise<RecordAnswer<InvoiceLine>> =>
      findRecords<InvoiceLine>(SCHEMAS.Invoice, INVOICE_FIELDS, { sort: { number: -1 }, pageSize: 500 })
  });
}

export function useProjectInvoices(projectId: string | undefined) {
  const { status } = useAuth();
  return useQuery({
    enabled: status === "authenticated" && Boolean(projectId),
    queryKey: ["data", "invoices", "project", projectId ?? ""],
    queryFn: () => findRecords<InvoiceLine>(SCHEMAS.Invoice, INVOICE_FIELDS, { filter: { projectId }, pageSize: 200 })
  });
}

export function useUnbilledTime(projectId: string | undefined) {
  const { status } = useAuth();
  return useQuery({
    enabled: status === "authenticated" && Boolean(projectId),
    queryKey: ["data", "invoices", "unbilled", projectId ?? ""],
    queryFn: () =>
      findRecords<TimeEntryRow>(SCHEMAS.TimeEntry, ["projectId", "minutes", "billable", "invoiceId"], {
        filter: { projectId },
        pageSize: 1000
      })
  });
}

export function useUnbilledMinutes(projectId: string | undefined) {
  const query = useUnbilledTime(projectId);
  return { ...query, data: query.data ? sumUnbilledMinutes(query.data.items) : undefined };
}

/** Line amounts and the total are worked out here, from hours and rate, never typed. */
export function invoiceAmounts(totalMinutes: number, rate: number): { hours: number; amount: number } {
  const hours = Math.round((Math.max(0, totalMinutes) / 60) * 100) / 100;
  const amount = Math.round(hours * Math.max(0, Number(rate) || 0) * 100) / 100;
  return { hours, amount };
}

export function gatewayDate(value: string): string {
  return new Date(`${value}T00:00:00.000Z`).toISOString();
}

export function nextInvoiceNumber(existing: Array<{ number?: string }>, year: string): string {
  let lastSeq = 0;
  for (const row of existing) {
    const parts = String(row.number ?? "").split("-");
    if (parts[0] !== year) continue;
    const seq = Number(parts[1] || 0);
    if (Number.isFinite(seq) && seq > lastSeq) lastSeq = seq;
  }
  return `${year}-${String(lastSeq + 1).padStart(3, "0")}`;
}

export function useCreateInvoice() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: {
      projectId: string;
      clientId: string;
      clientName: string;
      projectName: string;
      rate: number;
      invoiceDate: string;
      dueDate: string;
    }) => {
      const timePage = await findRecords<TimeEntryRow>(SCHEMAS.TimeEntry, ["ItemId", "projectId", "minutes", "billable", "invoiceId"], {
        filter: { projectId: input.projectId },
        pageSize: 1000
      });
      const unbilled = timePage.items.filter(BILLABLE_UNBILLED);
      const totalMinutes = unbilled.reduce((sum, row) => sum + Number(row.minutes || 0), 0);
      if (totalMinutes <= 0) throw new Error("no-unbilled-hours");

      const invoicePage = await findRecords<{ number?: string }>(SCHEMAS.Invoice, ["number"], {
        filter: { clientId: input.clientId },
        pageSize: 1000
      });
      const year = String(input.invoiceDate).slice(0, 4);
      const { hours, amount } = invoiceAmounts(totalMinutes, input.rate);

      const saved = await insertRecord(SCHEMAS.Invoice, {
        number: nextInvoiceNumber(invoicePage.items, year),
        clientId: input.clientId,
        clientName: input.clientName,
        projectId: input.projectId,
        projectName: input.projectName,
        hours,
        amount,
        total: amount,
        rate: input.rate,
        invoiceDate: input.invoiceDate,
        dueDate: input.dueDate,
        status: "Draft"
      });
      if (!saved.itemId) throw new Error("The invoice was not saved.");

      for (const row of unbilled) {
        await patchRecord(SCHEMAS.TimeEntry, row.ItemId, { invoiceId: saved.itemId });
      }
      return saved.itemId;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["data", "invoices"] });
      void queryClient.invalidateQueries({ queryKey: ["data", "timesheet"] });
    }
  });
}

export function useSetInvoiceStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ itemId, status }: { itemId: string; status: InvoiceStatus }) => {
      await patchRecord(SCHEMAS.Invoice, itemId, { status });
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["data", "invoices"] });
    }
  });
}

export function useDeleteInvoice() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (itemId: string) => {
      await removeRecord(SCHEMAS.Invoice, itemId);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["data", "invoices"] });
    }
  });
}

export function invoiceInitials(name?: string): string {
  if (!name) return "?";
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return `${parts[0]?.[0] ?? ""}${parts.length > 1 ? parts[parts.length - 1]?.[0] ?? "" : ""}`.toUpperCase();
}

export function formatMoney(value: number): string {
  return `$${Number(value || 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function formatHours(hours: number): string {
  return Number(hours || 0).toFixed(2);
}

export function sumUnbilledMinutes(rows: Array<{ minutes?: number; billable?: string; invoiceId?: string }>): number {
  return rows.filter(BILLABLE_UNBILLED).reduce((sum, row) => sum + Number(row.minutes || 0), 0);
}
