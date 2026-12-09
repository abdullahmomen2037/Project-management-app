import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "../../app/providers/AuthProvider";
import { SCHEMAS, findRecords, insertRecord, patchRecord, removeRecord, fullIsoDate } from "../../lib/blocks/gateway";
import type { RecordAnswer } from "../../lib/blocks/gateway";

export type TaskStatus = "Backlog" | "In progress" | "Review" | "Done";
export type TaskPriority = "Low" | "Medium" | "High" | "Urgent";

export const TASK_STATUSES: TaskStatus[] = ["Backlog", "In progress", "Review", "Done"];
export const TASK_PRIORITIES: TaskPriority[] = ["Low", "Medium", "High", "Urgent"];

export type TaskRecord = {
  ItemId: string;
  CreatedBy?: string;
  title: string;
  projectId: string;
  status: TaskStatus;
  assigneeId?: string;
  assigneeName?: string;
  dueDate?: string;
  priority: TaskPriority;
  billable: string;
  description?: string;
  boardOrder?: number;
};

export type TaskFields = {
  title: string;
  status: TaskStatus;
  assigneeId?: string;
  assigneeName?: string;
  dueDate?: string;
  priority: TaskPriority;
  billable: boolean;
  description?: string;
  boardOrder?: number;
};

const TASK_FIELDS = [
  "title",
  "projectId",
  "status",
  "assigneeId",
  "assigneeName",
  "dueDate",
  "priority",
  "billable",
  "description",
  "boardOrder"
];

export function taskQueryKey(projectId: string): string[] {
  return ["data", "project-tasks", projectId];
}

export function useProjectTasks(projectId: string | undefined) {
  const { status } = useAuth();
  return useQuery({
    enabled: status === "authenticated" && Boolean(projectId),
    queryKey: ["data", "project-tasks", projectId ?? ""],
    queryFn: (): Promise<RecordAnswer<TaskRecord>> =>
      findRecords<TaskRecord>(SCHEMAS.Task, TASK_FIELDS, {
        filter: { projectId },
        pageSize: 500
      })
  });
}

export function taskPayload(fields: TaskFields): Record<string, unknown> {
  return {
    title: fields.title.trim(),
    status: fields.status,
    assigneeId: fields.assigneeId ?? "",
    assigneeName: fields.assigneeName ?? "",
    dueDate: fields.dueDate ? fullIsoDate(fields.dueDate) : null,
    priority: fields.priority,
    billable: fields.billable ? "Yes" : "No",
    description: fields.description?.trim() ?? "",
    boardOrder: fields.boardOrder ?? 0
  };
}

export function useCreateTask(projectId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (fields: TaskFields) => {
      const result = await insertRecord(SCHEMAS.Task, { ...taskPayload(fields), projectId });
      return result.itemId as string;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: taskQueryKey(projectId) });
    }
  });
}

export function useUpdateTask(projectId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ itemId, payload }: { itemId: string; payload: Record<string, unknown> }) => {
      await patchRecord(SCHEMAS.Task, itemId, payload);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: taskQueryKey(projectId) });
    }
  });
}

export function useMoveTask(projectId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ itemId, status, boardOrder }: { itemId: string; status: TaskStatus; boardOrder: number }) => {
      await patchRecord(SCHEMAS.Task, itemId, { status, boardOrder });
    },
    onMutate: async ({ itemId, status, boardOrder }) => {
      await queryClient.cancelQueries({ queryKey: taskQueryKey(projectId) });
      const previous = queryClient.getQueryData<RecordAnswer<TaskRecord>>(taskQueryKey(projectId));
      if (previous) {
        queryClient.setQueryData<RecordAnswer<TaskRecord>>(taskQueryKey(projectId), {
          ...previous,
          items: previous.items.map((task) =>
            task.ItemId === itemId ? { ...task, status, boardOrder } : task
          )
        });
      }
      return { previous };
    },
    onError: (_error, _vars, context) => {
      if (context?.previous) queryClient.setQueryData(taskQueryKey(projectId), context.previous);
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: taskQueryKey(projectId) });
    }
  });
}

export function useDeleteTask(projectId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (itemId: string) => {
      await removeRecord(SCHEMAS.Task, itemId);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: taskQueryKey(projectId) });
    }
  });
}

export function isTaskOverdue(task: TaskRecord, today = new Date()): boolean {
  if (!task.dueDate || task.status === "Done") return false;
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  return new Date(task.dueDate).getTime() < start.getTime();
}

export function formatTaskDue(value?: string): string {
  if (!value) return "";
  return new Date(value).toLocaleDateString("en-GB", { day: "2-digit", month: "short" });
}

export function initialsOfName(name?: string): string {
  if (!name) return "";
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const first = parts[0]?.[0] ?? "";
  const last = parts.length > 1 ? parts[parts.length - 1]?.[0] ?? "" : "";
  return `${first}${last}`.toUpperCase() || name.slice(0, 2).toUpperCase();
}

export type AgencyRole = "admin" | "employee" | "customer";

export function canManageTasks(roles: AgencyRole[]): boolean {
  return roles.includes("admin") || roles.includes("employee");
}

export function buildMovePayload(status: TaskStatus, boardOrder: number): { status: TaskStatus; boardOrder: number } {
  return { status, boardOrder };
}

export function orderColumn<T extends { boardOrder?: number }>(tasks: T[]): T[] {
  return [...tasks].sort((a, b) => (a.boardOrder ?? 0) - (b.boardOrder ?? 0));
}

export function priorityTone(priority: TaskPriority): string {
  switch (priority) {
    case "Urgent":
      return "ds-badge-danger";
    case "High":
      return "ds-badge-warning";
    case "Low":
      return "ds-badge-quiet";
    default:
      return "ds-badge-info";
  }
}
