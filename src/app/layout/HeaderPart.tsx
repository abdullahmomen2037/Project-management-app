// Ported by Studio from the agreed design .studio/designs/parts/header.html, at the start of a build.
// Its markup, classes and CSS are the design's: wire real data, translation keys, routes and SDK
// actions into it and change nothing visual. Studio writes it again only when the design is redrawn;
// then `git diff` shows what to carry over.
import type { MouseEvent } from "react";
import "./HeaderPart.css";
import { useSessionUser } from "../../features/auth/useSessionUser";
import { canSeeClients } from "../../features/clients/clientRules";

export function HeaderPart({ onNavigate }: { onNavigate?: (path: string) => void }) {
  const { user } = useSessionUser();
  const showAgency = !user.hasAnyRole || canSeeClients(user.roles);
  const goTo = (path: string) => (event: MouseEvent) => {
    if (!onNavigate) return;
    event.preventDefault();
    onNavigate(path);
  };
  return (
    <div className="studio-part-header" data-part-root="header" style={{ display: "contents" }}>
      <header className="tt-header">
        <div className="ds-bar tt-bar">
          <details className="ds-menu ds-only-narrow">
            <summary className="ds-menu-button" aria-label="Open the menu">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" width="20" height="20">
                <path d="M4 7h16M4 12h16M4 17h16" />
              </svg>
            </summary>
            <div className="ds-menu-list">
              <div className="tt-menu-brand">Project management app</div>
              {showAgency ? (
                <>
                  <a href="/projects" data-goto="projects" onClick={goTo("/projects")}>Dashboard</a>
                  {" "}
                </>
              ) : null}
              <a href="/projects" data-goto="projects" onClick={goTo("/projects")}>Projects</a>
              {showAgency ? (
                <>
                  {" "}
                  <a href="/clients" data-goto="clients" onClick={goTo("/clients")}>Clients</a>
                  {" "}
                  <a href="/timesheet" data-goto="timesheet" onClick={goTo("/timesheet")}>Timesheet</a>
                  {" "}
                </>
              ) : null}
              <a href="/invoices" data-goto="invoices" onClick={goTo("/invoices")}>Invoices</a>
              <div className="tt-narrow-switches">
                <div className="ds-theme-switch" role="group" aria-label="Colour mode">
                  <button className="ds-active" aria-label="Light">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
                      <circle cx="12" cy="12" r="4" />
                      <path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4" />
                    </svg>
                  </button>
                  {" "}
                  <button aria-label="Dark">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
                      <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" />
                    </svg>
                  </button>
                  {" "}
                  <button aria-label="Auto">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
                      <circle cx="12" cy="12" r="8" />
                      <path d="M12 4a8 8 0 0 1 0 16Z" fill="currentColor" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          </details>
          <a href="/projects" className="ds-brand-link ds-only-narrow" data-goto="projects" onClick={goTo("/projects")}>
            <span className="ds-brand-text">Project management app</span>
          </a>
          <div className="tt-context">
            <details className="ds-menu tt-search ds-only-wide">
              <summary className="ds-input ds-input-sm" aria-label="Search" style={{ listStyle: "none", cursor: "text", display: "flex", alignItems: "center", color: "hsl(var(--muted-foreground))" }}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" width="16" height="16" style={{ marginRight: "8px" }}>
                  <circle cx="11" cy="11" r="7" />
                  <path d="m20 20-3.5-3.5" />
                </svg>
                {" "}
                <span data-sample="">Search projects, tasks, clients</span>
              </summary>
              <div className="ds-menu-list" style={{ width: "420px" }}>
                <div style={{ padding: "calc(8px * var(--space-scale, 1)) calc(12px * var(--space-scale, 1))" }}>
                  <input className="ds-input ds-input-sm" type="search" placeholder="Search projects, tasks, clients" aria-label="Search projects, tasks, clients" />
                </div>
                <div className="ds-label-caps" style={{ padding: "calc(8px * var(--space-scale, 1)) calc(12px * var(--space-scale, 1)) 4px" }}>Projects</div>
                <a href="/project-detail" data-goto="project-detail" onClick={goTo("/project-detail")}>
                  <b data-sample="Project#1.name">Harbor rebrand</b>
                  {" "}
                  <span className="ds-muted" style={{ fontSize: "12px" }} data-sample="Client#1.companyName">Northwind Coffee</span>
                </a>
                {" "}
                <a href="/project-detail" data-goto="project-detail" onClick={goTo("/project-detail")}>
                  <b data-sample="Project#4.name">Aster packaging system</b>
                  {" "}
                  <span className="ds-muted" style={{ fontSize: "12px" }} data-sample="Client#3.companyName">Aster Goods</span>
                </a>
                <div className="ds-label-caps" style={{ padding: "calc(8px * var(--space-scale, 1)) calc(12px * var(--space-scale, 1)) 4px" }}>Tasks</div>
                <a href="/project-detail" data-goto="project-detail" onClick={goTo("/project-detail")}>
                  <b data-sample="Task#3.title">Logo lockups for the new identity</b>
                  {" "}
                  <span className="ds-muted" style={{ fontSize: "12px" }}>In progress</span>
                </a>
                {" "}
                <a href="/project-detail" data-goto="project-detail" onClick={goTo("/project-detail")}>
                  <b data-sample="Task#12.title">Packaging dielines proof</b>
                  {" "}
                  <span className="ds-muted" style={{ fontSize: "12px" }}>Review</span>
                </a>
                <div className="ds-label-caps" style={{ padding: "calc(8px * var(--space-scale, 1)) calc(12px * var(--space-scale, 1)) 4px" }}>Clients</div>
                <a href="/client-detail" data-goto="client-detail" onClick={goTo("/client-detail")}>
                  <b data-sample="Client#1.companyName">Northwind Coffee</b>
                  {" "}
                  <span className="ds-muted" style={{ fontSize: "12px" }} data-sample="Client#1.contactName">Elena Marsh</span>
                </a>
                <div className="ds-label-caps" style={{ padding: "calc(8px * var(--space-scale, 1)) calc(12px * var(--space-scale, 1)) 4px" }}>Invoices</div>
                <a href="/invoice-detail" data-goto="invoice-detail" onClick={goTo("/invoice-detail")}>
                  <b style={{ fontFamily: "var(--font-mono, ui-monospace, Menlo, monospace)" }} data-sample="Invoice#1.number">2026-014</b>
                  {" "}
                  <span className="ds-muted" style={{ fontSize: "12px" }}>Sent</span>
                </a>
              </div>
            </details>
            <div className="tt-clock" aria-label="Running timer">
              <span className="tt-clock-dot" aria-hidden="true" />
              {" "}
              <span className="tt-clock-label ds-muted">Tracking</span>
              {" "}
              <b data-sample="">0:25</b>
              {" "}
              <span className="tt-clock-task" data-sample="Task#3.title">Logo lockups</span>
              {" "}
              <button className="ds-btn ds-btn-secondary">Stop</button>
            </div>
          </div>
          <div className="tt-right">
            <details className="ds-menu tt-bell tt-menu-left">
              <summary className="ds-btn ds-btn-ghost ds-btn-icon" aria-label="Notifications">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" width="18" height="18">
                  <path d="M6 9a6 6 0 1 1 12 0c0 4 1.5 5.5 2 6H4c.5-.5 2-2 2-6Z" />
                  <path d="M10 20a2 2 0 0 0 4 0" />
                </svg>
                {" "}
                <span className="tt-bell-count" data-sample="">3</span>
              </summary>
              <div className="ds-menu-list tt-bell-list" style={{ padding: "0" }}>
                <div style={{ padding: "calc(10px * var(--space-scale, 1)) calc(12px * var(--space-scale, 1))", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <b style={{ fontSize: "13px" }}>Notifications</b>
                  {" "}
                  <span className="ds-muted" style={{ fontSize: "12px" }} data-sample="">3 unread</span>
                </div>
                <a href="/project-detail" className="tt-bell-item is-unread" data-goto="project-detail" onClick={goTo("/project-detail")}>
                  {" "}
                  <span className="ds-avatar ds-avatar-sm" data-sample="">MC</span>
                  {" "}
                  <span><b data-sample="me.name">Mara Cole</b> assigned you <b data-sample="Task#12.title">Packaging dielines proof</b><span className="tt-bell-time" data-sample="">Today, 09:14</span></span>
                  {" "}
                </a>
                {" "}
                <a href="/project-detail" className="tt-bell-item is-unread" data-goto="project-detail" onClick={goTo("/project-detail")}>
                  {" "}
                  <span className="ds-avatar ds-avatar-sm" data-sample="">EL</span>
                  {" "}
                  <span><b data-sample="">Elena Marsh</b> commented on <b data-sample="Task#3.title">Logo lockups for the new identity</b><span className="tt-bell-time" data-sample="">Today, 08:52</span></span>
                  {" "}
                </a>
                {" "}
                <a href="/project-detail" className="tt-bell-item is-unread" data-goto="project-detail" onClick={goTo("/project-detail")}>
                  {" "}
                  <span className="ds-avatar ds-avatar-sm" data-sample="">TS</span>
                  {" "}
                  <span><b data-sample="">Tomas Rein</b> moved <b data-sample="Task#8.title">Colour palette exploration</b> to Done<span className="tt-bell-time" data-sample="">Yesterday, 17:40</span></span>
                  {" "}
                </a>
                <div className="tt-bell-foot">
                  <button className="ds-btn ds-btn-ghost ds-btn-sm">Mark all as read</button>
                </div>
              </div>
            </details>
            <div className="ds-theme-switch ds-only-wide" role="group" aria-label="Colour mode">
              <button className="ds-active" aria-label="Light">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
                  <circle cx="12" cy="12" r="4" />
                  <path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4" />
                </svg>
              </button>
              {" "}
              <button aria-label="Dark">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
                  <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" />
                </svg>
              </button>
              {" "}
              <button aria-label="Auto">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
                  <circle cx="12" cy="12" r="8" />
                  <path d="M12 4a8 8 0 0 1 0 16Z" fill="currentColor" />
                </svg>
              </button>
            </div>
            <details className="ds-menu tt-account tt-menu-left">
              <summary aria-label="Account menu">
                <span className="ds-avatar">{user.initials}</span>
                {" "}
                <span className="tt-account-text ds-only-wide">
                  {" "}
                  <b className="tt-account-name">{user.name || "Signed in"}</b>
                  {" "}
                  <span className="tt-account-role">{user.isAdmin ? "Admin" : user.isEmployee ? "Team member" : user.isClient ? "Client" : ""}</span>
                  {" "}
                </span>
              </summary>
              <div className="ds-menu-list">
                <div className="tt-menu-meta">
                  <b style={{ fontSize: "13px", display: "block" }} data-sample="me.name">Mara Cole</b>
                  {" "}
                  <span className="ds-muted" style={{ fontSize: "12px" }} data-sample="me.role">Admin</span>
                </div>
                <a href="/sign-in" data-goto="sign-in" onClick={goTo("/sign-in")}>Sign out</a>
              </div>
            </details>
          </div>
        </div>
      </header>
    </div>
  );
}
