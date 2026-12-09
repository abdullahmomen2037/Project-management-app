// Ported by Studio from the agreed design .studio/designs/screens/projects.html, at the start of a build.
// Its markup, classes and CSS are the design's: wire real data, translation keys, routes and SDK
// actions into it and change nothing visual. Studio writes it again only when the design is redrawn;
// then `git diff` shows what to carry over.
import { useMemo, useState } from "react";
import type { MouseEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import { SidebarPart } from "../../app/layout/SidebarPart";
import { HeaderPart } from "../../app/layout/HeaderPart";
import { findRecords, SCHEMAS } from "../../lib/blocks/gateway";
import { useAuth } from "../../app/providers/AuthProvider";
import { useSessionUser } from "../auth/useSessionUser";
import { useT } from "../../lib/i18n/LocalizationProvider";
import type { TranslationKey } from "../../lib/i18n/dictionary";
import { LoadingScreen } from "../../shared/ui/LoadingScreen";
import "./ProjectsScreen.css";

/** The situations the design shows: the screen as it usually is, then each one drawn. Show the one the real data or request is in. */
export type ProjectsScreenSituation = "normal" | "empty" | "no-matches" | "not-allowed";

type ProjectRow = {
  id: string;
  name: string;
  clientName: string;
  status: string;
  leadName: string;
  dueDate: string;
  hours: number;
};

const STATUS_LABEL: Record<string, string> = {
  Active: "Active",
  Planning: "Planning",
  "On hold": "On hold",
  Complete: "Complete"
};

function statusBadge(status: string): string {
  if (status === "Active") return "ds-badge-success";
  if (status === "On hold") return "ds-badge-warning";
  if (status === "Planning") return "ds-badge-info";
  return "ds-badge-quiet";
}

function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean) as string[];
  if (parts.length === 0) return "";
  const first = parts[0] ?? "";
  if (parts.length === 1) return first.slice(0, 2).toUpperCase();
  const last = parts[parts.length - 1] ?? "";
  return `${first[0] ?? ""}${last[0] ?? ""}`.toUpperCase();
}

function fmtDue(iso: unknown): string {
  if (!iso) return "";
  const date = new Date(String(iso));
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

function isPast(iso: unknown): boolean {
  if (!iso) return false;
  const date = new Date(String(iso));
  return !Number.isNaN(date.getTime()) && date.getTime() < Date.now();
}

export function ProjectsScreen({
  situation,
  activePath,
  onNavigate
}: {
  situation?: ProjectsScreenSituation;
  activePath?: string;
  onNavigate?: (path: string) => void;
}) {
  const { t } = useT();
  const { status } = useAuth();
  const { user } = useSessionUser();
  const [search, setSearch] = useState("");
  const [clientFilter, setClientFilter] = useState("all");
  const [activeTab, setActiveTab] = useState<"all" | "active" | "due" | "hold">("all");

  const projects = useQuery({
    enabled: status === "authenticated" && user.hasAnyRole,
    queryFn: () => findRecords<Record<string, unknown>>(SCHEMAS.Project, ["name", "clientName", "status", "leadName", "dueDate"], { pageSize: 200 }),
    queryKey: ["projects", user.organizationId ?? "agency", user.userId]
  });
  const timeEntries = useQuery({
    enabled: status === "authenticated" && user.hasAnyRole,
    queryFn: () => findRecords<Record<string, unknown>>(SCHEMAS.TimeEntry, ["projectId", "minutes", "entryDate"], { pageSize: 500 }),
    queryKey: ["time", "all", user.organizationId ?? "agency"]
  });
  const clients = useQuery({
    enabled: status === "authenticated" && user.canSeeAgency,
    queryFn: () => findRecords<Record<string, unknown>>(SCHEMAS.Client, ["companyName"], { pageSize: 200 }),
    queryKey: ["clients", "names", user.organizationId ?? "agency"]
  });

  const goTo = (path: string) => (event: MouseEvent) => {
    if (!onNavigate) return;
    event.preventDefault();
    onNavigate(path);
  };

  const rows = useMemo<ProjectRow[]>(() => {
    const hoursByProject = new Map<string, number>();
    for (const entry of timeEntries.data?.items ?? []) {
      const key = String(entry.projectId ?? "");
      hoursByProject.set(key, (hoursByProject.get(key) ?? 0) + Number(entry.minutes ?? 0));
    }
    return (projects.data?.items ?? []).map((row) => ({
      id: String(row.ItemId ?? ""),
      name: String(row.name ?? ""),
      clientName: String(row.clientName ?? ""),
      status: String(row.status ?? "Active"),
      leadName: String(row.leadName ?? ""),
      dueDate: row.dueDate ? String(row.dueDate) : "",
      hours: (hoursByProject.get(String(row.ItemId ?? "")) ?? 0) / 60
    }));
  }, [projects.data, timeEntries.data]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return rows.filter((row) => {
      if (activeTab === "active" && row.status !== "Active") return false;
      if (activeTab === "hold" && row.status !== "On hold") return false;
      if (activeTab === "due") {
        if (!row.dueDate) return false;
        const diff = new Date(row.dueDate).getTime() - Date.now();
        if (diff < 0 || diff > 7 * 24 * 3600 * 1000) return false;
      }
      if (clientFilter !== "all" && row.clientName !== clientFilter) return false;
      if (term && !row.name.toLowerCase().includes(term) && !row.clientName.toLowerCase().includes(term)) return false;
      return true;
    }).sort((a, b) => {
      if (!a.dueDate) return 1;
      if (!b.dueDate) return -1;
      return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
    });
  }, [rows, search, clientFilter, activeTab]);

  if (projects.isLoading || (status === "authenticated" && user.hasAnyRole && projects.isLoading)) {
    return (
      <div className="studio-screen-projects" style={{ display: "contents" }}>
        <main data-screen="projects"><div className="ds-shell"><SidebarPart activePath={activePath} onNavigate={onNavigate} /><div className="ds-shell-main"><HeaderPart activePath={activePath} onNavigate={onNavigate} /><LoadingScreen /></div></div></main>
      </div>
    );
  }

  const effective: ProjectsScreenSituation = situation ?? (rows.length === 0 && !search ? "empty" : filtered.length === 0 && search.trim() ? "no-matches" : "normal");

  const activeCount = rows.filter((row) => row.status === "Active").length;
  const holdRows = rows.filter((row) => row.status === "On hold");
  const dueSoon = rows.filter((row) => row.dueDate && new Date(row.dueDate).getTime() - Date.now() <= 7 * 24 * 3600 * 1000 && new Date(row.dueDate).getTime() >= Date.now() - 24 * 3600 * 1000).length;
  const monthHours = (timeEntries.data?.items ?? []).filter((entry) => {
    const date = new Date(String(entry.entryDate ?? ""));
    const now = new Date();
    return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
  }).reduce((sum, entry) => sum + Number(entry.minutes ?? 0), 0) / 60;
  const clientNames = (clients.data?.items ?? []).map((row) => String(row.companyName ?? "")).filter(Boolean);

  const isClient = user.isClient;
  const canAdd = user.canSeeAgency;

  const go = (path: string) => (event: MouseEvent) => {
    if (!onNavigate) return;
    event.preventDefault();
    onNavigate(path);
  };

  const page = (content: React.ReactNode) => (
    <div className="studio-screen-projects" style={{ display: "contents" }}>
      <main data-screen="projects">
        <div className="ds-shell">
          <SidebarPart activePath={activePath} onNavigate={onNavigate} />
          <div className="ds-shell-main">
            <HeaderPart activePath={activePath} onNavigate={onNavigate} />
            {content}
          </div>
        </div>
      </main>
    </div>
  );

  if (effective === "not-allowed") {
    return page(
      <section data-state="not-allowed">
        <div className="ds-page pr-page">
          <div className="ds-page-head"><div><h1 className="ds-h1">{t("nav.projects")}</h1></div></div>
          <div className="ds-empty" style={{ marginTop: "calc(48px * var(--space-scale, 1))" }}>
            <div className="ds-empty-icon">
              <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>
            </div>
            <p className="ds-text">{t("notAllowed.message")}</p>
          </div>
        </div>
      </section>
    );
  }

  if (effective === "empty") {
    const emptyText = isClient ? "Nothing here yet. Your projects will appear as soon as your agency starts one." : t("projects.empty");
    return page(
      <section data-state="empty">
        <div className="ds-page pr-page">
          <div className="ds-page-head">
            <div>
              <h1 className="ds-h1">{t("nav.projects")}</h1>
            </div>
            {canAdd ? <div className="ds-actions"><a href="/clients" className="ds-btn" data-goto="clients" onClick={go("/clients")}>{t("projects.addClient")}</a></div> : null}
          </div>
          <div className="ds-empty" style={{ marginTop: "calc(48px * var(--space-scale, 1))" }}>
            <div className="ds-empty-icon">
              <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M3 9h18M9 9v11" /></svg>
            </div>
            <p className="ds-text">{emptyText}</p>
            {canAdd ? <button type="button" className="ds-btn" onClick={() => onNavigate?.("/projects/new")}>{t("projects.addProject")}</button> : null}
          </div>
        </div>
      </section>
    );
  }

  if (effective === "no-matches") {
    return page(
      <section data-state="no-matches">
        <div className="ds-page pr-page">
          <div className="ds-page-head">
            <div>
              <h1 className="ds-h1">{t("nav.projects")}</h1>
            </div>
            {canAdd ? <div className="ds-actions"><button type="button" className="ds-btn" onClick={() => onNavigate?.("/projects/new")}>{t("projects.addProject")}</button></div> : null}
          </div>
          <div className="ds-empty" style={{ marginTop: "calc(48px * var(--space-scale, 1))" }}>
            <div className="ds-empty-icon">
              <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
            </div>
            <p className="ds-text">{t("projects.noMatches")}</p>
            <button type="button" className="ds-btn ds-btn-secondary" onClick={() => { setSearch(""); setClientFilter("all"); setActiveTab("all"); }}>Clear filters</button>
          </div>
        </div>
      </section>
    );
  }

  return page(
    <div className="ds-page pr-page">
      <div className="ds-page-head">
        <div>
          <h1 className="ds-h1" style={{ marginTop: "6px" }}>{t("nav.projects")}</h1>
        </div>
        {canAdd ? (
          <div className="ds-actions">
            <a href="/clients" className="ds-btn ds-btn-secondary" data-goto="clients" onClick={go("/clients")}>{t("nav.clients")}</a>
            {" "}
            <button type="button" className="ds-btn" onClick={() => onNavigate?.("/projects/new")}>{t("projects.addProject")}</button>
          </div>
        ) : null}
      </div>
      {canAdd ? (
        <div className="pr-figures">
          <div className="pr-fig"><span className="pr-fig-label">Active</span>{" "}<span className="pr-fig-value">{activeCount}</span>{" "}<span className="pr-fig-note">of {rows.length} projects</span></div>
          <div className="pr-fig"><span className="pr-fig-label">On hold</span>{" "}<span className="pr-fig-value">{holdRows.length}</span>{" "}<span className="pr-fig-note">{holdRows.slice(0, 3).map((row) => row.clientName).join(", ") || "None"}</span></div>
          <div className="pr-fig"><span className="pr-fig-label">Due this week</span>{" "}<span className="pr-fig-value">{dueSoon}</span>{" "}<span className="pr-fig-note">next {rows.filter((row) => row.dueDate).sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()).map((row) => fmtDue(row.dueDate))[0] ?? ""}</span></div>
          <div className="pr-fig"><span className="pr-fig-label">Hours tracked</span>{" "}<span className="pr-fig-value">{monthHours.toFixed(1)}</span>{" "}<span className="pr-fig-note">this month</span></div>
        </div>
      ) : null}
      <div className="pr-views">
        <div className="ds-tabs" role="tablist">
          <button className={`ds-tab${activeTab === "all" ? " ds-active" : ""}`} role="tab" aria-selected={activeTab === "all"} onClick={() => setActiveTab("all")}>All ({rows.length})</button>
          {" "}
          <button className={`ds-tab${activeTab === "active" ? " ds-active" : ""}`} role="tab" aria-selected={activeTab === "active"} onClick={() => setActiveTab("active")}>Active ({activeCount})</button>
          {" "}
          <button className={`ds-tab${activeTab === "due" ? " ds-active" : ""}`} role="tab" aria-selected={activeTab === "due"} onClick={() => setActiveTab("due")}>Due soon ({dueSoon})</button>
          {" "}
          <button className={`ds-tab${activeTab === "hold" ? " ds-active" : ""}`} role="tab" aria-selected={activeTab === "hold"} onClick={() => setActiveTab("hold")}>On hold ({holdRows.length})</button>
        </div>
      </div>
      <div className="ds-filter-bar pr-filters">
        <label className="ds-search pr-search">
          {" "}
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
          {" "}
          <input className="ds-input ds-input-sm" type="search" placeholder="Search projects and clients" aria-label="Search projects and clients" value={search} onChange={(event) => setSearch(event.target.value)} />
          {" "}
        </label>
        {canAdd ? (
          <select className="ds-select ds-input-sm" aria-label="Client" value={clientFilter} onChange={(event) => setClientFilter(event.target.value)}>
            <option value="all">All clients</option>
            {clientNames.map((name) => <option key={name} value={name}>{name}</option>)}
          </select>
        ) : null}
        <span className="ds-spacer" />
        {" "}
        <button type="button" className="ds-btn ds-btn-ghost ds-btn-sm" onClick={() => { setSearch(""); setClientFilter("all"); setActiveTab("all"); }}>Clear filters</button>
      </div>
      <div id="view-all" className="ds-table-card pr-tablecard" role="tabpanel">
        <div className="pr-sumbar">
          <span className="pr-sum-item"><span className="pr-sum-k">{filtered.length} projects</span></span>
          {" "}
          <span className="pr-sum-item"><span className="pr-sum-k">Hours</span><span className="pr-sum-v">{filtered.reduce((sum, row) => sum + row.hours, 0).toFixed(2)}</span></span>
        </div>
        <div className="ds-table-wrap">
          <table className="ds-table ds-table-compact">
            <thead>
              <tr>
                <th>Project</th>
                <th className="ds-only-wide">Client</th>
                <th>Status</th>
                <th className="ds-only-wide">Lead</th>
                <th style={{ textAlign: "right" }}>Due</th>
                <th style={{ textAlign: "right" }}>Hours</th>
                <th aria-label="Actions" />
              </tr>
            </thead>
            <tbody>
              {filtered.map((row) => (
                <tr key={row.id}>
                  <td>
                    <a href={`/projects/${row.id}`} className="pr-name pr-link" onClick={go(`/projects/${row.id}`)}>{row.name}</a>
                  </td>
                  <td className="ds-only-wide">{row.clientName}</td>
                  <td><span className={`ds-badge ${statusBadge(row.status)}`}>{STATUS_LABEL[row.status] ?? row.status}</span></td>
                  <td className="ds-only-wide">
                    <span className="pr-lead">
                      <span className="ds-avatar ds-avatar-sm">{initialsOf(row.leadName)}</span>
                      <span className="pr-lead-name">{row.leadName || "Unassigned"}</span>
                    </span>
                  </td>
                  <td className={`pr-num${isPast(row.dueDate) && row.status !== "Complete" ? " pr-due-late" : ""}`}>
                    {isPast(row.dueDate) && row.status !== "Complete" ? <span className="pr-late-dot" aria-hidden="true" /> : null}{fmtDue(row.dueDate)}
                  </td>
                  <td className="pr-num">{row.hours.toFixed(2)}</td>
                  <td>
                    <div className="ds-row-actions">
                      <a href={`/projects/${row.id}`} className="ds-btn ds-btn-ghost ds-btn-sm" onClick={go(`/projects/${row.id}`)}>Open</a>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="pr-foot">
          <span>{rows.length} projects · {clientNames.length} clients</span>
          {" "}
          <span>Showing {filtered.length} of {rows.length}</span>
        </div>
      </div>
    </div>
  );
}

export type { TranslationKey };
