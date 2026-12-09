import { useT } from "../../lib/i18n/LocalizationProvider";
import { SidebarPart } from "../../app/layout/SidebarPart";
import { HeaderPart } from "../../app/layout/HeaderPart";

export function NotAllowedScreen({ onNavigate }: { onNavigate: (path: string) => void }) {
  const { t } = useT();
  return (
    <main data-screen="not-allowed">
      <div className="ds-shell">
        <SidebarPart activePath="/projects" onNavigate={onNavigate} />
        <div className="ds-shell-main">
          <HeaderPart activePath="/projects" onNavigate={onNavigate} />
          <section data-state="not-allowed">
            <div className="ds-page pr-page">
              <div className="ds-page-head">
                <div>
                  <h1 className="ds-h1">{t("nav.projects")}</h1>
                </div>
              </div>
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
        </div>
      </div>
    </main>
  );
}
