import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "../../app/providers/AuthProvider";
import { blocksClient } from "../../lib/blocks/client";
import { SCHEMAS, findRecords, insertRecord, patchRecord, removeRecord } from "../../lib/blocks/gateway";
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

export function useUnbilledMinutes(projectId: string | undefined) {
  const { status } = useAuth();
  return useQuery({
    enabled: status === "authenticated" && Boolean(projectId),
    queryKey: ["data", "invoices", "unbilled", projectId ?? ""],
    queryFn: async () => {
      const page = await findRecords<TimeEntryRow>(SCHEMAS.TimeEntry, ["projectId", "minutes", "billable", "invoiceId"], {
        filter: { projectId },
        pageSize: 1000
      });
      return sumUnbilledMinutes(page.items);
    }
  });
}

type LogicClient = {
  logic?: { functions?: { call?: (id: string, options: unknown) => Promise<unknown> } };
};

export function invoiceFunctionId(): string | undefined {
  return import.meta.env.VITE_INVOICE_FUNCTION_ID || undefined;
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
      const fnId = invoiceFunctionId();
      const logic = (blocksClient as unknown as LogicClient).logic;
      if (!fnId || !logic?.functions?.call) {
        throw new Error("no-calculator");
      }
      const answer = (await logic.functions.call(fnId, {
        method: "POST",
        body: input
      })) as { error?: string; invoiceId?: string } | undefined;
      if (answer?.error === "no-unbilled-hours") throw new Error("no-unbilled-hours");
      if (answer?.error) throw new Error(answer.error);
      return answer?.invoiceId as string;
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

export { insertRecord };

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
  return rows
    .filter((row) => String(row.billable ?? "") === "Yes" && !row.invoiceId)
    .reduce((sum, row) => sum + Number(row.minutes || 0), 0);
}
