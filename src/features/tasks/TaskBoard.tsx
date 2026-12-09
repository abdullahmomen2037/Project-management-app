import { useMemo, useState } from "react";
import type { DragEvent } from "react";
import { useT } from "../../lib/i18n/LocalizationProvider";
import { useSessionUser } from "../auth/useSessionUser";
import {
  TASK_STATUSES,
  TASK_PRIORITIES,
  useProjectTasks,
  useMoveTask,
  canManageTasks,
  buildMovePayload,
  orderColumn,
  isTaskOverdue,
  formatTaskDue,
  initialsOfName,
  priorityTone
} from "./useTasks";
import type { TaskRecord, TaskStatus } from "./useTasks";
import { TaskPanel } from "./TaskPanel";
import "./TaskBoard.css";

export function TaskBoard({ projectId, projectName, leadId, leadName }: { projectId: string; projectName: string; leadId?: string; leadName?: string }) {
  const { t } = useT();
  const { user } = useSessionUser();
  const tasks = useProjectTasks(projectId);
  const moveTask = useMoveTask(projectId);
  const [assigneeFilter, setAssigneeFilter] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("");
  const [search, setSearch] = useState("");
  const [dragId, setDragId] = useState<string | null>(null);
  const [openTask, setOpenTask] = useState<TaskRecord | null>(null);
  const [creating, setCreating] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  function handleSaved() {
    setCreating(false);
    setOpenTask(null);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 3000);
  }

  const canEdit = canManageTasks(user.roles);

  const people = useMemo(() => {
    const map = new Map<string, string>();
    for (const task of tasks.data?.items ?? []) {
      if (task.assigneeId && task.assigneeName) map.set(task.assigneeId, task.assigneeName);
    }
    return Array.from(map.entries());
  }, [tasks.data]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return (tasks.data?.items ?? []).filter((task) => {
      if (assigneeFilter && task.assigneeId !== assigneeFilter) return false;
      if (priorityFilter && task.priority !== priorityFilter) return false;
      if (term && !task.title.toLowerCase().includes(term)) return false;
      return true;
    });
  }, [tasks.data, assigneeFilter, priorityFilter, search]);

  const byColumn = useMemo(() => {
    const groups: Record<TaskStatus, TaskRecord[]> = { Backlog: [], "In progress": [], Review: [], Done: [] };
    for (const task of filtered) {
      (groups[task.status] ?? groups.Backlog).push(task);
    }
    for (const status of TASK_STATUSES) {
      groups[status] = orderColumn(groups[status]);
    }
    return groups;
  }, [filtered]);

  function onDrop(status: TaskStatus) {
    return (event: DragEvent) => {
      event.preventDefault();
      const id = dragId ?? event.dataTransfer.getData("text/plain");
      setDragId(null);
      if (!id || !canEdit) return;
      const task = (tasks.data?.items ?? []).find((entry) => entry.ItemId === id);
      if (!task || task.status === status) return;
      const order = (byColumn[status]?.length ?? 0) + 1;
      const payload = buildMovePayload(status, order);
      moveTask.mutate({ itemId: id, ...payload });
    };
  }

  function allowsDrop(event: DragEvent) {
    if (!canEdit) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
  }

  const total = tasks.data?.items.length ?? 0;

  return (
    <section className="pj-section tb-section">
      <div className="pj-section-head">
        <h2 className="ds-h2">{t("tasks.boardTitle")}</h2>
        <div className="ds-actions">
          {savedNotice ? <span className="ds-badge ds-badge-success" role="status">{t("tasks.saved")}</span> : null}
          {canEdit ? (
            <button className="ds-btn ds-btn-sm" type="button" onClick={() => setCreating(true)}>
              {t("tasks.addTask")}
            </button>
          ) : null}
        </div>
      </div>

      <div className="ds-filter-bar tb-filters">
        <label className="ds-search tb-search">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <input className="ds-input ds-input-sm" type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder={t("tasks.searchPlaceholder")} aria-label={t("tasks.searchPlaceholder")} />
        </label>
        <select className="ds-select ds-input-sm" aria-label={t("tasks.filterAssignee")} value={assigneeFilter} onChange={(event) => setAssigneeFilter(event.target.value)}>
          <option value="">{t("tasks.allAssignees")}</option>
          {people.map(([id, name]) => (
            <option key={id} value={id}>{name}</option>
          ))}
        </select>
        <select className="ds-select ds-input-sm" aria-label={t("tasks.filterPriority")} value={priorityFilter} onChange={(event) => setPriorityFilter(event.target.value)}>
          <option value="">{t("tasks.allPriorities")}</option>
          {TASK_PRIORITIES.map((value) => (
            <option key={value} value={value}>{value}</option>
          ))}
        </select>
      </div>

      {tasks.isLoading ? (
        <p className="ds-text ds-muted">{t("common.loading")}</p>
      ) : tasks.isError ? (
        <p className="ds-text">{t("tasks.error")}</p>
      ) : total === 0 ? (
        <div className="ds-empty">
          <p className="ds-text">{t("tasks.empty")}</p>
          {canEdit ? (
            <button className="ds-btn" type="button" onClick={() => setCreating(true)}>{t("tasks.addTask")}</button>
          ) : null}
        </div>
      ) : (
        <div className="pj-board tb-board">
          {TASK_STATUSES.map((status) => (
            <div
              key={status}
              className={"tb-column" + (dragId ? " tb-column-drop" : "")}
              onDragOver={allowsDrop}
              onDrop={onDrop(status)}
            >
              <div className="pj-column-head">
                <span>{status}</span>
                <span className="pj-column-count">{byColumn[status].length}</span>
              </div>
              <div className="pj-column-body">
                {byColumn[status].length === 0 ? (
                  <p className="pj-column-empty">{t("tasks.noTasks")}</p>
                ) : (
                  byColumn[status].map((task) => (
                    <TaskCard
                      key={task.ItemId}
                      task={task}
                      draggable={canEdit}
                      onDragStart={() => setDragId(task.ItemId)}
                      onDragEnd={() => setDragId(null)}
                      onOpen={() => setOpenTask(task)}
                    />
                  ))
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {creating ? (
        <TaskPanel
          projectId={projectId}
          projectName={projectName}
          leadId={leadId}
          leadName={leadName}
          onClose={() => setCreating(false)}
          onSaved={handleSaved}
        />
      ) : null}
      {openTask ? (
        <TaskPanel
          projectId={projectId}
          projectName={projectName}
          leadId={leadId}
          leadName={leadName}
          task={openTask}
          onClose={() => setOpenTask(null)}
          onSaved={handleSaved}
        />
      ) : null}
    </section>
  );
}

function TaskCard({
  task,
  draggable,
  onDragStart,
  onDragEnd,
  onOpen
}: {
  task: TaskRecord;
  draggable: boolean;
  onDragStart: () => void;
  onDragEnd: () => void;
  onOpen: () => void;
}) {
  const { t } = useT();
  const overdue = isTaskOverdue(task);
  return (
    <div
      className={"pj-card tb-card" + (draggable ? " tb-card-drag" : "")}
      draggable={draggable}
      onDragStart={(event) => {
        event.dataTransfer.setData("text/plain", task.ItemId);
        event.dataTransfer.effectAllowed = "move";
        onDragStart();
      }}
      onDragEnd={onDragEnd}
      onClick={onOpen}
      role="button"
      tabIndex={0}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onOpen();
        }
      }}
    >
      <span className="tb-card-top">
        <span className={`ds-badge ${priorityTone(task.priority)}`}>{task.priority}</span>
        {task.billable === "Yes" ? <span className="tb-billable">{t("tasks.billable")}</span> : null}
      </span>
      <span className="pj-card-title tb-card-title">{task.title}</span>
      <span className="tb-card-meta">
        {task.assigneeName ? (
          <span className="tb-assignee">
            <span className="ds-avatar ds-avatar-sm">{initialsOfName(task.assigneeName)}</span>
            <span>{task.assigneeName}</span>
          </span>
        ) : null}
        {task.dueDate ? (
          <span className={"tb-due" + (overdue ? " tb-overdue" : "")}>
            {overdue ? <span className="tb-overdue-label">{t("tasks.overdue")}</span> : null}
            {formatTaskDue(task.dueDate)}
          </span>
        ) : null}
      </span>
    </div>
  );
}
