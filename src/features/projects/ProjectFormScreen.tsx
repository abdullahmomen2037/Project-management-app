import { useState } from "react";
import type { FormEvent } from "react";
import { SidebarPart } from "../../app/layout/SidebarPart";
import { HeaderPart } from "../../app/layout/HeaderPart";
import { useT } from "../../lib/i18n/LocalizationProvider";
import { useClients, clientSlug } from "../clients/useClients";
import { usePeople } from "../auth/useSessionUser";
import { useCreateProject, useUpdateProject } from "./useProjects";
import { validateProject } from "./projectRules";
import type { ProjectFields, ProjectRecord, ProjectStatus } from "./useProjects";
import "./ProjectFormScreen.css";

const STATUSES: ProjectStatus[] = ["Planning", "Active", "On hold", "Complete"];

function asDateInput(value?: string): string {
  if (!value) return "";
  return new Date(value).toISOString().slice(0, 10);
}

function toFields(project?: ProjectRecord, presetClientId?: string): ProjectFields {
  return {
    name: project?.name ?? "",
    clientId: project?.clientId ?? presetClientId ?? "",
    status: project?.status ?? "Active",
    startDate: asDateInput(project?.startDate),
    dueDate: asDateInput(project?.dueDate),
    leadId: project?.leadId ?? "",
    leadName: project?.leadName ?? "",
    description: project?.description ?? ""
  };
}

export function ProjectFormScreen({
  editing,
  presetClientId,
  onNavigate
}: {
  editing?: ProjectRecord;
  presetClientId?: string;
  onNavigate?: (path: string) => void;
}) {
  const { t } = useT();
  const clients = useClients();
  const people = usePeople();
  const createProject = useCreateProject();
  const updateProject = useUpdateProject();
  const [fields, setFields] = useState<ProjectFields>(() => toFields(editing, presetClientId));
  const [errors, setErrors] = useState<Partial<Record<"name" | "clientId" | "dueDate", string>>>({});
  const [formError, setFormError] = useState<string | undefined>();

  function set<K extends keyof ProjectFields>(key: K, value: ProjectFields[K]) {
    setFields((prev) => ({ ...prev, [key]: value }));
  }

  const peopleList = people.data ?? [];
  const clientList = clients.data?.items ?? [];

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setFormError(undefined);
    const codes = validateProject(fields);
    const next: typeof errors = {};
    for (const [key, code] of Object.entries(codes)) {
      (next as Record<string, string>)[key] = t(code as Parameters<typeof t>[0]);
    }
    setErrors(next);
    if (Object.keys(codes).length > 0) return;
    const client = clientList.find((entry) => entry.ItemId === fields.clientId);
    const payload: ProjectFields = { ...fields, clientName: client?.companyName ?? "" };
    try {
      if (editing) {
        await updateProject.mutateAsync({ itemId: editing.ItemId, fields: payload });
        onNavigate?.(`/projects/${editing.ItemId}`);
      } else {
        const itemId = await createProject.mutateAsync(payload);
        onNavigate?.(`/projects/${itemId}`);
      }
    } catch (error) {
      setFormError(t("projects.saveFailed"));
      console.error(error);
    }
  }

  const busy = createProject.isPending || updateProject.isPending;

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
                  <h1 className="ds-h1">{editing ? t("projects.editTitle") : t("projects.newTitle")}</h1>
                  <p className="ds-text ds-muted" style={{ marginTop: "6px" }}>{t("projects.formSubtitle")}</p>
                </div>
                <div className="ds-actions">
                  <button className="ds-btn ds-btn-secondary" type="button" onClick={() => onNavigate?.(editing ? `/projects/${editing.ItemId}` : "/projects")}>
                    {t("common.cancel")}
                  </button>
                </div>
              </div>

              <div className="pj-form-card">
                <form className="ds-form" onSubmit={onSubmit} noValidate>
                  <div className="ds-field">
                    <label className="ds-label" htmlFor="pj-name">{t("projects.fieldName")}</label>
                    <input id="pj-name" className="ds-input" value={fields.name} maxLength={120} onChange={(event) => set("name", event.target.value)} />
                    {errors.name ? <span className="pj-field-error">{errors.name}</span> : null}
                  </div>
                  <div className="ds-form-row">
                    <div className="ds-field">
                      <label className="ds-label" htmlFor="pj-client">{t("projects.fieldClient")}</label>
                      <select id="pj-client" className="ds-select" value={fields.clientId} onChange={(event) => set("clientId", event.target.value)}>
                        <option value="">{t("projects.pickClient")}</option>
                        {clientList.map((client) => (
                          <option key={client.ItemId} value={client.ItemId}>{client.companyName}</option>
                        ))}
                      </select>
                      {errors.clientId ? <span className="pj-field-error">{errors.clientId}</span> : null}
                    </div>
                    <div className="ds-field">
                      <label className="ds-label" htmlFor="pj-status">{t("projects.fieldStatus")}</label>
                      <select id="pj-status" className="ds-select" value={fields.status} onChange={(event) => set("status", event.target.value as ProjectStatus)}>
                        {STATUSES.map((value) => (
                          <option key={value} value={value}>{value}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div className="ds-form-row">
                    <div className="ds-field">
                      <label className="ds-label" htmlFor="pj-start">{t("projects.fieldStart")}</label>
                      <input id="pj-start" className="ds-input" type="date" value={fields.startDate ?? ""} onChange={(event) => set("startDate", event.target.value)} />
                    </div>
                    <div className="ds-field">
                      <label className="ds-label" htmlFor="pj-due">{t("projects.fieldDue")}</label>
                      <input id="pj-due" className="ds-input" type="date" value={fields.dueDate ?? ""} onChange={(event) => set("dueDate", event.target.value)} />
                      {errors.dueDate ? <span className="pj-field-error">{errors.dueDate}</span> : null}
                    </div>
                  </div>
                  <div className="ds-field">
                    <label className="ds-label" htmlFor="pj-lead">{t("projects.fieldLead")}</label>
                    <select
                      id="pj-lead"
                      className="ds-select"
                      value={fields.leadId ?? ""}
                      onChange={(event) => {
                        const person = peopleList.find((entry) => entry.userId === event.target.value);
                        setFields((prev) => ({ ...prev, leadId: event.target.value, leadName: person?.name ?? "" }));
                      }}
                    >
                      <option value="">{t("projects.noLead")}</option>
                      {peopleList.map((person) => (
                        <option key={person.userId} value={person.userId}>{person.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="ds-field">
                    <label className="ds-label" htmlFor="pj-description">{t("projects.fieldDescription")}</label>
                    <textarea id="pj-description" className="ds-textarea" rows={3} maxLength={2000} value={fields.description ?? ""} onChange={(event) => set("description", event.target.value)} />
                  </div>
                  {formError ? <div className="ds-notice ds-notice-danger" role="alert">{formError}</div> : null}
                  <div className="ds-form-actions">
                    <button className="ds-btn ds-btn-secondary" type="button" onClick={() => onNavigate?.(editing ? `/projects/${editing.ItemId}` : "/projects")}>{t("common.cancel")}</button>
                    <button className="ds-btn" type="submit" disabled={busy}>{busy ? t("common.saving") : t("projects.saveProject")}</button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export { clientSlug };
