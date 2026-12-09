import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "../../app/providers/AuthProvider";
import { SCHEMAS, findRecords, insertRecord, patchRecord, removeRecord, fullIsoDate } from "../../lib/blocks/gateway";
import type { RecordAnswer } from "../../lib/blocks/gateway";

export type ProjectStatus = "Planning" | "Active" | "On hold" | "Complete";

export type ProjectRecord = {
  ItemId: string;
  CreatedBy?: string;
  CreatedDate?: string;
  name: string;
  clientId: string;
  clientName?: string;
  status: ProjectStatus;
  startDate?: string;
  dueDate?: string;
  leadId?: string;
  leadName?: string;
  description?: string;
};

export type ProjectFields = {
  name: string;
  clientId: string;
  clientName?: string;
  status: ProjectStatus;
  startDate?: string;
  dueDate?: string;
  leadId?: string;
  leadName?: string;
  description?: string;
};

const PROJECT_FIELDS = ["name", "clientId", "clientName", "status", "startDate", "dueDate", "leadId", "leadName", "description"];
const PROJECT_KEY = ["data", "projects"];

export function useProjects() {
  const { status } = useAuth();
  return useQuery({
    enabled: status === "authenticated",
    queryKey: PROJECT_KEY,
    queryFn: (): Promise<RecordAnswer<ProjectRecord>> =>
      findRecords<ProjectRecord>(SCHEMAS.Project, PROJECT_FIELDS, {
        sort: { dueDate: 1 }
      })
  });
}

export function useProjectHours() {
  const { status } = useAuth();
  return useQuery({
    enabled: status === "authenticated",
    queryKey: ["data", "projects", "hours"],
    queryFn: () =>
      findRecords<{ projectId: string; minutes: number; invoiceId?: string }>(
        SCHEMAS.TimeEntry,
        ["projectId", "minutes", "invoiceId"],
        { pageSize: 500 }
      )
  });
}

function projectPayload(fields: ProjectFields): Record<string, unknown> {
  return {
    name: fields.name.trim(),
    clientId: fields.clientId,
    clientName: fields.clientName ?? "",
    status: fields.status,
    startDate: fields.startDate ? fullIsoDate(fields.startDate) : null,
    dueDate: fields.dueDate ? fullIsoDate(fields.dueDate) : null,
    leadId: fields.leadId ?? "",
    leadName: fields.leadName ?? "",
    description: fields.description?.trim() ?? ""
  };
}

export function useCreateProject() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (fields: ProjectFields) => {
      const result = await insertRecord(SCHEMAS.Project, projectPayload(fields));
      return result.itemId as string;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: PROJECT_KEY });
    }
  });
}

export function useUpdateProject() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ itemId, fields }: { itemId: string; fields: ProjectFields }) => {
      await patchRecord(SCHEMAS.Project, itemId, projectPayload(fields));
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: PROJECT_KEY });
    }
  });
}

export function useDeleteProject() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (itemId: string) => {
      await removeRecord(SCHEMAS.Project, itemId);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: PROJECT_KEY });
    }
  });
}

export function projectDoneWhenDuePassed(project: ProjectRecord, today = new Date()): boolean {
  if (!project.dueDate || project.status === "Complete") return false;
  return new Date(project.dueDate).getTime() < new Date(today.toISOString().slice(0, 10)).getTime();
}

export function statusBadgeClass(status: ProjectStatus): string {
  switch (status) {
    case "Active":
      return "ds-badge-success";
    case "On hold":
      return "ds-badge-warning";
    case "Planning":
      return "ds-badge-info";
    default:
      return "ds-badge-quiet";
  }
}
