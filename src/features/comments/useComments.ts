import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "../../app/providers/AuthProvider";
import { SCHEMAS, findRecords, insertRecord, removeRecord } from "../../lib/blocks/gateway";
import type { RecordAnswer } from "../../lib/blocks/gateway";

export type CommentRecord = {
  ItemId: string;
  CreatedBy?: string;
  CreatedDate?: string;
  text: string;
  taskId: string;
  projectId: string;
  authorId?: string;
  authorName?: string;
};

const COMMENT_FIELDS = ["text", "taskId", "projectId", "authorId", "authorName"];

export function commentsQueryKey(taskId: string): string[] {
  return ["data", "task-comments", taskId];
}

export function useComments(taskId: string) {
  const { status } = useAuth();
  return useQuery({
    enabled: status === "authenticated" && Boolean(taskId),
    queryKey: ["data", "task-comments", taskId],
    queryFn: (): Promise<RecordAnswer<CommentRecord>> =>
      findRecords<CommentRecord>(SCHEMAS.Comment, COMMENT_FIELDS, {
        filter: { taskId },
        sort: { CreatedDate: "asc" },
        pageSize: 500
      })
  });
}

export function useCreateComment(taskId: string, projectId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ text, authorId, authorName }: { text: string; authorId: string; authorName: string }) => {
      const result = await insertRecord(SCHEMAS.Comment, {
        text: text.trim(),
        taskId,
        projectId,
        authorId,
        authorName
      });
      return result.itemId as string;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: commentsQueryKey(taskId) });
    }
  });
}

export function useDeleteComment(taskId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (itemId: string) => {
      await removeRecord(SCHEMAS.Comment, itemId);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: commentsQueryKey(taskId) });
    }
  });
}

export function validateComment(text: string): string | undefined {
  if (!text.trim()) return "comments.errRequired";
  if (text.trim().length > 2000) return "comments.errLong";
  return undefined;
}

export function formatCommentTime(iso?: string): string {
  if (!iso) return "";
  const then = new Date(iso);
  if (Number.isNaN(then.getTime())) return "";
  return then.toLocaleString("en-GB", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });
}

export function commentInitials(name?: string): string {
  if (!name) return "?";
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const first = parts[0]?.[0] ?? "";
  const last = parts.length > 1 ? parts[parts.length - 1]?.[0] ?? "" : "";
  return `${first}${last}`.toUpperCase() || name.slice(0, 2).toUpperCase();
}

export function commentNotificationRecipients(assigneeId: string | undefined, leadId: string | undefined, actorId: string): string[] {
  const set = new Set<string>();
  if (assigneeId) set.add(assigneeId);
  if (leadId) set.add(leadId);
  set.delete(actorId);
  return Array.from(set);
}

export function shouldNotifyOnAssign(newAssigneeId: string | undefined, previousAssigneeId: string | undefined, actorId: string): boolean {
  return Boolean(newAssigneeId) && newAssigneeId !== previousAssigneeId && newAssigneeId !== actorId;
}
