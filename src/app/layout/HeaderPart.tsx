// Ported by Studio from the agreed design .studio/designs/parts/header.html, at the start of a build.
// Its markup, classes and CSS are the design's: wire real data, translation keys, routes and SDK
// actions into it and change nothing visual. Studio writes it again only when the design is redrawn;
// then `git diff` shows what to carry over.
import type { MouseEvent } from "react";
import "./HeaderPart.css";
import { useAuth } from "../../app/providers/AuthProvider";
import { useSessionUser } from "../../features/auth/useSessionUser";
import { canSeeClients } from "../../features/clients/clientRules";
import { NotificationBell } from "../../features/notifications/NotificationBell";
import { RunningTimerClock } from "../../features/time/RunningTimerClock";
import { GlobalSearch } from "../../features/search/GlobalSearch";

export function HeaderPart({ onNavigate }: { onNavigate?: (path: string) => void }) {
  const { user } = useSessionUser();
  const { logout } = useAuth();
  const showAgency = !user.hasAnyRole || canSeeClients(user.roles);
  const goTo = (path: string) => (event: MouseEvent) => {
    if (!onNavigate) return;
    event.preventDefault();
    onNavigate(path);
  };
  const signOut = (event: MouseEvent) => {
    event.preventDefault();
    void logout().catch((caught) => console.error("Sign-out failed", caught));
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
                  <a href="/dashboard" data-goto="dashboard" onClick={goTo("/dashboard")}>Dashboard</a>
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
            <GlobalSearch onNavigate={onNavigate} />
            <RunningTimerClock />
          </div>
          <div className="tt-right">
            <NotificationBell onNavigate={onNavigate} />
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
                  <b style={{ fontSize: "13px", display: "block" }}>{user.name || "Signed in"}</b>
                  {" "}
                  <span className="ds-muted" style={{ fontSize: "12px" }}>{user.isAdmin ? "Admin" : user.isEmployee ? "Team member" : user.isClient ? "Client" : ""}</span>
                </div>
                <a href="/sign-in" onClick={signOut}>Sign out</a>
              </div>
            </details>
          </div>
        </div>
      </header>
    </div>
  );
}
