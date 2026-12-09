import { useState } from "react";
import type { FormEvent } from "react";
import { useT } from "../../lib/i18n/LocalizationProvider";
import { useSessionUser } from "../auth/useSessionUser";
import { useComments, useCreateComment, useDeleteComment, validateComment, formatCommentTime, commentInitials, commentNotificationRecipients } from "./useComments";
import { sendNotification } from "../notifications/useNotifications";
import "./CommentThread.css";

export function CommentThread({
  taskId,
  projectId,
  taskTitle,
  assigneeId,
  assigneeName,
  leadId,
  leadName,
  clientName
}: {
  taskId: string;
  projectId: string;
  taskTitle: string;
  assigneeId?: string;
  assigneeName?: string;
  leadId?: string;
  leadName?: string;
  clientName?: string;
}) {
  const { t } = useT();
  const { user } = useSessionUser();
  const comments = useComments(taskId);
  const createComment = useCreateComment(taskId, projectId);
  const deleteComment = useDeleteComment(taskId);
  const [text, setText] = useState("");
  const [error, setError] = useState<string | undefined>();
  const [postError, setPostError] = useState<string | undefined>();
  const [saved, setSaved] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setPostError(undefined);
    const code = validateComment(text);
    if (code) {
      setError(t(code as Parameters<typeof t>[0]));
      return;
    }
    setError(undefined);
    try {
      await createComment.mutateAsync({ text, authorId: user.userId, authorName: user.name });
      setText("");
      setSaved(true);
      window.setTimeout(() => setSaved(false), 2000);
      const actorName = user.name || "A teammate";
      const textBody = `${actorName} commented on ${taskTitle}`;
      const recipients = commentNotificationRecipients(assigneeId, leadId, user.userId);
      for (const recipientId of recipients) {
        await sendNotification({ recipientId, actorName, text: textBody, taskId, projectId });
      }
    } catch (err) {
      setPostError(t("comments.postFailed"));
      console.error(err);
    }
  }

  async function remove(itemId: string) {
    try {
      await deleteComment.mutateAsync(itemId);
    } catch (err) {
      setPostError(t("comments.deleteFailed"));
      console.error(err);
    }
  }

  const rows = comments.data?.items ?? [];

  return (
    <div className="cm-thread">
      <h3 className="ds-h3 cm-title">{t("comments.title")}</h3>
      {comments.isLoading ? (
        <p className="ds-text ds-muted">{t("common.loading")}</p>
      ) : comments.isError ? (
        <p className="ds-text">{t("comments.error")}</p>
      ) : rows.length === 0 ? (
        <p className="ds-text ds-muted">{t("comments.empty")}</p>
      ) : (
        <ul className="cm-list">
          {rows.map((comment) => {
            const mine = comment.authorId === user.userId || comment.CreatedBy === user.userId;
            const canRemove = mine || user.isAdmin;
            return (
              <li key={comment.ItemId} className="cm-item">
                <span className="ds-avatar ds-avatar-sm">{commentInitials(comment.authorName)}</span>
                <div className="cm-body">
                  <div className="cm-head">
                    <b className="cm-author">{comment.authorName ?? ""}</b>
                    <span className="cm-time">{formatCommentTime(comment.CreatedDate)}</span>
                    {canRemove ? (
                      <button className="cm-delete" type="button" onClick={() => void remove(comment.ItemId)}>{t("comments.delete")}</button>
                    ) : null}
                  </div>
                  <p className="cm-text">{comment.text}</p>
                </div>
              </li>
            );
          })}
        </ul>
      )}
      {saved ? <div className="ds-notice ds-notice-success" role="status">{t("comments.saved")}</div> : null}
      {postError ? <div className="ds-notice ds-notice-danger" role="alert">{postError}</div> : null}
      <form className="cm-form" onSubmit={onSubmit} noValidate>
        <label className="ds-label" htmlFor="cm-input">{t("comments.addLabel")}</label>
        <textarea
          id="cm-input"
          className="ds-textarea"
          rows={2}
          maxLength={2000}
          value={text}
          onChange={(event) => { setText(event.target.value); setError(undefined); }}
          placeholder={t("comments.placeholder")}
        />
        {error ? <span className="cm-field-error">{error}</span> : null}
        <div className="ds-form-actions">
          <button className="ds-btn" type="submit" disabled={createComment.isPending}>{t("comments.post")}</button>
        </div>
      </form>
    </div>
  );
}
