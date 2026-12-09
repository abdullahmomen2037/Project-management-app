// Ported by Studio from the agreed design .studio/designs/parts/sidebar.html, at the start of a build.
// Its markup, classes and CSS are the design's: wire real data, translation keys, routes and SDK
// actions into it and change nothing visual. Studio writes it again only when the design is redrawn;
// then `git diff` shows what to carry over.
import type { MouseEvent } from "react";
import "./SidebarPart.css";
import { useAuth } from "../../app/providers/AuthProvider";
import { useSessionUser, roleLabel } from "../../features/auth/useSessionUser";
import { canSeeClients } from "../../features/clients/clientRules";

export function SidebarPart({ onNavigate }: { onNavigate?: (path: string) => void }) {
  const { user } = useSessionUser();
  const { logout } = useAuth();
  const goTo = (path: string) => (event: MouseEvent) => {
    if (!onNavigate) return;
    event.preventDefault();
    onNavigate(path);
  };
  const signOut = (event: MouseEvent) => {
    event.preventDefault();
    void logout().catch((caught) => console.error("Sign-out failed", caught));
  };
  const showClients = !user.hasAnyRole || canSeeClients(user.roles);
  return (
    <div className="studio-part-sidebar" data-part-root="sidebar" style={{ display: "contents" }}>
      <aside className="tt-side">
        <div className="tt-side-brand">
          <span className="tt-side-kicker">Agency</span>
          {" "}
          <a href="/projects" className="ds-brand-link" data-goto="projects" onClick={goTo("/projects")}>
            <span className="ds-brand-text">Project management app</span>
          </a>
        </div>
        <nav className="ds-nav" aria-label="Sections">
          {showClients ? (
            <>
              <a href="/dashboard" className="ds-nav-item" data-goto="dashboard" onClick={goTo("/dashboard")}> <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" width="16" height="16"><rect x="3" y="3" width="7" height="9" rx="1" /><rect x="14" y="3" width="7" height="5" rx="1" /><rect x="14" y="12" width="7" height="9" rx="1" /><rect x="3" y="16" width="7" height="5" rx="1" /></svg> Dashboard </a>
              {" "}
            </>
          ) : null}
          <a href="/projects" className="ds-nav-item ds-active" data-goto="projects" onClick={goTo("/projects")}> <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" width="16" height="16"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z" /></svg> Projects </a>
          {showClients ? (
            <>
              {" "}
              <a href="/clients" className="ds-nav-item" data-goto="clients" onClick={goTo("/clients")}> <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" width="16" height="16"><path d="M4 21V6a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v15M15 10h3a2 2 0 0 1 2 2v9M2 21h20M7 8h4M7 12h4M7 16h4" /></svg> Clients </a>
              {" "}
              <a href="/timesheet" className="ds-nav-item" data-goto="timesheet" onClick={goTo("/timesheet")}> <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" width="16" height="16"><circle cx="12" cy="12" r="8" /><path d="M12 8v4l3 2" /></svg> Timesheet </a>
              {" "}
            </>
          ) : null}
          <a href="/invoices" className="ds-nav-item" data-goto="invoices" onClick={goTo("/invoices")}> <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" width="16" height="16"><path d="M6 3h9l4 4v14H6Z" /><path d="M14 3v5h5M9 12h7M9 16h7" /></svg> Invoices </a>
        </nav>
        <div className="tt-side-me">
          <div className="ds-user">
            <span className="ds-avatar">{user.initials}</span>
            {" "}
            <span className="ds-user-text">
              {" "}
              <b className="ds-user-name">{user.name || "Signed in"}</b>
              {" "}
              <span className="ds-user-role">{roleLabel(user)}</span>
              {" "}
            </span>
          </div>
          <a href="/sign-in" className="ds-btn ds-btn-ghost ds-btn-sm" onClick={signOut}>Sign out</a>
        </div>
      </aside>
    </div>
  );
}
