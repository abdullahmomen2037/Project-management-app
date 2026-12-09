import { useMemo, useState } from "react";
import type { MouseEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import { SidebarPart } from "../../app/layout/SidebarPart";
import { HeaderPart } from "../../app/layout/HeaderPart";
import { useT } from "../../lib/i18n/LocalizationProvider";
import { useSessionUser } from "../auth/useSessionUser";
import { SCHEMAS, findRecords } from "../../lib/blocks/gateway";
import { useClients, useUpdateClient, clientSlug } from "./useClients";
import { canEditClients } from "./clientRules";
import type { ClientRecord } from "./useClients";
import type { ProjectRecord } from "../projects/useProjects";
import "./ClientsScreen.css";

export function ClientDetailScreen({
  client,
  saved,
  onNavigate
}: {
  client: ClientRecord;
  saved?: boolean;
  onNavigate?: (path: string) => void;
}) {
  const { t } = useT();
  const { user } = useSessionUser();
  const clients = useClients();
  const updateClient = useUpdateClient();
  const [confirming, setConfirming] = useState(false);
  const [archiveError, setArchiveError] = useState<string | undefined>();

  const goTo = (path: string) => (event: MouseEvent) => {
    if (!onNavigate) return;
    event.preventDefault();
    onNavigate(path);
  };

  const canEdit = canEditClients(user.roles);
  const projects = useQuery({
    enabled: !!client.ItemId,
    queryKey: ["data", "clients", "projects", client.ItemId],
    queryFn: () =>
      findRecords<ProjectRecord>(SCHEMAS.Project, ["name", "clientId", "status", "dueDate", "clientName"], {
        filter: { clientId: client.ItemId },
        sort: { dueDate: 1 }
      })
  });
  const invoices = useQuery({
    enabled: user.isAdmin && !!client.ItemId,
    queryKey: ["data", "clients", "invoices", client.ItemId],
    queryFn: () =>
      findRecords<Record<string, unknown>>(SCHEMAS.Invoice, ["number", "total", "status"], {
        filter: { clientId: client.ItemId }
      })
  });

  const hasProjects = (projects.data?.items.length ?? 0) > 0;
  const slug = clientSlug(client.companyName);

  const projectRows = useMemo(() => projects.data?.items ?? [], [projects.data]);

  async function archive() {
    setArchiveError(undefined);
    try {
      await updateClient.mutateAsync({ itemId: client.ItemId, payload: { status: "Archived" } });
      setConfirming(false);
      const fresh = await clients.refetch();
      const stillHere = fresh.data?.items.find((entry) => entry.ItemId === client.ItemId);
      if (stillHere && stillHere.status === "Archived") setConfirming(false);
    } catch (error) {
      setArchiveError(t("clients.archiveFailed"));
      console.error(error);
    }
  }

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
                  <a href="/clients" className="ds-muted" style={{ fontSize: "13px" }} onClick={goTo("/clients")}>
                    {t("clients.backToList")}
                  </a>
                  <h1 className="ds-h1" style={{ marginTop: "6px" }}>{client.companyName}</h1>
                  <p className="ds-text ds-muted" style={{ marginTop: "6px" }}>
                    {client.contactName} · {client.status}
                  </p>
                </div>
                {canEdit ? (
                  <div className="ds-actions">
                    <a href={`/clients/${slug}/edit`} className="ds-btn ds-btn-secondary" onClick={goTo(`/clients/${slug}/edit`)}>
                      {t("clients.edit")}
                    </a>
                    {client.status !== "Archived" ? (
                      <button className="ds-btn ds-btn-danger" type="button" onClick={() => setConfirming(true)}>
                        {t("clients.archive")}
                      </button>
                    ) : null}
                  </div>
                ) : null}
              </div>

              {saved ? (
                <div className="ds-notice ds-notice-success" role="status">{t("clients.saved")}</div>
              ) : null}
              {archiveError ? (
                <div className="ds-notice ds-notice-danger" role="alert">{archiveError}</div>
              ) : null}

              <div className="cl-facts">
                <div className="cl-fact">
                  <span className="cl-fact-label">{t("clients.colContact")}</span>
                  <span className="cl-fact-value">{client.contactName}</span>
                </div>
                <div className="cl-fact">
                  <span className="cl-fact-label">{t("clients.colEmail")}</span>
                  <span className="cl-fact-value" style={{ fontWeight: 500 }}>{client.contactEmail}</span>
                </div>
                <div className="cl-fact">
                  <span className="cl-fact-label">{t("clients.colRate")}</span>
                  <span className="cl-fact-value">${client.defaultHourlyRate.toFixed(2)}</span>
                </div>
                <div className="cl-fact">
                  <span className="cl-fact-label">{t("clients.colStatus")}</span>
                  <span>
                    <span className={`ds-badge ${client.status === "Archived" ? "ds-badge-quiet" : "ds-badge-success"}`}>
                      {client.status}
                    </span>
                  </span>
                </div>
              </div>

              {client.notes ? (
                <div className="ds-text" style={{ marginTop: "calc(16px * var(--space-scale, 1))" }}>{client.notes}</div>
              ) : null}

              <section className="cl-section">
                <div className="cl-section-head">
                  <h2 className="ds-h2">{t("clients.projectsTitle")}</h2>
                </div>
                <div className="ds-table-card">
                  {projects.isError ? (
                    <div className="ds-empty"><p className="ds-text">{t("clients.projectsError")}</p></div>
                  ) : projects.isLoading ? (
                    <div className="ds-empty"><p className="ds-text ds-muted">{t("common.loading")}</p></div>
                  ) : projectRows.length === 0 ? (
                    <div className="ds-empty"><p className="ds-text">{t("clients.projectsEmpty")}</p></div>
                  ) : (
                    <div className="ds-table-wrap">
                      <table className="ds-table ds-table-compact">
                        <thead>
                          <tr>
                            <th>{t("projects.colProject")}</th>
                            <th>{t("projects.colStatus")}</th>
                            <th style={{ textAlign: "right" }}>{t("projects.colDue")}</th>
                          </tr>
                        </thead>
                        <tbody>
                          {projectRows.map((project) => (
                            <tr key={project.ItemId}>
                              <td>
                                <a
                                  href={`/projects/${project.ItemId}`}
                                  className="cl-name cl-link"
                                  onClick={goTo(`/projects/${project.ItemId}`)}
                                >
                                  {project.name}
                                </a>
                              </td>
                              <td><span className="ds-badge ds-badge-info">{project.status}</span></td>
                              <td className="cl-num">{project.dueDate ? new Date(project.dueDate).toLocaleDateString() : "No date"}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </section>

              {user.isAdmin ? (
                <section className="cl-section">
                  <div className="cl-section-head">
                    <h2 className="ds-h2">{t("clients.invoicesTitle")}</h2>
                  </div>
                  <div className="ds-table-card">
                    {invoices.isError ? (
                      <div className="ds-empty"><p className="ds-text">{t("clients.invoicesError")}</p></div>
                    ) : invoices.isLoading ? (
                      <div className="ds-empty"><p className="ds-text ds-muted">{t("common.loading")}</p></div>
                    ) : (invoices.data?.items.length ?? 0) === 0 ? (
                      <div className="ds-empty"><p className="ds-text">{t("clients.invoicesEmpty")}</p></div>
                    ) : (
                      <div className="ds-table-wrap">
                        <table className="ds-table ds-table-compact">
                          <thead>
                            <tr>
                              <th>{t("invoices.colNumber")}</th>
                              <th>{t("invoices.colStatus")}</th>
                              <th style={{ textAlign: "right" }}>{t("invoices.colTotal")}</th>
                            </tr>
                          </thead>
                          <tbody>
                            {(invoices.data?.items ?? []).map((invoice) => (
                              <tr key={String(invoice.ItemId)}>
                                <td className="cl-num" style={{ textAlign: "left" }}>{String(invoice.number ?? "")}</td>
                                <td><span className="ds-badge ds-badge-quiet">{String(invoice.status ?? "")}</span></td>
                                <td className="cl-num">${Number(invoice.total ?? 0).toFixed(2)}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </section>
              ) : null}
            </div>
          </div>
        </div>
      </main>

      {confirming ? (
        <div className="modal-backdrop" role="presentation" onClick={() => setConfirming(false)}>
          <div className="modal" role="dialog" aria-modal="true" onClick={(event) => event.stopPropagation()}>
            <div className="modal-header">
              <h3>{t("clients.archiveTitle")}</h3>
            </div>
            <p>{hasProjects ? t("clients.archiveConfirmProjects") : t("clients.archiveConfirm")}</p>
            <div className="modal-actions">
              <button className="icon-button" type="button" onClick={() => setConfirming(false)}>
                {t("common.cancel")}
              </button>
              <button className="primary-button danger" type="button" onClick={() => void archive()} disabled={updateClient.isPending}>
                {t("clients.archive")}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
