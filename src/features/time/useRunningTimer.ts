import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { findOne, findRecords, insertRecord, SCHEMAS } from "../../lib/blocks/gateway";
import { useSessionUser } from "../auth/useSessionUser";

export type RunningTimerState = { taskId: string; projectId: string; title: string; startedAt: number };

const STORAGE_KEY = "ledger:running-timer";

function readTimer(): RunningTimerState | undefined {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return undefined;
  try {
    const parsed = JSON.parse(raw) as RunningTimerState;
    if (!parsed.taskId || !parsed.startedAt) return undefined;
    return parsed;
  } catch {
    return undefined;
  }
}

export function minutesFromElapsed(ms: number): number {
  return Math.max(1, Math.round(ms / 60000));
}

export function formatMinutes(totalMinutes: number): string {
  return `${Math.floor(totalMinutes / 60)}:${String(totalMinutes % 60).padStart(2, "0")}`;
}

function formatElapsed(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function useRunningTimer() {
  const { user } = useSessionUser();
  const queryClient = useQueryClient();
  const [state, setState] = useState<RunningTimerState | undefined>(readTimer);
  const [, setTick] = useState(0);

  useEffect(() => {
    if (!state) return;
    const id = window.setInterval(() => setTick((value) => value + 1), 1000);
    return () => window.clearInterval(id);
  }, [state]);

  useEffect(() => {
    const sync = () => setState(readTimer());
    window.addEventListener("storage", sync);
    window.addEventListener("ledger:timer", sync);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener("ledger:timer", sync);
    };
  }, []);

  function persist(next: RunningTimerState | undefined) {
    if (next) localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    else localStorage.removeItem(STORAGE_KEY);
    setState(next);
    window.dispatchEvent(new Event("ledger:timer"));
  }

  function start(task: { itemId: string; projectId: string; title: string }) {
    const running = readTimer();
    if (running) return running;
    persist({ taskId: task.itemId, projectId: task.projectId, title: task.title, startedAt: Date.now() });
    return undefined;
  }

  async function stop() {
    const running = readTimer();
    if (!running) return;
    persist(undefined);
    const minutes = minutesFromElapsed(Date.now() - running.startedAt);
    const task = await findOne<Record<string, unknown>>(SCHEMAS.Task, ["billable"], running.taskId);
    const billable = String(task?.billable ?? "true");
    await insertRecord(SCHEMAS.TimeEntry, {
      taskId: running.taskId,
      projectId: running.projectId,
      personId: user.userId,
      personName: user.name,
      entryDate: new Date().toISOString(),
      minutes,
      note: "Tracked with the timer",
      billable,
      invoiceId: ""
    });
    await queryClient.invalidateQueries({ queryKey: ["time"] });
    await queryClient.invalidateQueries({ queryKey: ["data", "project-detail", "time", running.projectId] });
    await queryClient.invalidateQueries({ queryKey: ["data", "projects", "hours"] });
  }

  return {
    active: state ? { ...state, elapsed: formatElapsed(Date.now() - state.startedAt) } : undefined,
    start,
    stop
  };
}

export function useTaskTime(taskId: string) {
  const { user } = useSessionUser();
  return useQuery({
    enabled: Boolean(user.userId && taskId),
    queryFn: async () => {
      const page = await findRecords<Record<string, unknown>>(SCHEMAS.TimeEntry, ["taskId", "personId", "minutes"], { filter: { taskId }, pageSize: 200 });
      const mine = page.items.filter((row) => String(row.personId ?? "") === user.userId);
      return mine.reduce((sum, row) => sum + Number(row.minutes ?? 0), 0);
    },
    queryKey: ["time", "task", taskId, user.userId]
  });
}

export type AddTimeInput = {
  taskId: string;
  projectId: string;
  date: string;
  hours: number;
  minutes: number;
  note: string;
};

export function validateTimeInput(input: AddTimeInput, todayIso: string): string | undefined {
  if (!input.date) return "time.errDateRequired";
  if (input.date > todayIso) return "time.errFuture";
  const total = (input.hours || 0) * 60 + (input.minutes || 0);
  if (total < 1) return "time.errMin";
  if (total > 1440) return "time.errMax";
  if (!Number.isInteger(input.hours) || !Number.isInteger(input.minutes) || input.minutes < 0 || input.minutes > 59) {
    return "time.errWhole";
  }
  if (input.note.length > 500) return "time.errNote";
  return undefined;
}

export function useAddTime() {
  const { user } = useSessionUser();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: AddTimeInput) => {
      const minutes = input.hours * 60 + input.minutes;
      const task = await findOne<Record<string, unknown>>(SCHEMAS.Task, ["billable"], input.taskId);
      const billable = String(task?.billable ?? "Yes");
      const result = await insertRecord(SCHEMAS.TimeEntry, {
        taskId: input.taskId,
        projectId: input.projectId,
        personId: user.userId,
        personName: user.name,
        entryDate: new Date(`${input.date}T00:00:00.000Z`).toISOString(),
        minutes,
        note: input.note.trim(),
        billable,
        invoiceId: ""
      });
      return result.itemId as string;
    },
    onSuccess: (_data, input) => {
      void queryClient.invalidateQueries({ queryKey: ["time"] });
      void queryClient.invalidateQueries({ queryKey: ["data", "project-detail", "time", input.projectId] });
      void queryClient.invalidateQueries({ queryKey: ["data", "projects", "hours"] });
    }
  });
}
