import { useState } from "react";
import type { FormEvent } from "react";
import { Modal } from "../../shared/ui/Modal";
import { useT } from "../../lib/i18n/LocalizationProvider";
import { useSessionUser, usePeople } from "../auth/useSessionUser";
import { useCreateTask, useUpdateTask, useDeleteTask, canManageTasks, TASK_PRIORITIES, TASK_STATUSES } from "./useTasks";
import type { TaskFields, TaskRecord, TaskPriority, TaskStatus } from "./useTasks";
import { validateTask } from "./taskRules";
import { CommentThread } from "../comments/CommentThread";
import { shouldNotifyOnAssign } from "../comments/useComments";
import { TaskTime } from "../time/TaskTime";
import { sendNotification } from "../notifications/useNotifications";
import "./TaskPanel.css";

function asDateInput(value?: string): string {
  if (!value) return "";
  return new Date(value).toISOString().slice(0, 10);
}

function toFields(task?: TaskRecord): TaskFields {
  return {
    title: task?.title ?? "",
    status: task?.status ?? "Backlog",
    assigneeId: task?.assigneeId ?? "",
    assigneeName: task?.assigneeName ?? "",
    dueDate: asDateInput(task?.dueDate),
    priority: task?.priority ?? "Medium",
    billable: task ? task.billable === "Yes" : true,
    description: task?.description ?? "",
    boardOrder: task?.boardOrder ?? 0
  };
}

export function TaskPanel({
  projectId,
  leadId,
  leadName,
  task,
  onClose,
  onSaved
}: {
  projectId: string;
  projectName?: string;
  leadId?: string;
  leadName?: string;
  task?: TaskRecord;
  onClose: () => void;
  onSaved: () => void;
}) {
  const { t } = useT();
  const { user } = useSessionUser();
  const people = usePeople();
  const createTask = useCreateTask(projectId);
  const updateTask = useUpdateTask(projectId);
  const deleteTask = useDeleteTask(projectId);
  const [fields, setFields] = useState<TaskFields>(() => toFields(task));
  const [errors, setErrors] = useState<Partial<Record<"title", string>>>({});
  const [formError, setFormError] = useState<string | undefined>();
  const [showDelete, setShowDelete] = useState(false);

  const canEdit = canManageTasks(user.roles);
  const busy = createTask.isPending || updateTask.isPending || deleteTask.isPending;
  const peopleList = people.data ?? [];

  function set<K extends keyof TaskFields>(key: K, value: TaskFields[K]) {
    setFields((prev) => ({ ...prev, [key]: value }));
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (!canEdit) return;
    setFormError(undefined);
    const codes = validateTask(fields);
    const next: typeof errors = {};
    for (const [key, code] of Object.entries(codes)) {
      (next as Record<string, string>)[key] = t(code as Parameters<typeof t>[0]);
    }
    setErrors(next);
    if (Object.keys(codes).length > 0) return;
    try {
      const previousAssignee = task?.assigneeId ?? "";
      if (task) {
        await updateTask.mutateAsync({ itemId: task.ItemId, payload: { ...fields, title: fields.title.trim() } as unknown as Record<string, unknown> });
      } else {
        await createTask.mutateAsync(fields);
      }
      if (fields.assigneeId && shouldNotifyOnAssign(fields.assigneeId, previousAssignee, user.userId)) {
        await sendNotification({
          recipientId: fields.assigneeId,
          actorName: user.name || "A teammate",
          text: `${user.name || "A teammate"} assigned you ${fields.title.trim()}`,
          taskId: task?.ItemId,
          projectId
        });
      }
      onSaved();
    } catch (error) {
      setFormError(t("tasks.saveFailed"));
      console.error(error);
    }
  }

  async function remove() {
    if (!task) return;
    setFormError(undefined);
    try {
      await deleteTask.mutateAsync(task.ItemId);
      onSaved();
    } catch (error) {
      setFormError(t("tasks.deleteFailed"));
      console.error(error);
    }
  }

  return (
    <Modal title={task ? t("tasks.panelTitle") : t("tasks.newTitle")} onClose={onClose}>
      <form className="ds-form tp-form" onSubmit={onSubmit} noValidate>
        <div className="ds-field">
          <label className="ds-label" htmlFor="tp-title">{t("tasks.fieldTitle")}</label>
          <input id="tp-title" className="ds-input" value={fields.title} maxLength={200} disabled={!canEdit} onChange={(event) => set("title", event.target.value)} />
          {errors.title ? <span className="tp-field-error">{errors.title}</span> : null}
        </div>
        <div className="ds-form-row">
          <div className="ds-field">
            <label className="ds-label" htmlFor="tp-status">{t("tasks.fieldStatus")}</label>
            <select id="tp-status" className="ds-select" value={fields.status} disabled={!canEdit} onChange={(event) => set("status", event.target.value as TaskStatus)}>
              {TASK_STATUSES.map((value) => <option key={value} value={value}>{value}</option>)}
            </select>
          </div>
          <div className="ds-field">
            <label className="ds-label" htmlFor="tp-priority">{t("tasks.fieldPriority")}</label>
            <select id="tp-priority" className="ds-select" value={fields.priority} disabled={!canEdit} onChange={(event) => set("priority", event.target.value as TaskPriority)}>
              {TASK_PRIORITIES.map((value) => <option key={value} value={value}>{value}</option>)}
            </select>
          </div>
        </div>
        <div className="ds-form-row">
          <div className="ds-field">
            <label className="ds-label" htmlFor="tp-assignee">{t("tasks.fieldAssignee")}</label>
            <select
              id="tp-assignee"
              className="ds-select"
              value={fields.assigneeId ?? ""}
              disabled={!canEdit}
              onChange={(event) => {
                const person = peopleList.find((entry) => entry.userId === event.target.value);
                setFields((prev) => ({ ...prev, assigneeId: event.target.value, assigneeName: person?.name ?? "" }));
              }}
            >
              <option value="">{t("tasks.noAssignee")}</option>
              {peopleList.map((person) => <option key={person.userId} value={person.userId}>{person.name}</option>)}
            </select>
          </div>
          <div className="ds-field">
            <label className="ds-label" htmlFor="tp-due">{t("tasks.fieldDue")}</label>
            <input id="tp-due" className="ds-input" type="date" value={fields.dueDate ?? ""} disabled={!canEdit} onChange={(event) => set("dueDate", event.target.value)} />
          </div>
        </div>
        <label className="tp-check">
          <input type="checkbox" className="ds-check" checked={fields.billable} disabled={!canEdit} onChange={(event) => set("billable", event.target.checked)} />
          <span>{t("tasks.fieldBillable")}</span>
        </label>
        <div className="ds-field">
          <label className="ds-label" htmlFor="tp-description">{t("tasks.fieldDescription")}</label>
          <textarea id="tp-description" className="ds-textarea" rows={3} value={fields.description ?? ""} disabled={!canEdit} onChange={(event) => set("description", event.target.value)} />
        </div>
        {formError ? <div className="ds-notice ds-notice-danger" role="alert">{formError}</div> : null}
        <div className="ds-form-actions">
          {task && canEdit ? (
            showDelete ? (
              <button className="ds-btn ds-btn-danger" type="button" onClick={() => void remove()} disabled={busy}>{t("tasks.confirmDelete")}</button>
            ) : (
              <button className="ds-btn ds-btn-danger" type="button" onClick={() => setShowDelete(true)}>{t("tasks.delete")}</button>
            )
          ) : null}
          <span className="ds-spacer" />
          <button className="ds-btn ds-btn-secondary" type="button" onClick={onClose}>{canEdit ? t("common.cancel") : t("common.close")}</button>
          {canEdit ? (
            <button className="ds-btn" type="submit" disabled={busy}>{busy ? t("common.saving") : t("tasks.saveTask")}</button>
          ) : null}
        </div>
      </form>
      {task ? (
        <TaskTime taskId={task.ItemId} projectId={projectId} taskTitle={task.title} />
      ) : null}
      {task ? (
        <CommentThread
          taskId={task.ItemId}
          projectId={projectId}
          taskTitle={task.title}
          assigneeId={task.assigneeId}
          assigneeName={task.assigneeName}
          leadId={leadId}
          leadName={leadName}
        />
      ) : null}
    </Modal>
  );
}
