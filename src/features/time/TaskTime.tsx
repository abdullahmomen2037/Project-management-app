import { useState } from "react";
import { useT } from "../../lib/i18n/LocalizationProvider";
import { useSessionUser } from "../auth/useSessionUser";
import { useRunningTimer, useTaskTime, useAddTime, validateTimeInput, formatMinutes } from "./useRunningTimer";
import "./TaskTime.css";

const todayIso = () => new Date().toISOString().slice(0, 10);

export function TaskTime({ taskId, projectId, taskTitle }: { taskId: string; projectId: string; taskTitle: string }) {
  const { t } = useT();
  const { user } = useSessionUser();
  const time = useTaskTime(taskId);
  const { active, start, stop } = useRunningTimer();
  const addTime = useAddTime();
  const [conflict, setConflict] = useState<string | undefined>();
  const [showAdd, setShowAdd] = useState(false);
  const [date, setDate] = useState(todayIso());
  const [hours, setHours] = useState("0");
  const [minutes, setMinutes] = useState("25");
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | undefined>();
  const [savedMsg, setSavedMsg] = useState<string | undefined>();

  const canTrack = user.isAdmin || user.isEmployee;
  const runningHere = active?.taskId === taskId;

  function onStart() {
    setConflict(undefined);
    setSavedMsg(undefined);
    const running = start({ itemId: taskId, projectId, title: taskTitle });
    if (running && running.taskId !== taskId) {
      setConflict(t("time.timerRunning").replace("{task}", running.title));
    }
  }

  async function onStop() {
    setConflict(undefined);
    await stop();
    setSavedMsg(t("time.saved"));
    window.setTimeout(() => setSavedMsg(undefined), 2000);
  }

  async function onSaveTime() {
    setError(undefined);
    const code = validateTimeInput(
      { taskId, projectId, date, hours: Number(hours || 0), minutes: Number(minutes || 0), note },
      todayIso()
    );
    if (code) {
      setError(t(code as Parameters<typeof t>[0]));
      return;
    }
    try {
      await addTime.mutateAsync({ taskId, projectId, date, hours: Number(hours || 0), minutes: Number(minutes || 0), note });
      setShowAdd(false);
      setSavedMsg(t("time.saved"));
      window.setTimeout(() => setSavedMsg(undefined), 2000);
    } catch (err) {
      setError(t("time.saveFailed"));
      console.error(err);
    }
  }

  const totalMinutes = time.data ?? 0;

  return (
    <div className="ttime">
      <div className="ttime-head">
        <span className="ttime-total">
          <span className="ttime-total-label">{t("time.totalLabel")}</span>
          <b className="ttime-total-value">{formatMinutes(totalMinutes)}</b>
        </span>
        {canTrack ? (
          <div className="ds-actions">
            {runningHere ? (
              <button className="ds-btn ds-btn-secondary ds-btn-sm" type="button" onClick={() => void onStop()}>{t("time.stop")}</button>
            ) : (
              <button className="ds-btn ds-btn-sm" type="button" onClick={onStart}>{t("time.start")}</button>
            )}
            <button className="ds-btn ds-btn-secondary ds-btn-sm" type="button" onClick={() => setShowAdd(true)}>{t("time.addTime")}</button>
          </div>
        ) : null}
      </div>
      {active && !runningHere ? (
        <p className="ttime-note ds-text ds-muted">{t("time.runningElsewhere").replace("{task}", active.title)}</p>
      ) : null}
      {conflict ? <div className="ds-notice ds-notice-danger" role="alert">{conflict}</div> : null}
      {savedMsg ? <div className="ds-notice ds-notice-success" role="status">{savedMsg}</div> : null}
      {!canTrack && totalMinutes === 0 ? <p className="ds-text ds-muted">{t("time.empty")}</p> : null}

      {showAdd ? (
        <div className="ds-panel ttime-add">
          <div className="ds-form-row">
            <div className="ds-field">
              <label className="ds-label" htmlFor="tt-date">{t("time.fieldDate")}</label>
              <input id="tt-date" className="ds-input" type="date" max={todayIso()} value={date} onChange={(event) => setDate(event.target.value)} />
            </div>
            <div className="ds-field">
              <label className="ds-label" htmlFor="tt-hours">{t("time.fieldHours")}</label>
              <input id="tt-hours" className="ds-input" type="number" min={0} max={24} value={hours} onChange={(event) => setHours(event.target.value)} />
            </div>
            <div className="ds-field">
              <label className="ds-label" htmlFor="tt-minutes">{t("time.fieldMinutes")}</label>
              <input id="tt-minutes" className="ds-input" type="number" min={0} max={59} value={minutes} onChange={(event) => setMinutes(event.target.value)} />
            </div>
          </div>
          <div className="ds-field">
            <label className="ds-label" htmlFor="tt-note">{t("time.fieldNote")}</label>
            <input id="tt-note" className="ds-input" maxLength={500} value={note} onChange={(event) => setNote(event.target.value)} />
          </div>
          {error ? <div className="ds-notice ds-notice-danger" role="alert">{error}</div> : null}
          <div className="ds-form-actions">
            <button className="ds-btn ds-btn-secondary ds-btn-sm" type="button" onClick={() => setShowAdd(false)}>{t("common.cancel")}</button>
            <button className="ds-btn ds-btn-sm" type="button" onClick={() => void onSaveTime()} disabled={addTime.isPending}>{addTime.isPending ? t("common.saving") : t("time.saveTime")}</button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
