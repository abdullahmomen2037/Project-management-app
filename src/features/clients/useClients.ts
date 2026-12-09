import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "../../app/providers/AuthProvider";
import { SCHEMAS, findRecords, insertRecord, patchRecord } from "../../lib/blocks/gateway";
import type { RecordAnswer } from "../../lib/blocks/gateway";
import { isDuplicateClientName } from "./clientRules";

export type ClientStatus = "Active" | "Archived";

export type ClientRecord = {
  ItemId: string;
  CreatedBy?: string;
  CreatedDate?: string;
  companyName: string;
  contactName: string;
  contactEmail: string;
  defaultHourlyRate: number;
  status: ClientStatus;
  notes?: string;
};

export type ClientFields = {
  companyName: string;
  contactName: string;
  contactEmail: string;
  defaultHourlyRate: number;
  status: ClientStatus;
  notes?: string;
};

const CLIENT_FIELDS = ["companyName", "contactName", "contactEmail", "defaultHourlyRate", "status", "notes"];
const CLIENT_KEY = ["data", "clients"];

export function useClients() {
  const { status } = useAuth();
  return useQuery({
    enabled: status === "authenticated",
    queryKey: CLIENT_KEY,
    queryFn: (): Promise<RecordAnswer<ClientRecord>> =>
      findRecords<ClientRecord>(SCHEMAS.Client, CLIENT_FIELDS, {
        sort: { companyName: 1 }
      })
  });
}

export function useSaveClient() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ fields, existing }: { fields: ClientFields; existing: ClientRecord[] }) => {
      if (isDuplicateClientName(fields.companyName, existing)) throw new Error("duplicate-name");
      const payload: Record<string, unknown> = {
        companyName: fields.companyName.trim(),
        contactName: fields.contactName.trim(),
        contactEmail: fields.contactEmail.trim(),
        defaultHourlyRate: fields.defaultHourlyRate,
        status: fields.status,
        notes: fields.notes?.trim() ?? ""
      };
      const result = await insertRecord(SCHEMAS.Client, payload);
      return result.itemId as string;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: CLIENT_KEY });
    }
  });
}

export function useUpdateClient() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ itemId, payload }: { itemId: string; payload: Record<string, unknown> }) => {
      await patchRecord(SCHEMAS.Client, itemId, payload);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: CLIENT_KEY });
    }
  });
}

export function clientSlug(companyName: string): string {
  return companyName
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function findClientBySlug(clients: ClientRecord[], slug: string): ClientRecord | undefined {
  return clients.find((client) => clientSlug(client.companyName) === slug);
}
