// Ported by Studio from the agreed design .studio/designs/screens/projects.html, at the start of a build.
// Its markup, classes and CSS are the design's: wire real data, translation keys, routes and SDK
// actions into it and change nothing visual. Studio writes it again only when the design is redrawn;
// then `git diff` shows what to carry over.
import { useMemo, useState } from "react";
import type { MouseEvent } from "react";
import { SidebarPart } from "../../app/layout/SidebarPart";
import { HeaderPart } from "../../app/layout/HeaderPart";
import { useT } from "../../lib/i18n/LocalizationProvider";
import { useSessionUser } from "../auth/useSessionUser";
import { useClients, clientSlug } from "../clients/useClients";
import { useProjects, useProjectHours, statusBadgeClass } from "./useProjects";
import type { ProjectRecord, ProjectStatus } from "./useProjects";
import "./ProjectsScreen.css";

/** The situations the design shows: the screen as it usually is, then each one drawn. Show the one the real data or request is in. */
export type ProjectsScreenSituation = "normal" | "empty" | "no-matches" | "not-allowed";

type FilterStatus = "all" | ProjectStatus | "due-soon";

function initialsOf(name?: string): string {
  if (!name) return "";
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const first = parts[0]?.[0] ?? "";
  const last = parts.length > 1 ? parts[parts.length - 1]?.[0] ?? "" : "";
  return `${first}${last}`.toUpperCase() || name.slice(0, 2).toUpperCase();
}

function formatDue(value?: string): string {
  if (!value) return "";
  return new Date(value).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

function isLate(project: ProjectRecord): boolean {
  if (!project.dueDate || project.status === "Complete") return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return new Date(project.dueDate).getTime() < today.getTime();
}

function dueThisWeek(project: ProjectRecord): boolean {
  if (!project.dueDate) return false;
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const end = new Date(now);
  end.setDate(end.getDate() + 7);
  const due = new Date(project.dueDate).getTime();
  return due >= now.getTime() && due <= end.getTime() && project.status !== "Complete";
}

function formatHours(minutes: number): string {
  return (minutes / 60).toFixed(2);
}

export function ProjectsScreen({ onNavigate }: { situation?: ProjectsScreenSituation; onNavigate?: (path: string) => void }) {
  const { t } = useT();
  const { user, isLoading: userLoading } = useSessionUser();
  const projects = useProjects();
  const hours = useProjectHours();
  const clients = useClients();
  const [status, setStatus] = useState<FilterStatus>("all");
  const [clientFilter, setClientFilter] = useState("");
  const [leadFilter, setLeadFilter] = useState("");
  const [sort, setSort] = useState<"dueDate" | "name" | "client" | "hours">("dueDate");
  const [search, setSearch] = useState("");

  const goTo = (path: string) => (event: MouseEvent) => {
    if (!onNavigate) return;
    event.preventDefault();
    onNavigate(path);
  };

  const isAgency = user.canSeeAgency;
  const canAdd = user.isAdmin || user.isEmployee;

  const rows = projects.data?.items ?? [];
  const hoursByProject = useMemo(() => {
    const map = new Map<string, number>();
    for (const entry of hours.data?.items ?? []) {
      map.set(entry.projectId, (map.get(entry.projectId) ?? 0) + (entry.minutes || 0));
    }
    return map;
  }, [hours.data]);

  const today = new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

  const statusCounts = useMemo(() => ({
    active: rows.filter((project) => project.status === "Active").length,
    hold: rows.filter((project) => project.status === "On hold").length,
    dueSoon: rows.filter(dueThisWeek).length,
    total: rows.length
  }), [rows]);

  const monthMinutes = useMemo(() => {
    const now = new Date();
    return (hours.data?.items ?? []).reduce((sum, entry) => {
      const origin = entry as unknown as { entryDate?: string };
      if (!origin.entryDate) return sum + (entry.minutes || 0);
      const d = new Date(origin.entryDate);
      if (d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()) return sum + (entry.minutes || 0);
      return sum;
    }, 0);
  }, [hours.data]);

  const clientOptions = clients.data?.items ?? [];
  const leadOptions = useMemo(() => {
    const map = new Map<string, string>();
    rows.forEach((project) => {
      if (project.leadId && project.leadName) map.set(project.leadId, project.leadName);
    });
    return Array.from(map.entries());
  }, [rows]);

  const visible = useMemo(() => {
    const term = search.trim().toLowerCase();
    const filtered = rows.filter((project) => {
      if (status === "due-soon" && !dueThisWeek(project)) return false;
      if (status !== "all" && status !== "due-soon" && project.status !== status) return false;
      if (clientFilter && project.clientId !== clientFilter) return false;
      if (leadFilter && project.leadId !== leadFilter) return false;
      if (term) {
        const haystack = `${project.name} ${project.clientName ?? ""}`.toLowerCase();
        if (!haystack.includes(term)) return false;
      }
      return true;
    });
    return filtered.sort((a, b) => {
      if (sort === "name") return a.name.localeCompare(b.name);
      if (sort === "client") return (a.clientName ?? "").localeCompare(b.clientName ?? "");
      if (sort === "hours") return (hoursByProject.get(b.ItemId) ?? 0) - (hoursByProject.get(a.ItemId) ?? 0);
      return (a.dueDate ?? "9999").localeCompare(b.dueDate ?? "9999");
    });
  }, [rows, status, clientFilter, leadFilter, search, sort, hoursByProject]);

  if (userLoading || projects.isLoading) {
    return <ProjectsShell onNavigate={onNavigate}><div className="ds-page pr-page"><div className="ds-empty"><p className="ds-text ds-muted">{t("common.loading")}</p></div></div></ProjectsShell>;
  }

  if (!user.hasAnyRole) {
    return (
      <ProjectsShell onNavigate={onNavigate}>
        <section data-state="not-allowed">
          <div className="ds-page pr-page">
            <div className="ds-page-head"><div><h1 className="ds-h1">{t("nav.projects")}</h1></div></div>
            <div className="ds-empty" style={{ marginTop: "calc(48px * var(--space-scale, 1))" }}>
              <div className="ds-empty-icon">
                <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
                  <rect x="5" y="11" width="14" height="9" rx="2" />
                  <path d="M8 11V8a4 4 0 0 1 8 0v3" />
                </svg>
              </div>
              <p className="ds-text">{t("notAllowed.message")}</p>
            </div>
          </div>
        </section>
      </ProjectsShell>
    );
  }

  if (projects.isError) {
    return (
      <ProjectsShell onNavigate={onNavigate}>
        <div className="ds-page pr-page">
          <div className="ds-empty" style={{ marginTop: "calc(48px * var(--space-scale, 1))" }}>
            <p className="ds-text">{t("projects.error")}</p>
            <button className="ds-btn ds-btn-secondary" onClick={() => void projects.refetch()}>{t("common.retry")}</button>
          </div>
        </div>
      </ProjectsShell>
    );
  }

  if (rows.length === 0) {
    return (
      <ProjectsShell onNavigate={onNavigate}>
        <section data-state="empty">
          <div className="ds-page pr-page">
            <div className="ds-page-head">
              <div>
                <h1 className="ds-h1">{t("nav.projects")}</h1>
                <p className="ds-text ds-muted" style={{ marginTop: "6px" }}>{t("projects.subtitle")}</p>
              </div>
              {isAgency ? (
                <div className="ds-actions">
                  <a href="/clients" className="ds-btn" data-goto="clients" onClick={goTo("/clients")}>{t("projects.addClient")}</a>
                </div>
              ) : null}
            </div>
            <div className="ds-empty" style={{ marginTop: "calc(48px * var(--space-scale, 1))" }}>
              <div className="ds-empty-icon">
                <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
                  <rect x="3" y="4" width="18" height="16" rx="2" />
                  <path d="M3 9h18M9 9v11" />
                </svg>
              </div>
              <p className="ds-text">{user.isClient ? t("projects.emptyClient") : t("projects.empty")}</p>
              {canAdd ? (
                <a href="/projects/new" className="ds-btn" data-goto="project-new" onClick={goTo("/projects/new")}>{t("projects.addProject")}</a>
              ) : null}
            </div>
          </div>
        </section>
      </ProjectsShell>
    );
  }

  return (
    <ProjectsShell onNavigate={onNavigate}>
      <div className="ds-page pr-page">
        <div className="ds-page-head">
          <div>
            <span className="pr-head-eyebrow">{today}</span>
            <h1 className="ds-h1" style={{ marginTop: "6px" }}>{t("nav.projects")}</h1>
            <p className="ds-text ds-muted" style={{ marginTop: "6px" }}>{t("projects.subtitle")}</p>
          </div>
          <div className="ds-actions">
            {isAgency ? (
              <a href="/clients" className="ds-btn ds-btn-secondary" data-goto="clients" onClick={goTo("/clients")}>{t("nav.clients")}</a>
            ) : null}
            {canAdd ? (
              <a href="/projects/new" className="ds-btn" data-goto="project-new" onClick={goTo("/projects/new")}>{t("projects.addProject")}</a>
            ) : null}
          </div>
        </div>

        <div className="pr-figures">
          <div className="pr-fig">
            <span className="pr-fig-label">{t("projects.figActive")}</span>
            <span className="pr-fig-value">{statusCounts.active}</span>
            <span className="pr-fig-note">{t("projects.figOf")} {statusCounts.total} {t("projects.projectsWord")}</span>
          </div>
          <div className="pr-fig">
            <span className="pr-fig-label">{t("projects.figOnHold")}</span>
            <span className="pr-fig-value">{statusCounts.hold}</span>
            <span className="pr-fig-note">{t("projects.figHoldNote")}</span>
          </div>
          <div className="pr-fig">
            <span className="pr-fig-label">{t("projects.figDueWeek")}</span>
            <span className="pr-fig-value">{statusCounts.dueSoon}</span>
            <span className="pr-fig-note">{t("projects.figDueNote")}</span>
          </div>
          <div className="pr-fig">
            <span className="pr-fig-label">{t("projects.figHours")}</span>
            <span className="pr-fig-value">{(monthMinutes / 60).toFixed(1)}</span>
            <span className="pr-fig-note">{t("projects.figHoursNote")}</span>
          </div>
        </div>

        <div className="pr-views">
          <div className="pr-tabs-scroll">
            <div className="ds-tabs" role="tablist">
              <button className={"ds-tab" + (status === "all" ? " ds-active" : "")} role="tab" aria-selected={status === "all"} onClick={() => setStatus("all")}>{t("projects.tabAll")} ({statusCounts.total})</button>
              {" "}
              <button className={"ds-tab" + (status === "Active" ? " ds-active" : "")} role="tab" aria-selected={status === "Active"} onClick={() => setStatus("Active")}>{t("projects.tabActive")} ({statusCounts.active})</button>
              {" "}
              <button className={"ds-tab" + (status === "due-soon" ? " ds-active" : "")} role="tab" aria-selected={status === "due-soon"} onClick={() => setStatus("due-soon")}>{t("projects.tabDue")} ({statusCounts.dueSoon})</button>
              {" "}
              <button className={"ds-tab" + (status === "On hold" ? " ds-active" : "")} role="tab" aria-selected={status === "On hold"} onClick={() => setStatus("On hold")}>{t("projects.tabHold")} ({statusCounts.hold})</button>
            </div>
          </div>
        </div>

        <div className="ds-filter-bar pr-filters">
          <label className="ds-search pr-search">
            {" "}
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
            {" "}
            <input className="ds-input ds-input-sm" type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder={t("projects.searchPlaceholder")} aria-label={t("projects.searchPlaceholder")} />
            {" "}
          </label>
          <select className="ds-select ds-input-sm" aria-label={t("projects.filterClient")} value={clientFilter} onChange={(event) => setClientFilter(event.target.value)}>
            <option value="">{t("projects.allClients")}</option>
            {clientOptions.map((client) => (
              <option key={client.ItemId} value={client.ItemId}>{client.companyName}</option>
            ))}
          </select>
          <select className="ds-select ds-input-sm" aria-label={t("projects.filterLead")} value={leadFilter} onChange={(event) => setLeadFilter(event.target.value)}>
            <option value="">{t("projects.allLeads")}</option>
            {leadOptions.map(([id, name]) => (
              <option key={id} value={id}>{name}</option>
            ))}
          </select>
          <select className="ds-select ds-input-sm" aria-label={t("projects.sortBy")} value={sort} onChange={(event) => setSort(event.target.value as typeof sort)}>
            <option value="dueDate">{t("projects.sortDue")}</option>
            <option value="name">{t("projects.sortName")}</option>
            <option value="client">{t("projects.sortClient")}</option>
            <option value="hours">{t("projects.sortHours")}</option>
          </select>
          <span className="ds-spacer" />
          {" "}
          <button className="ds-btn ds-btn-ghost ds-btn-sm" onClick={() => { setStatus("all"); setClientFilter(""); setLeadFilter(""); setSearch(""); }}>{t("projects.clearFilters")}</button>
        </div>

        {visible.length === 0 ? (
          <section data-state="no-matches">
            <div className="ds-empty" style={{ marginTop: "calc(48px * var(--space-scale, 1))" }}>
              <div className="ds-empty-icon">
                <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
                  <circle cx="11" cy="11" r="7" />
                  <path d="m20 20-3.5-3.5" />
                </svg>
              </div>
              <p className="ds-text">{t("projects.noMatches")}</p>
              <button className="ds-btn ds-btn-secondary" onClick={() => { setStatus("all"); setClientFilter(""); setLeadFilter(""); setSearch(""); }}>{t("projects.clearFilters")}</button>
            </div>
          </section>
        ) : (
          <div id="view-all" className="ds-table-card pr-tablecard" role="tabpanel">
            <div className="pr-sumbar">
              <span className="pr-sum-item">
                <span className="pr-sum-k">{t("projects.selectedCount").replace("{n}", String(visible.length))}</span>
              </span>
              {" "}
              <span className="ds-spacer" />
              {isAgency ? (
                <a href="/timesheet" className="ds-btn ds-btn-ghost ds-btn-sm" data-goto="timesheet" onClick={goTo("/timesheet")}>{t("projects.openTime")}</a>
              ) : null}
            </div>
            <div className="ds-table-wrap">
              <table className="ds-table ds-table-compact">
                <thead>
                  <tr>
                    <th style={{ width: "32px" }} aria-label={t("projects.colSelect")} />
                    <th>{t("projects.colProject")}</th>
                    <th className="ds-only-wide">{t("projects.colClient")}</th>
                    <th>{t("projects.colStatus")}</th>
                    <th className="ds-only-wide">{t("projects.colLead")}</th>
                    <th style={{ textAlign: "right" }}>{t("projects.colDue")}</th>
                    <th style={{ textAlign: "right" }} data-col="hours">{t("projects.colHours")}</th>
                    <th aria-label={t("projects.colActions")} />
                  </tr>
                </thead>
                <tbody>
                  {visible.map((project) => (
                    <ProjectRow
                      key={project.ItemId}
                      project={project}
                      hours={hoursByProject.get(project.ItemId) ?? 0}
                      canEdit={canAdd}
                      onNavigate={onNavigate}
                    />
                  ))}
                </tbody>
              </table>
            </div>
            <div className="pr-foot">
              <span>{visible.length} {t("projects.projectsWord")}</span>
              {" "}
              <span>{t("projects.showing")} {visible.length} {t("projects.ofWord")} {rows.length}</span>
            </div>
          </div>
        )}
        <div id="view-active" role="tabpanel" hidden />
        <div id="view-due" role="tabpanel" hidden />
        <div id="view-hold" role="tabpanel" hidden />
      </div>
    </ProjectsShell>
  );
}

function ProjectsShell({ children, onNavigate }: { children: React.ReactNode; onNavigate?: (path: string) => void }) {
  return (
    <div className="studio-screen-projects" style={{ display: "contents" }}>
      <main data-screen="projects">
        <div className="ds-shell">
          <SidebarPart onNavigate={onNavigate} />
          <div className="ds-shell-main">
            <HeaderPart onNavigate={onNavigate} />
            {children}
          </div>
        </div>
      </main>
    </div>
  );
}

function ProjectRow({
  project,
  hours,
  canEdit,
  onNavigate
}: {
  project: ProjectRecord;
  hours: number;
  canEdit: boolean;
  onNavigate?: (path: string) => void;
}) {
  const { t } = useT();
  const goTo = (path: string) => (event: MouseEvent) => {
    if (!onNavigate) return;
    event.preventDefault();
    onNavigate(path);
  };
  const path = `/projects/${project.ItemId}`;
  const late = isLate(project);
  return (
    <tr>
      <td>
        <input type="checkbox" className="ds-check" aria-label={t("projects.selectRow").replace("{name}", project.name)} />
      </td>
      <td>
        <a href={path} className="pr-name pr-link" onClick={goTo(path)}>{project.name}</a>
        <div className="pr-sub">{project.clientName ?? ""}</div>
      </td>
      <td className="ds-only-wide">{project.clientName ?? ""}</td>
      <td>
        <span className={`ds-badge ${statusBadgeClass(project.status)}`}>{project.status}</span>
      </td>
      <td className="ds-only-wide">
        <span className="pr-lead">
          <span className="ds-avatar ds-avatar-sm">{initialsOf(project.leadName)}</span>
          <span className="pr-lead-name">{project.leadName ?? ""}</span>
        </span>
      </td>
      <td className={`pr-num${late ? " pr-due-late" : ""}`}>
        {late ? <span className="pr-late-dot" aria-hidden="true" /> : null}
        {formatDue(project.dueDate)}
      </td>
      <td className="pr-num" data-col="hours">{formatHours(hours)}</td>
      <td>
        <div className="ds-row-actions">
          <a href={path} className="ds-btn ds-btn-ghost ds-btn-sm" onClick={goTo(path)}>{t("projects.open")}</a>
          <details className="ds-menu">
            <summary className="ds-btn ds-btn-ghost ds-btn-icon ds-btn-sm" aria-label={t("projects.moreFor").replace("{name}", project.name)}>
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
                <circle cx="5" cy="12" r="1.4" />
                <circle cx="12" cy="12" r="1.4" />
                <circle cx="19" cy="12" r="1.4" />
              </svg>
            </summary>
            <div className="ds-menu-list">
              <a href={path} onClick={goTo(path)}>{t("projects.openProject")}</a>
              {canEdit ? (
                <>
                  {" "}
                  <a href={`${path}/edit`} onClick={goTo(`${path}/edit`)}>{t("projects.editProject")}</a>
                </>
              ) : null}
              {project.clientId ? (
                <>
                  {" "}
                  <a href={`/clients/${clientSlugOf(project.clientName ?? "")}`} onClick={goTo(`/clients/${clientSlugOf(project.clientName ?? "")}`)}>{t("projects.viewClient")}</a>
                </>
              ) : null}
            </div>
          </details>
        </div>
      </td>
    </tr>
  );
}

function clientSlugOf(name: string): string {
  return clientSlug(name);
}
