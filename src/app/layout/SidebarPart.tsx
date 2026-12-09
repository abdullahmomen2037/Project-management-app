// Ported by Studio from the agreed design .studio/designs/parts/sidebar.html, at the start of a build.
// Its markup, classes and CSS are the design's: wire real data, translation keys, routes and SDK
// actions into it and change nothing visual. Studio writes it again only when the design is redrawn;
// then `git diff` shows what to carry over.
import type { MouseEvent } from "react";
import { useT } from "../../lib/i18n/LocalizationProvider";
import type { TranslationKey } from "../../lib/i18n/dictionary";
import { useAuth } from "../providers/AuthProvider";
import { roleLabel, useSessionUser } from "../../features/auth/useSessionUser";
import "./SidebarPart.css";

type NavLink = { path: string; labelKey: TranslationKey; show: boolean };

export function SidebarPart({ activePath, onNavigate }: { activePath?: string; onNavigate?: (path: string) => void }) {
  const { t } = useT();
  const { logout } = useAuth();
  const { user } = useSessionUser();
  const goTo = (path: string) => (event: MouseEvent) => {
    if (!onNavigate) return;
    event.preventDefault();
    onNavigate(path);
  };
  const isActive = (path: string) => (activePath ?? "/projects") === path;

  const links: NavLink[] = [
    { path: "/dashboard", labelKey: "nav.dashboard" as TranslationKey, show: user.canSeeAgency },
    { path: "/projects", labelKey: "nav.projects" as TranslationKey, show: true },
    { path: "/clients", labelKey: "nav.clients" as TranslationKey, show: user.canSeeAgency },
    { path: "/timesheet", labelKey: "nav.timesheet" as TranslationKey, show: user.canSeeAgency },
    { path: "/invoices", labelKey: "nav.invoices" as TranslationKey, show: user.isAdmin || user.isClient }
  ].filter((link) => link.show);

  function signOut(event: MouseEvent) {
    event.preventDefault();
    void logout().then(() => onNavigate?.("/login"));
  }

  return (
    <div className="studio-part-sidebar" data-part-root="sidebar" style={{ display: "contents" }}>
      <aside className="tt-side">
        <div className="tt-side-brand">
          <span className="tt-side-kicker">Ledger</span>
          {" "}
          <a href="/projects" className="ds-brand-link" data-goto="projects" onClick={goTo("/projects")}>
            <span className="ds-brand-text">{t("app.name")}</span>
          </a>
        </div>
        <nav className="ds-nav" aria-label="Sections">
          {links.map((link, index) => (
            <span key={link.path}>
              {index > 0 ? " " : null}
              <a href={link.path} className={`ds-nav-item${isActive(link.path) ? " ds-active" : ""}`} data-goto={link.path} onClick={goTo(link.path)}>
                {" "}
                <NavIcon path={link.path} /> {t(link.labelKey)}{" "}
              </a>
            </span>
          ))}
        </nav>
        <div className="tt-side-me">
          <div className="ds-user">
            <span className="ds-avatar">{user.initials}</span>
            {" "}
            <span className="ds-user-text">
              {" "}
              <b className="ds-user-name">{user.name || t("common.loading")}</b>
              {" "}
              <span className="ds-user-role">{roleLabel(user)}</span>
              {" "}
            </span>
          </div>
          <a href="/login" className="ds-btn ds-btn-ghost ds-btn-sm" data-goto="sign-in" onClick={signOut}>{t("auth.signOut")}</a>
        </div>
      </aside>
    </div>
  );
}

function NavIcon({ path }: { path: string }) {
  const common = { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.75, width: 16, height: 16 } as const;
  if (path === "/dashboard") {
    return (
      <svg {...common}>
        <rect x="3" y="3" width="7" height="9" rx="1" />
        <rect x="14" y="3" width="7" height="5" rx="1" />
        <rect x="14" y="12" width="7" height="9" rx="1" />
        <rect x="3" y="16" width="7" height="5" rx="1" />
      </svg>
    );
  }
  if (path === "/clients") {
    return <svg {...common}><path d="M4 21V6a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v15M15 10h3a2 2 0 0 1 2 2v9M2 21h20M7 8h4M7 12h4M7 16h4" /></svg>;
  }
  if (path === "/timesheet") {
    return <svg {...common}><circle cx="12" cy="12" r="8" /><path d="M12 8v4l3 2" /></svg>;
  }
  if (path === "/invoices") {
    return <svg {...common}><path d="M6 3h9l4 4v14H6Z" /><path d="M14 3v5h5M9 12h7M9 16h7" /></svg>;
  }
  return <svg {...common}><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z" /></svg>;
}
