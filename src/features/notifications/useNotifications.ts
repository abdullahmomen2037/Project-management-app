import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "../../app/providers/AuthProvider";
import { findRecords, insertRecord, patchRecord, SCHEMAS } from "../../lib/blocks/gateway";
import { useSessionUser } from "../auth/useSessionUser";

export type NotificationRow = {
  itemId: string;
  actorName: string;
  text: string;
  taskId?: string;
  projectId?: string;
  isUnread: boolean;
  initials: string;
  time: string;
};

const FIELDS = ["recipientId", "actorName", "text", "taskId", "projectId", "isRead"];

function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean) as string[];
  if (parts.length === 0) return "?";
  const first = parts[0] ?? "";
  if (parts.length === 1) return first.slice(0, 2).toUpperCase();
  const last = parts[parts.length - 1] ?? "";
  return `${first[0] ?? ""}${last[0] ?? ""}`.toUpperCase();
}

function relative(iso: unknown): string {
  if (!iso) return "";
  const then = new Date(String(iso)).getTime();
  if (Number.isNaN(then)) return "";
  const minutes = Math.round((Date.now() - then) / 60000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} h ago`;
  return new Date(then).toLocaleDateString();
}

export function useNotifications() {
  const { status } = useAuth();
  const { user } = useSessionUser();
  const queryClient = useQueryClient();
  const queryKey = ["notifications", user.userId];

  const query = useQuery({
    enabled: status === "authenticated" && Boolean(user.userId),
    queryFn: async () => {
      const page = await findRecords<Record<string, unknown>>(SCHEMAS.Notification, FIELDS, {
        filter: { recipientId: user.userId },
        sort: { CreatedDate: "desc" },
        pageSize: 50
      });
      return page.items.map<NotificationRow>((row) => ({
        itemId: String(row.ItemId ?? ""),
        actorName: String(row.actorName ?? ""),
        text: String(row.text ?? ""),
        taskId: row.taskId ? String(row.taskId) : undefined,
        projectId: row.projectId ? String(row.projectId) : undefined,
        isUnread: String(row.isRead ?? "false") !== "true",
        initials: initialsOf(String(row.actorName ?? "")),
        time: relative(row.CreatedDate)
      }));
    },
    queryKey
  });

  const markMut = useMutation({
    mutationFn: (itemId: string) => patchRecord(SCHEMAS.Notification, itemId, { isRead: "true" }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey })
  });

  const markAllMut = useMutation({
    mutationFn: async () => {
      const unread = (query.data ?? []).filter((item) => item.isUnread);
      await Promise.all(unread.map((item) => patchRecord(SCHEMAS.Notification, item.itemId, { isRead: "true" })));
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey })
  });

  const notifications = query.data ?? [];
  return {
    notifications,
    unread: notifications.filter((item) => item.isUnread).length,
    markRead: (itemId: string) => markMut.mutate(itemId),
    markAllRead: () => markAllMut.mutateAsync()
  };
}

export async function sendNotification(input: { recipientId: string; actorName: string; text: string; taskId?: string; projectId?: string }) {
  if (!input.recipientId) return;
  await insertRecord(SCHEMAS.Notification, {
    recipientId: input.recipientId,
    actorName: input.actorName,
    text: input.text,
    taskId: input.taskId ?? "",
    projectId: input.projectId ?? "",
    isRead: "false"
  });
}
