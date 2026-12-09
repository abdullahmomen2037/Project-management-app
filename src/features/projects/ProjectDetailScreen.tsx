import { useMemo, useState } from "react";
import type { MouseEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import { SidebarPart } from "../../app/layout/SidebarPart";
import { HeaderPart } from "../../app/layout/HeaderPart";
import { useT } from "../../lib/i18n/LocalizationProvider";
import { useSessionUser } from "../auth/useSessionUser";
import { SCHEMAS, findRecords } from "../../lib/blocks/gateway";
import { clientSlug } from "../clients/useClients";
import { useDeleteProject } from "./useProjects";
import type { ProjectRecord } from "./useProjects";
import { TaskBoard } from "../tasks/TaskBoard";
import { CreateInvoiceDialog } from "../invoices/CreateInvoiceDialog";
import "./ProjectDetailScreen.css";

type TimeRow = { ItemId: string; minutes: number; personName?: string; taskId?: string };

function formatDate(value?: string): string {
  if (!value) return "";
  return new Date(value).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

export function ProjectDetailScreen({
  project,
  onNavigate
}: {
  project: ProjectRecord;
  onNavigate?: (path: string) => void;
}) {
  const { t } = useT();
  const { user } = useSessionUser();
  const deleteProject = useDeleteProject();
  const [confirming, setConfirming] = useState(false);
  const [creatingInvoice, setCreatingInvoice] = useState(false);
  const clientRate = useQuery({
    enabled: !!project.clientId,
    queryKey: ["data", "client-rate", project.clientId],
    queryFn: async () => {
      const page = await findRecords<{ ItemId: string; defaultHourlyRate: number }>(SCHEMAS.Client, ["defaultHourlyRate"], { filter: { ItemId: project.clientId }, pageSize: 1 });
      return page.items[0]?.defaultHourlyRate ?? 0;
    }
  });
  const [removeError, setRemoveError] = useState<string | undefined>();

  const goTo = (path: string) => (event: MouseEvent) => {
    if (!onNavigate) return;
    event.preventDefault();
    onNavigate(path);
  };

  const canEdit = user.isAdmin || user.isEmployee;
  const canRemove = user.isAdmin;

  const entries = useQuery({
    enabled: !!project.ItemId && !user.isClient,
    queryKey: ["data", "project-detail", "time", project.ItemId],
    queryFn: () => findRecords<TimeRow>(SCHEMAS.TimeEntry, ["minutes", "personName", "taskId"], { filter: { projectId: project.ItemId }, pageSize: 500 })
  });
  const invoices = useQuery({
    enabled: !!project.ItemId && user.isAdmin,
    queryKey: ["data", "project-detail", "invoices", project.ItemId],
    queryFn: () => findRecords<Record<string, unknown>>(SCHEMAS.Invoice, ["number", "total", "status"], { filter: { projectId: project.ItemId }, pageSize: 200 })
  });

  const totalMinutes = (entries.data?.items ?? []).reduce((sum, entry) => sum + (entry.minutes || 0), 0);

  async function remove() {
    setRemoveError(undefined);
    try {
      await deleteProject.mutateAsync(project.ItemId);
      onNavigate?.("/projects");
    } catch (error) {
      setRemoveError(t("projects.removeFailed"));
      console.error(error);
    }
  }

  return (
    <div className="studio-screen-projects" style={{ display: "contents" }}>
      <main data-screen="projects">
        <div className="ds-shell">
          <SidebarPart onNavigate={onNavigate} />
          <div className="ds-shell-main">
            <HeaderPart onNavigate={onNavigate} />
            <div className="ds-page pr-page">
              <div className="ds-page-head">
                <div>
                  <a href="/projects" className="ds-muted" style={{ fontSize: "13px" }} onClick={goTo("/projects")}>{t("nav.projects")}</a>
                  <h1 className="ds-h1" style={{ marginTop: "6px" }}>{project.name}</h1>
                  <p className="ds-text ds-muted" style={{ marginTop: "6px" }}>
                    {project.clientName ?? ""} · {project.status}
                  </p>
                </div>
                <div className="ds-actions">
                  {project.clientName ? (
                    <a href={`/clients/${clientSlug(project.clientName)}`} className="ds-btn ds-btn-secondary" onClick={goTo(`/clients/${clientSlug(project.clientName)}`)}>{t("projects.viewClient")}</a>
                  ) : null}
                  {canEdit ? (
                    <a href={`/projects/${project.ItemId}/edit`} className="ds-btn ds-btn-secondary" onClick={goTo(`/projects/${project.ItemId}/edit`)}>{t("projects.edit")}</a>
                  ) : null}
                  {canRemove ? (
                    <button className="ds-btn ds-btn-danger" type="button" onClick={() => setConfirming(true)}>{t("projects.remove")}</button>
                  ) : null}
                </div>
              </div>

              {removeError ? <div className="ds-notice ds-notice-danger" role="alert">{removeError}</div> : null}

              <div className="pj-facts">
                <div className="pj-fact">
                  <span className="pj-fact-label">{t("projects.fieldClient")}</span>
                  <span className="pj-fact-value">{project.clientName ?? ""}</span>
                </div>
                <div className="pj-fact">
                  <span className="pj-fact-label">{t("projects.fieldStatus")}</span>
                  <span><span className="ds-badge ds-badge-info">{project.status}</span></span>
                </div>
                <div className="pj-fact">
                  <span className="pj-fact-label">{t("projects.fieldStart")}</span>
                  <span className="pj-fact-value">{formatDate(project.startDate) || t("projects.noDate")}</span>
                </div>
                <div className="pj-fact">
                  <span className="pj-fact-label">{t("projects.fieldDue")}</span>
                  <span className="pj-fact-value">{formatDate(project.dueDate) || t("projects.noDate")}</span>
                </div>
                <div className="pj-fact">
                  <span className="pj-fact-label">{t("projects.fieldLead")}</span>
                  <span className="pj-fact-value">{project.leadName || t("projects.noLead")}</span>
                </div>
              </div>

              <TaskBoard projectId={project.ItemId} projectName={project.name} leadId={project.leadId} leadName={project.leadName} />

              {!user.isClient ? (
                <section className="pj-section">
                  <div className="pj-section-head">
                    <h2 className="ds-h2">{t("projects.hoursTitle")}</h2>
                    <span className="ds-text ds-muted">{(totalMinutes / 60).toFixed(2)} {t("projects.hoursUnit")}</span>
                  </div>
                  <div className="ds-table-card">
                    {entries.isError ? (
                      <div className="ds-empty"><p className="ds-text">{t("projects.hoursError")}</p></div>
                    ) : (entries.data?.items.length ?? 0) === 0 ? (
                      <div className="ds-empty"><p className="ds-text">{t("projects.hoursEmpty")}</p></div>
                    ) : (
                      <div className="ds-table-wrap">
                        <table className="ds-table ds-table-compact">
                          <thead>
                            <tr>
                              <th>{t("projects.colPerson")}</th>
                              <th style={{ textAlign: "right" }}>{t("projects.colMinutes")}</th>
                            </tr>
                          </thead>
                          <tbody>
                            {(entries.data?.items ?? []).map((entry) => (
                              <tr key={entry.ItemId}>
                                <td>{entry.personName ?? ""}</td>
                                <td className="pj-num">{entry.minutes}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </section>
              ) : null}

              {user.isAdmin ? (
                <section className="pj-section">
                  <div className="pj-section-head">
                    <h2 className="ds-h2">{t("projects.invoicesTitle")}</h2>
                    <button className="ds-btn ds-btn-sm" type="button" onClick={() => setCreatingInvoice(true)}>{t("invoices.create")}</button>
                  </div>
                  <div className="ds-table-card">
                    {invoices.isError ? (
                      <div className="ds-empty"><p className="ds-text">{t("projects.invoicesError")}</p></div>
                    ) : (invoices.data?.items.length ?? 0) === 0 ? (
                      <div className="ds-empty"><p className="ds-text">{t("projects.invoicesEmpty")}</p></div>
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
                                <td className="pj-num" style={{ textAlign: "left" }}>{String(invoice.number ?? "")}</td>
                                <td><span className="ds-badge ds-badge-quiet">{String(invoice.status ?? "")}</span></td>
                                <td className="pj-num">${Number(invoice.total ?? 0).toFixed(2)}</td>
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

      {creatingInvoice ? (
        <CreateInvoiceDialog
          projectId={project.ItemId}
          projectName={project.name}
          clientId={project.clientId}
          clientName={project.clientName ?? ""}
          rate={clientRate.data ?? 0}
          onClose={() => setCreatingInvoice(false)}
          onCreated={(invoiceId) => onNavigate?.(`/invoices/${invoiceId}`)}
        />
      ) : null}
      {confirming ? (
        <div className="modal-backdrop" role="presentation" onClick={() => setConfirming(false)}>
          <div className="modal" role="dialog" aria-modal="true" onClick={(event) => event.stopPropagation()}>
            <div className="modal-header">
              <h3>{t("projects.removeTitle")}</h3>
            </div>
            <p>{t("projects.removeConfirm")}</p>
            <div className="modal-actions">
              <button className="icon-button" type="button" onClick={() => setConfirming(false)}>{t("common.cancel")}</button>
              <button className="primary-button danger" type="button" onClick={() => void remove()} disabled={deleteProject.isPending}>{t("projects.remove")}</button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
