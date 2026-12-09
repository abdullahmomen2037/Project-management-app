import { useMemo, useState } from "react";
import type { MouseEvent } from "react";
import { SidebarPart } from "../../app/layout/SidebarPart";
import { HeaderPart } from "../../app/layout/HeaderPart";
import { useT } from "../../lib/i18n/LocalizationProvider";
import { useSessionUser, usePeople } from "../auth/useSessionUser";
import {
  useWeekEntries,
  useProjectNames,
  useTaskTitles,
  useAddWeekTime,
  SCHEMAS,
  removeRecord
} from "./useTimesheet";
import type { TimeEntryRow } from "./useTimesheet";
import { weekDays, weekRangeLabel, isFutureWeek, todayIso } from "./week";
import type { WeekDay } from "./week";
import "./TimesheetScreen.css";

function formatMinutes(total: number): string {
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
}

function entryDayIso(value?: string): string {
  if (!value) return "";
  return new Date(value).toISOString().slice(0, 10);
}

export function TimesheetScreen({ onNavigate }: { onNavigate?: (path: string) => void }) {
  const { t } = useT();
  const { user } = useSessionUser();
  const people = usePeople();
  const projects = useProjectNames();
  const [offset, setOffset] = useState(0);
  const [viewPersonId, setViewPersonId] = useState(user.userId);
  const [addDay, setAddDay] = useState<string | null>(null);
  const [futureMsg, setFutureMsg] = useState<string | undefined>();

  const goTo = (path: string) => (event: MouseEvent) => {
    if (!onNavigate) return;
    event.preventDefault();
    onNavigate(path);
  };

  const days = useMemo(() => weekDays(offset), [offset]);
  const range = weekRangeLabel(offset);
  const isAdmin = user.isAdmin;
  const personId = isAdmin ? viewPersonId || user.userId : user.userId;
  const entries = useWeekEntries(days, personId);

  const projectNameById = useMemo(() => {
    const map = new Map<string, string>();
    for (const project of projects.data?.items ?? []) map.set(project.ItemId, project.name);
    return map;
  }, [projects.data]);

  const rows = entries.data?.items ?? [];

  const byDay = useMemo(() => {
    const groups = new Map<string, TimeEntryRow[]>();
    for (const day of days) groups.set(day.iso, []);
    for (const row of rows) {
      const key = entryDayIso(row.entryDate);
      const bucket = groups.get(key);
      if (bucket) bucket.push(row);
    }
    return groups;
  }, [rows, days]);

  const dayTotals = useMemo(() => {
    const map = new Map<string, number>();
    for (const day of days) map.set(day.iso, 0);
    for (const row of rows) {
      const key = entryDayIso(row.entryDate);
      map.set(key, (map.get(key) ?? 0) + (row.minutes || 0));
    }
    return map;
  }, [rows, days]);

  const projectTotals = useMemo(() => {
    const map = new Map<string, number>();
    for (const row of rows) {
      map.set(row.projectId, (map.get(row.projectId) ?? 0) + (row.minutes || 0));
    }
    return Array.from(map.entries());
  }, [rows]);

  const weekTotal = rows.reduce((sum, row) => sum + (row.minutes || 0), 0);
  const canEdit = !isFutureWeek(offset) && (isAdmin || personId === user.userId);

  function startAdd(day: string) {
    if (isFutureWeek(offset)) {
      setFutureMsg(t("time.errFuture"));
      return;
    }
    setFutureMsg(undefined);
    setAddDay(day);
  }

  return (
    <div className="studio-screen-timesheet" style={{ display: "contents" }}>
      <main data-screen="timesheet">
        <div className="ds-shell">
          <SidebarPart onNavigate={onNavigate} />
          <div className="ds-shell-main">
            <HeaderPart onNavigate={onNavigate} />
            <div className="ds-page ts-page">
              <div className="ds-page-head">
                <div>
                  <h1 className="ds-h1">{t("timesheet.title")}</h1>
                  <p className="ds-text ds-muted" style={{ marginTop: "6px" }}>{t("timesheet.subtitle")}</p>
                </div>
                {isAdmin ? (
                  <div className="ds-actions">
                    <select className="ds-select ds-input-sm" aria-label={t("timesheet.person")} value={personId} onChange={(event) => setViewPersonId(event.target.value)}>
                      <option value={user.userId}>{t("timesheet.myTime")}</option>
                      {(people.data ?? []).filter((person) => person.userId !== user.userId).map((person) => (
                        <option key={person.userId} value={person.userId}>{person.name}</option>
                      ))}
                    </select>
                  </div>
                ) : null}
              </div>

              <div className="ts-weekbar">
                <button className="ds-btn ds-btn-ghost ds-btn-icon ds-btn-sm" type="button" aria-label={t("timesheet.prevWeek")} onClick={() => { setOffset(offset - 1); setFutureMsg(undefined); }}>‹</button>
                <span className="ts-range">{range}</span>
                <button className="ds-btn ds-btn-ghost ds-btn-icon ds-btn-sm" type="button" aria-label={t("timesheet.nextWeek")} onClick={() => { setOffset(offset + 1); setAddDay(null); }}>›</button>
                {offset !== 0 ? (
                  <button className="ds-btn ds-btn-ghost ds-btn-sm" type="button" onClick={() => setOffset(0)}>{t("timesheet.thisWeek")}</button>
                ) : null}
              </div>

              {futureMsg ? <div className="ds-notice ds-notice-danger" role="alert">{futureMsg}</div> : null}

              {entries.isLoading ? (
                <p className="ds-text ds-muted">{t("common.loading")}</p>
              ) : entries.isError ? (
                <p className="ds-text">{t("timesheet.error")}</p>
              ) : rows.length === 0 && !addDay ? (
                <div className="ds-empty" style={{ marginTop: "calc(32px * var(--space-scale, 1))" }}>
                  <div className="ds-empty-icon">
                    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
                      <circle cx="12" cy="12" r="8" />
                      <path d="M12 8v4l3 2" />
                    </svg>
                  </div>
                  <p className="ds-text">{t("timesheet.empty")}</p>
                  {canEdit ? <button className="ds-btn" type="button" onClick={() => startAdd(days[0]?.iso ?? todayIso())}>{t("time.addTime")}</button> : null}
                </div>
              ) : (
                <div className="ds-table-card ts-tablecard">
                  <div className="ds-table-wrap">
                    <table className="ds-table ds-table-compact ts-table">
                      <tbody>
                        {days.map((day) => (
                          <DayRow
                            key={day.iso}
                            day={day}
                            entries={byDay.get(day.iso) ?? []}
                            total={dayTotals.get(day.iso) ?? 0}
                            projectNameById={projectNameById}
                            canEdit={canEdit}
                            adding={addDay === day.iso}
                            onAdd={() => startAdd(day.iso)}
                            onCloseAdd={() => setAddDay(null)}
                            personId={personId}
                            personName={personId === user.userId ? user.name : (people.data ?? []).find((p) => p.userId === personId)?.name ?? ""}
                            onChanged={() => void entries.refetch()}
                          />
                        ))}
                      </tbody>
                      <tfoot>
                        <tr className="ts-total-row">
                          <th scope="row">{t("timesheet.weekTotal")}</th>
                          <td className="ts-total">{formatMinutes(weekTotal)}</td>
                          <td />
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                  <div className="ds-table-card-foot ts-projects">
                    <span className="ts-projects-label">{t("timesheet.byProject")}</span>
                    {projectTotals.length === 0 ? (
                      <span className="ds-muted">{t("timesheet.noProjects")}</span>
                    ) : (
                      projectTotals.map(([projectId, minutes]) => (
                        <span key={projectId} className="ts-project-item">
                          <span className="ts-project-name">{projectNameById.get(projectId) ?? projectId}</span>
                          <b className="ts-project-minutes">{formatMinutes(minutes)}</b>
                        </span>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

function DayRow({
  day,
  entries,
  total,
  projectNameById,
  canEdit,
  adding,
  onAdd,
  onCloseAdd,
  personId,
  personName,
  onChanged
}: {
  day: WeekDay;
  entries: TimeEntryRow[];
  total: number;
  projectNameById: Map<string, string>;
  canEdit: boolean;
  adding: boolean;
  onAdd: () => void;
  onCloseAdd: () => void;
  personId: string;
  personName: string;
  onChanged: () => void;
}) {
  const { t } = useT();
  return (
    <>
      <tr className="ts-day-row">
        <th scope="row" className="ts-day-name">
          <span>{day.label}</span>
          <span className="ts-day-date">{day.short}</span>
        </th>
        <td className="ts-day-total">{formatMinutes(total)}</td>
        <td className="ts-day-actions">
          {canEdit ? <button className="ds-btn ds-btn-ghost ds-btn-sm" type="button" onClick={onAdd}>{t("time.addTime")}</button> : null}
        </td>
      </tr>
      {entries.map((entry) => (
        <EntryRow key={entry.ItemId} entry={entry} projectName={projectNameById.get(entry.projectId) ?? ""} canEdit={canEdit && !entry.invoiceId} onChanged={onChanged} />
      ))}
      {adding ? (
        <tr className="ts-add-row">
          <td colSpan={3}>
            <AddTimeForm
              day={day.iso}
              personId={personId}
              personName={personName}
              onClose={onCloseAdd}
              onSaved={() => { onCloseAdd(); onChanged(); }}
            />
          </td>
        </tr>
      ) : null}
    </>
  );
}

function EntryRow({ entry, projectName, canEdit, onChanged }: { entry: TimeEntryRow; projectName: string; canEdit: boolean; onChanged: () => void }) {
  const { t } = useT();
  const [busy, setBusy] = useState(false);
  const locked = Boolean(entry.invoiceId);

  async function remove() {
    setBusy(true);
    try {
      await removeRecord(SCHEMAS.TimeEntry, entry.ItemId);
      onChanged();
    } catch (error) {
      console.error(error);
    } finally {
      setBusy(false);
    }
  }

  return (
    <tr className={"ts-entry-row" + (locked ? " ts-locked" : "")}>
      <td className="ts-entry-main">
        <span className="ts-entry-project">{projectName}</span>
        {entry.note ? <span className="ts-entry-note">{entry.note}</span> : null}
        {locked ? <span className="ts-entry-locked-tag">{t("timesheet.onInvoice")}</span> : null}
      </td>
      <td className="ts-entry-minutes">{formatMinutes(entry.minutes)}</td>
      <td className="ts-entry-actions">
        {canEdit && !locked ? (
          <button className="ts-entry-delete" type="button" onClick={() => void remove()} disabled={busy}>{t("comments.delete")}</button>
        ) : null}
      </td>
    </tr>
  );
}

function AddTimeForm({
  day,
  personId,
  personName,
  onClose,
  onSaved
}: {
  day: string;
  personId: string;
  personName: string;
  onClose: () => void;
  onSaved: () => void;
}) {
  const { t } = useT();
  const projects = useProjectNames();
  const add = useAddWeekTime();
  const [projectId, setProjectId] = useState("");
  const [taskId, setTaskId] = useState("");
  const [hours, setHours] = useState("0");
  const [minutes, setMinutes] = useState("25");
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | undefined>();
  const tasks = useTaskTitles(projectId || undefined);

  async function save() {
    setError(undefined);
    const total = Number(hours || 0) * 60 + Number(minutes || 0);
    if (!projectId) { setError(t("timesheet.errProject")); return; }
    if (!taskId) { setError(t("timesheet.errTask")); return; }
    if (total < 1) { setError(t("time.errMin")); return; }
    if (total > 1440) { setError(t("time.errMax")); return; }
    const task = (tasks.data?.items ?? []).find((entry) => entry.ItemId === taskId);
    try {
      await add.mutateAsync({ taskId, projectId, personId, personName, day, minutes: total, note, billable: task?.billable ?? "Yes" });
      onSaved();
    } catch (err) {
      setError(t("time.saveFailed"));
      console.error(err);
    }
  }

  return (
    <div className="ts-addform">
      <div className="ds-form-row">
        <div className="ds-field">
          <label className="ds-label" htmlFor={`ts-project-${day}`}>{t("timesheet.fieldProject")}</label>
          <select id={`ts-project-${day}`} className="ds-select ds-input-sm" value={projectId} onChange={(event) => { setProjectId(event.target.value); setTaskId(""); }}>
            <option value="">{t("timesheet.pickProject")}</option>
            {(projects.data?.items ?? []).map((project) => <option key={project.ItemId} value={project.ItemId}>{project.name}</option>)}
          </select>
        </div>
        <div className="ds-field">
          <label className="ds-label" htmlFor={`ts-task-${day}`}>{t("timesheet.fieldTask")}</label>
          <select id={`ts-task-${day}`} className="ds-select ds-input-sm" value={taskId} onChange={(event) => setTaskId(event.target.value)} disabled={!projectId}>
            <option value="">{t("timesheet.pickTask")}</option>
            {(tasks.data?.items ?? []).map((task) => <option key={task.ItemId} value={task.ItemId}>{task.title}</option>)}
          </select>
        </div>
        <div className="ds-field">
          <label className="ds-label" htmlFor={`ts-hours-${day}`}>{t("time.fieldHours")}</label>
          <input id={`ts-hours-${day}`} className="ds-input ds-input-sm" type="number" min={0} max={24} value={hours} onChange={(event) => setHours(event.target.value)} />
        </div>
        <div className="ds-field">
          <label className="ds-label" htmlFor={`ts-minutes-${day}`}>{t("time.fieldMinutes")}</label>
          <input id={`ts-minutes-${day}`} className="ds-input ds-input-sm" type="number" min={0} max={59} value={minutes} onChange={(event) => setMinutes(event.target.value)} />
        </div>
      </div>
      <div className="ds-field">
        <label className="ds-label" htmlFor={`ts-note-${day}`}>{t("time.fieldNote")}</label>
        <input id={`ts-note-${day}`} className="ds-input ds-input-sm" maxLength={500} value={note} onChange={(event) => setNote(event.target.value)} />
      </div>
      {error ? <div className="ds-notice ds-notice-danger" role="alert">{error}</div> : null}
      <div className="ds-form-actions">
        <button className="ds-btn ds-btn-secondary ds-btn-sm" type="button" onClick={onClose}>{t("common.cancel")}</button>
        <button className="ds-btn ds-btn-sm" type="button" onClick={() => void save()} disabled={add.isPending}>{t("time.saveTime")}</button>
      </div>
    </div>
  );
}
