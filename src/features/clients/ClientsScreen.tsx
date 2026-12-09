import { useMemo, useState } from "react";
import type { MouseEvent } from "react";
import { SidebarPart } from "../../app/layout/SidebarPart";
import { HeaderPart } from "../../app/layout/HeaderPart";
import { useT } from "../../lib/i18n/LocalizationProvider";
import { useSessionUser } from "../auth/useSessionUser";
import { useClients, clientSlug } from "./useClients";
import { canAddClients } from "./clientRules";
import type { ClientRecord, ClientStatus } from "./useClients";
import "./ClientsScreen.css";

function formatRate(rate: number): string {
  return `$${rate.toFixed(2)}`;
}

function statusTone(status: ClientStatus): string {
  return status === "Archived" ? "ds-badge-quiet" : "ds-badge-success";
}

export function ClientsScreen({ onNavigate }: { onNavigate?: (path: string) => void }) {
  const { t } = useT();
  const { user } = useSessionUser();
  const clients = useClients();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "Active" | "Archived">("all");

  const goTo = (path: string) => (event: MouseEvent) => {
    if (!onNavigate) return;
    event.preventDefault();
    onNavigate(path);
  };

  const canAdd = canAddClients(user.roles);
  const rows = useMemo(() => {
    const all = clients.data?.items ?? [];
    const term = search.trim().toLowerCase();
    return all.filter((client) => {
      if (filter !== "all" && client.status !== filter) return false;
      if (!term) return true;
      return (
        client.companyName.toLowerCase().includes(term) || client.contactName.toLowerCase().includes(term)
      );
    });
  }, [clients.data, filter, search]);

  return (
    <div className="studio-screen-clients" style={{ display: "contents" }}>
      <main data-screen="clients">
        <div className="ds-shell">
          <SidebarPart onNavigate={onNavigate} />
          <div className="ds-shell-main">
            <HeaderPart onNavigate={onNavigate} />
            <div className="ds-page cl-page">
              <div className="ds-page-head">
                <div>
                  <h1 className="ds-h1">{t("clients.title")}</h1>
                  <p className="ds-text ds-muted" style={{ marginTop: "6px" }}>{t("clients.subtitle")}</p>
                </div>
                {canAdd ? (
                  <div className="ds-actions">
                    <a href="/clients/new" className="ds-btn" data-goto="client-new" onClick={goTo("/clients/new")}>
                      {t("clients.add")}
                    </a>
                  </div>
                ) : null}
              </div>

              <div className="ds-filter-bar cl-filters">
                <label className="ds-search cl-search">
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
                    <circle cx="11" cy="11" r="7" />
                    <path d="m20 20-3.5-3.5" />
                  </svg>
                  <input
                    className="ds-input ds-input-sm"
                    type="search"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder={t("clients.searchPlaceholder")}
                    aria-label={t("clients.searchPlaceholder")}
                  />
                </label>
                <div className="ds-tabs" role="tablist" aria-label={t("clients.filterLabel")}>
                  <button
                    className={"ds-tab" + (filter === "all" ? " ds-active" : "")}
                    role="tab"
                    aria-selected={filter === "all"}
                    onClick={() => setFilter("all")}
                  >
                    {t("clients.filterAll")}
                  </button>
                  <button
                    className={"ds-tab" + (filter === "Active" ? " ds-active" : "")}
                    role="tab"
                    aria-selected={filter === "Active"}
                    onClick={() => setFilter("Active")}
                  >
                    {t("clients.filterActive")}
                  </button>
                  <button
                    className={"ds-tab" + (filter === "Archived" ? " ds-active" : "")}
                    role="tab"
                    aria-selected={filter === "Archived"}
                    onClick={() => setFilter("Archived")}
                  >
                    {t("clients.filterArchived")}
                  </button>
                </div>
              </div>

              <div className="ds-table-card cl-tablecard">
                {clients.isError ? (
                  <div className="ds-empty">
                    <div className="ds-empty-icon">
                      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
                        <circle cx="12" cy="12" r="9" />
                        <path d="M12 8v5M12 16h.01" />
                      </svg>
                    </div>
                    <p className="ds-text">{t("clients.error")}</p>
                    <button className="ds-btn ds-btn-secondary" onClick={() => void clients.refetch()}>
                      {t("common.retry")}
                    </button>
                  </div>
                ) : clients.isLoading ? (
                  <div className="ds-empty">
                    <p className="ds-text ds-muted">{t("common.loading")}</p>
                  </div>
                ) : rows.length === 0 ? (
                  <div className="ds-empty">
                    <div className="ds-empty-icon">
                      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
                        <path d="M4 21V6a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v15M15 10h3a2 2 0 0 1 2 2v9M2 21h20" />
                      </svg>
                    </div>
                    <p className="ds-text">{search || filter !== "all" ? t("clients.noMatches") : t("clients.empty")}</p>
                  </div>
                ) : (
                  <div className="ds-table-wrap">
                    <table className="ds-table ds-table-compact">
                      <thead>
                        <tr>
                          <th>{t("clients.colCompany")}</th>
                          <th className="ds-only-wide">{t("clients.colContact")}</th>
                          <th className="ds-only-wide">{t("clients.colEmail")}</th>
                          <th style={{ textAlign: "right" }}>{t("clients.colRate")}</th>
                          <th>{t("clients.colStatus")}</th>
                          <th aria-label={t("clients.colActions")} />
                        </tr>
                      </thead>
                      <tbody>
                        {rows.map((client) => (
                          <ClientRow key={client.ItemId} client={client} onOpen={goTo(`/clients/${clientSlug(client.companyName)}`)} />
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
                {rows.length > 0 ? (
                  <div className="ds-table-card-foot">
                    <span>
                      {rows.length} {t("clients.countSuffix")}
                    </span>
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

function ClientRow({ client, onOpen }: { client: ClientRecord; onOpen: (event: MouseEvent) => void }) {
  return (
    <tr>
      <td>
        <a href={`/clients/${clientSlug(client.companyName)}`} className="cl-name cl-link" onClick={onOpen}>
          {client.companyName}
        </a>
      </td>
      <td className="ds-only-wide">{client.contactName}</td>
      <td className="ds-only-wide ds-muted">{client.contactEmail}</td>
      <td className="cl-num">{formatRate(client.defaultHourlyRate)}</td>
      <td>
        <span className={`ds-badge ${statusTone(client.status)}`}>{client.status}</span>
      </td>
      <td>
        <div className="ds-row-actions">
          <a href={`/clients/${clientSlug(client.companyName)}`} className="ds-btn ds-btn-ghost ds-btn-sm" onClick={onOpen}>
            Open
          </a>
        </div>
      </td>
    </tr>
  );
}
