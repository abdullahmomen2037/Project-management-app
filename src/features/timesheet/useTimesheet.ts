import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "../../app/providers/AuthProvider";
import { SCHEMAS, findRecords, insertRecord, removeRecord } from "../../lib/blocks/gateway";
import type { RecordAnswer } from "../../lib/blocks/gateway";
import type { WeekDay } from "./week";

export type TimeEntryRow = {
  ItemId: string;
  CreatedBy?: string;
  taskId: string;
  projectId: string;
  personId: string;
  personName?: string;
  entryDate?: string;
  minutes: number;
  note?: string;
  billable?: string;
  invoiceId?: string;
  projectName?: string;
  taskTitle?: string;
};

const ENTRY_FIELDS = ["taskId", "projectId", "personId", "personName", "entryDate", "minutes", "note", "billable", "invoiceId"];

export function entryDateIso(day: string): string {
  return new Date(`${day}T00:00:00.000Z`).toISOString();
}

export function useWeekEntries(days: WeekDay[], personId: string | undefined) {
  const { status } = useAuth();
  const first = days[0]?.iso;
  const last = days[6]?.iso;
  return useQuery({
    enabled: status === "authenticated" && Boolean(personId) && Boolean(first) && Boolean(last),
    queryKey: ["data", "timesheet", personId ?? "", first ?? "", last ?? ""],
    queryFn: async (): Promise<RecordAnswer<TimeEntryRow>> => {
      const answer = await findRecords<TimeEntryRow>(SCHEMAS.TimeEntry, ENTRY_FIELDS, {
        filter: { personId },
        pageSize: 500
      });
      const inWeek = (value?: string) => {
        if (!value) return false;
        const iso = new Date(value).toISOString().slice(0, 10);
        return iso >= (first ?? "") && iso <= (last ?? "");
      };
      const items = answer.items.filter((row) => inWeek(row.entryDate));
      return { items, totalCount: items.length };
    }
  });
}

export function useProjectNames() {
  const { status } = useAuth();
  return useQuery({
    enabled: status === "authenticated",
    queryKey: ["data", "timesheet", "projects"],
    queryFn: () => findRecords<{ ItemId: string; name: string }>(SCHEMAS.Project, ["name"], { pageSize: 500 })
  });
}

export function useTaskTitles(projectId: string | undefined) {
  const { status } = useAuth();
  return useQuery({
    enabled: status === "authenticated" && Boolean(projectId),
    queryKey: ["data", "timesheet", "tasks", projectId ?? ""],
    queryFn: () => findRecords<{ ItemId: string; title: string; billable?: string }>(SCHEMAS.Task, ["title", "billable"], { filter: { projectId }, pageSize: 500 })
  });
}

export function useAddWeekTime() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: { taskId: string; projectId: string; personId: string; personName: string; day: string; minutes: number; note: string; billable: string }) => {
      const result = await insertRecord(SCHEMAS.TimeEntry, {
        taskId: input.taskId,
        projectId: input.projectId,
        personId: input.personId,
        personName: input.personName,
        entryDate: entryDateIso(input.day),
        minutes: input.minutes,
        note: input.note.trim(),
        billable: input.billable,
        invoiceId: ""
      });
      return result.itemId as string;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["data", "timesheet"] });
      void queryClient.invalidateQueries({ queryKey: ["time"] });
    }
  });
}

export { removeRecord, SCHEMAS };


