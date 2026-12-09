// Ported by Studio from the agreed design .studio/designs/parts/header.html, at the start of a build.
// Its markup, classes and CSS are the design's: wire real data, translation keys, routes and SDK
// actions into it and change nothing visual. Studio writes it again only when the design is redrawn;
// then `git diff` shows what to carry over.
import type { MouseEvent } from "react";
import { useT } from "../../lib/i18n/LocalizationProvider";
import type { TranslationKey } from "../../lib/i18n/dictionary";
import { useAuth } from "../providers/AuthProvider";
import { roleLabel, useSessionUser } from "../../features/auth/useSessionUser";
import { ThemeSwitch } from "./ThemeSwitch";
import { useNotifications } from "../../features/notifications/useNotifications";
import { useRunningTimer } from "../../features/time/useRunningTimer";
import { GlobalSearch } from "../../features/search/GlobalSearch";
import "./HeaderPart.css";

type HeaderProps = {
  activePath?: string;
  onNavigate?: (path: string) => void;
};

export function HeaderPart({ activePath, onNavigate }: HeaderProps) {
  const { t } = useT();
  const { logout } = useAuth();
  const { user } = useSessionUser();
  const goTo = (path: string) => (event: MouseEvent) => {
    if (!onNavigate) return;
    event.preventDefault();
    onNavigate(path);
  };
  const isActive = (path: string) => (activePath ?? "/projects") === path;

  const links: { path: string; labelKey: TranslationKey; show: boolean }[] = [
    { path: "/dashboard", labelKey: "nav.dashboard", show: user.canSeeAgency },
    { path: "/projects", labelKey: "nav.projects", show: true },
    { path: "/clients", labelKey: "nav.clients", show: user.canSeeAgency },
    { path: "/timesheet", labelKey: "nav.timesheet", show: user.canSeeAgency },
    { path: "/invoices", labelKey: "nav.invoices", show: user.isAdmin || user.isClient }
  ];

  function signOut(event: MouseEvent) {
    event.preventDefault();
    void logout().then(() => onNavigate?.("/login"));
  }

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
              <div className="tt-menu-brand">{t("app.name")}</div>
              {links.filter((link) => link.show).map((link) => (
                <a key={link.path} href={link.path} data-goto={link.path} onClick={goTo(link.path)}>{t(link.labelKey)}</a>
              ))}
              <div className="tt-narrow-switches">
                <ThemeSwitch />
              </div>
            </div>
          </details>
          <a href="/projects" className="ds-brand-link ds-only-narrow" data-goto="projects" onClick={goTo("/projects")}>
            <span className="ds-brand-text">{t("app.name")}</span>
          </a>
          <div className="tt-context">
            <GlobalSearch onNavigate={onNavigate} />
            <RunningClock onNavigate={onNavigate} />
          </div>
          <div className="tt-right">
            <NotificationBell onNavigate={onNavigate} />
            <ThemeSwitch className="ds-only-wide" />
            <AccountMenu onNavigate={onNavigate} signOut={signOut} name={user.name} role={roleLabel(user)} initials={user.initials} isActive={isActive} />
          </div>
        </div>
      </header>
    </div>
  );
}

function RunningClock({ onNavigate }: { onNavigate?: (path: string) => void }) {
  const { active, stop } = useRunningTimer();
  if (!active) return null;
  return (
    <div className="tt-clock" aria-label="Running timer">
      <span className="tt-clock-dot" aria-hidden="true" />
      {" "}
      <span className="tt-clock-label ds-muted">Tracking</span>
      {" "}
      <b>{active.elapsed}</b>
      {" "}
      <span className="tt-clock-task">{active.title}</span>
      {" "}
      <button className="ds-btn ds-btn-secondary" onClick={() => { void stop(); }}>Stop</button>
      {" "}
      <button className="ds-btn ds-btn-ghost ds-btn-sm" onClick={() => onNavigate?.(`/projects/${active.projectId}`)} aria-label="Open the task">Open</button>
    </div>
  );
}

function NotificationBell({ onNavigate }: { onNavigate?: (path: string) => void }) {
  const { notifications, unread, markRead, markAllRead } = useNotifications();
  const goTo = (path: string) => (event: MouseEvent) => {
    if (!onNavigate) return;
    event.preventDefault();
    onNavigate(path);
  };
  return (
    <details className="ds-menu tt-bell tt-menu-left">
      <summary className="ds-btn ds-btn-ghost ds-btn-icon" aria-label="Notifications">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" width="18" height="18">
          <path d="M6 9a6 6 0 1 1 12 0c0 4 1.5 5.5 2 6H4c.5-.5 2-2 2-6Z" />
          <path d="M10 20a2 2 0 0 0 4 0" />
        </svg>
        {" "}
        {unread > 0 ? <span className="tt-bell-count">{unread}</span> : null}
      </summary>
      <div className="ds-menu-list tt-bell-list" style={{ padding: "0" }}>
        <div style={{ padding: "calc(10px * var(--space-scale, 1)) calc(12px * var(--space-scale, 1))", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <b style={{ fontSize: "13px" }}>Notifications</b>
          {" "}
          <span className="ds-muted" style={{ fontSize: "12px" }}>{unread} unread</span>
        </div>
        {notifications.length === 0 ? (
          <div className="tt-bell-item"><span className="ds-muted">No notifications yet.</span></div>
        ) : notifications.map((item) => (
          <a key={item.itemId} href={item.taskId ? `/projects/${item.projectId}` : "/projects"} className={`tt-bell-item${item.isUnread ? " is-unread" : ""}`} onClick={(event) => { markRead(item.itemId); goTo(item.taskId ? `/projects/${item.projectId}` : "/projects")(event); }}>
            {" "}
            <span className="ds-avatar ds-avatar-sm">{item.initials}</span>
            {" "}
            <span><b>{item.actorName}</b> {item.text}<span className="tt-bell-time">{item.time}</span></span>
            {" "}
          </a>
        ))}
        <div className="tt-bell-foot">
          <button className="ds-btn ds-btn-ghost ds-btn-sm" onClick={() => { void markAllRead(); }}>Mark all as read</button>
        </div>
      </div>
    </details>
  );
}

function AccountMenu({ name, role, initials, signOut, isActive }: { name: string; role: string; initials: string; signOut: (event: MouseEvent) => void; onNavigate?: (path: string) => void; isActive: (path: string) => boolean }) {
  return (
    <details className="ds-menu tt-account tt-menu-left">
      <summary aria-label="Account menu">
        <span className="ds-avatar">{initials}</span>
        {" "}
        <span className="tt-account-text ds-only-wide">
          {" "}
          <b className="tt-account-name">{name}</b>
          {" "}
          <span className="tt-account-role">{role}</span>
          {" "}
        </span>
      </summary>
      <div className="ds-menu-list">
        <div className="tt-menu-meta">
          <b style={{ fontSize: "13px", display: "block" }}>{name}</b>
          {" "}
          <span className="ds-muted" style={{ fontSize: "12px" }}>{role}</span>
        </div>
        <a href="/login" data-goto="sign-in" onClick={signOut}>Sign out</a>
      </div>
    </details>
  );
}

