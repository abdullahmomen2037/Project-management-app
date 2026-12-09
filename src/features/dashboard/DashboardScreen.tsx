import { useMemo, useState } from "react";
import type { MouseEvent } from "react";
import { SidebarPart } from "../../app/layout/SidebarPart";
import { HeaderPart } from "../../app/layout/HeaderPart";
import { useT } from "../../lib/i18n/LocalizationProvider";
import { useSessionUser } from "../auth/useSessionUser";
import { formatMoney } from "../invoices/useInvoices";
import {
  useDashboardTime,
  useDashboardProjects,
  useDashboardInvoices,
  useDashboardTasks,
  hoursByProject,
  last12Months,
  revenueByMonth,
  overdueTasks
} from "./useDashboard";
import "./DashboardScreen.css";

function monthValue(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

function formatHours(minutes: number): string {
  return (minutes / 60).toFixed(2);
}

function formatDate(value?: string): string {
  if (!value) return "";
  return new Date(value).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

export function DashboardScreen({ onNavigate }: { onNavigate?: (path: string) => void }) {
  const { t } = useT();
  const { user } = useSessionUser();
  const time = useDashboardTime();
  const projects = useDashboardProjects();
  const tasks = useDashboardTasks();
  const showRevenue = user.isAdmin;
  const invoices = useDashboardInvoices(showRevenue);

  const [month, setMonth] = useState(() => monthValue(new Date()));

  const goTo = (path: string) => (event: MouseEvent) => {
    if (!onNavigate) return;
    event.preventDefault();
    onNavigate(path);
  };

  const projectName = useMemo(() => {
    const map = new Map<string, string>();
    for (const project of projects.data?.items ?? []) map.set(project.ItemId, project.name);
    return map;
  }, [projects.data]);

  const hours = useMemo(() => hoursByProject(time.data?.items ?? [], month), [time.data, month]);
  const maxHours = Math.max(1, ...hours.map((row) => row.minutes));
  const months = useMemo(() => last12Months(), []);
  const revenue = useMemo(() => revenueByMonth(invoices.data?.items ?? [], months), [invoices.data, months]);
  const maxRevenue = Math.max(1, ...revenue.map((row) => row.total));
  const overdue = useMemo(() => overdueTasks(tasks.data?.items ?? []), [tasks.data]);

  const loading = time.isLoading || projects.isLoading || tasks.isLoading;
  const hasAnything = hours.length > 0 || overdue.length > 0 || (showRevenue && revenue.some((row) => row.total > 0));

  return (
    <div className="studio-screen-dashboard" style={{ display: "contents" }}>
      <main data-screen="dashboard">
        <div className="ds-shell">
          <SidebarPart onNavigate={onNavigate} />
          <div className="ds-shell-main">
            <HeaderPart onNavigate={onNavigate} />
            <div className="ds-page db-page">
              <div className="ds-page-head">
                <div>
                  <h1 className="ds-h1">{t("dashboard.title")}</h1>
                  <p className="ds-text ds-muted" style={{ marginTop: "6px" }}>{t("dashboard.subtitle")}</p>
                </div>
                <div className="ds-actions">
                  <label className="ds-field db-month">
                    <span className="ds-label-caps">{t("dashboard.month")}</span>
                    <input className="ds-input ds-input-sm" type="month" value={month} onChange={(event) => setMonth(event.target.value)} aria-label={t("dashboard.month")} />
                  </label>
                </div>
              </div>

              {loading ? (
                <p className="ds-text ds-muted">{t("common.loading")}</p>
              ) : !hasAnything ? (
                <div className="ds-empty" style={{ marginTop: "calc(48px * var(--space-scale, 1))" }}>
                  <div className="ds-empty-icon">
                    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
                      <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />
                    </svg>
                  </div>
                  <p className="ds-text">{t("dashboard.empty")}</p>
                </div>
              ) : (
                <div className="db-grid">
                  <section className="db-card db-span-wide">
                    <div className="db-card-head">
                      <h2 className="ds-h2">{t("dashboard.hoursTitle")}</h2>
                    </div>
                    {hours.length === 0 ? (
                      <p className="ds-text ds-muted db-card-empty">{t("dashboard.hoursEmpty")}</p>
                    ) : (
                      <div className="db-bars">
                        {hours.map((row) => (
                          <div className="db-bar-row" key={row.projectId}>
                            <span className="db-bar-label">{projectName.get(row.projectId) ?? row.projectId}</span>
                            <span className="db-bar-track">
                              <span className="db-bar-fill" style={{ width: `${Math.max(2, (row.minutes / maxHours) * 100)}%` }} />
                            </span>
                            <span className="db-bar-value">{formatHours(row.minutes)}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </section>

                  {showRevenue ? (
                    <section className="db-card">
                      <div className="db-card-head">
                        <h2 className="ds-h2">{t("dashboard.revenueTitle")}</h2>
                      </div>
                      <div className="db-columns">
                        {revenue.map((row) => (
                          <div className="db-col" key={row.key} title={`${row.label}: ${formatMoney(row.total)}`}>
                            <span className="db-col-value">{row.total > 0 ? formatMoney(row.total) : ""}</span>
                            <span className="db-col-track">
                              <span className="db-col-fill" style={{ height: `${row.total > 0 ? Math.max(3, (row.total / maxRevenue) * 100) : 0}%` }} />
                            </span>
                            <span className="db-col-label">{row.label}</span>
                          </div>
                        ))}
                      </div>
                    </section>
                  ) : null}

                  <section className="db-card">
                    <div className="db-card-head">
                      <h2 className="ds-h2">{t("dashboard.overdueTitle")}</h2>
                      <span className="ds-muted db-count">{overdue.length}</span>
                    </div>
                    {overdue.length === 0 ? (
                      <p className="ds-text ds-muted db-card-empty">{t("dashboard.overdueEmpty")}</p>
                    ) : (
                      <ul className="db-overdue-list">
                        {overdue.map((task) => (
                          <li key={task.ItemId}>
                            <a href={`/projects/${task.projectId}`} className="db-overdue-item" onClick={goTo(`/projects/${task.projectId}`)}>
                              <span className="db-overdue-title">{task.title}</span>
                              <span className="db-overdue-meta">
                                <span>{projectName.get(task.projectId) ?? ""}</span>
                                {task.assigneeName ? <span>{task.assigneeName}</span> : null}
                                <span className="db-overdue-date">{formatDate(task.dueDate)}</span>
                              </span>
                            </a>
                          </li>
                        ))}
                      </ul>
                    )}
                  </section>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
