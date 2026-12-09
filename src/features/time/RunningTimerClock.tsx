import { useT } from "../../lib/i18n/LocalizationProvider";
import { useRunningTimer } from "./useRunningTimer";

export function RunningTimerClock() {
  const { t } = useT();
  const { active, stop } = useRunningTimer();
  if (!active) return null;
  return (
    <div className="tt-clock" aria-label={t("time.clockLabel")}>
      <span className="tt-clock-dot" aria-hidden="true" />
      {" "}
      <span className="tt-clock-label ds-muted">{t("time.tracking")}</span>
      {" "}
      <b>{active.elapsed}</b>
      {" "}
      <span className="tt-clock-task">{active.title}</span>
      {" "}
      <button className="ds-btn ds-btn-secondary" type="button" onClick={() => void stop()}>{t("time.stop")}</button>
    </div>
  );
}
