import { useState } from "react";
import type { FormEvent } from "react";
import { SidebarPart } from "../../app/layout/SidebarPart";
import { HeaderPart } from "../../app/layout/HeaderPart";
import { useT } from "../../lib/i18n/LocalizationProvider";
import { useClients, useSaveClient, useUpdateClient, clientSlug } from "./useClients";
import type { ClientFields, ClientRecord } from "./useClients";
import { validateClient, type ClientFieldErrors } from "./clientRules";
import "./ClientsScreen.css";

function toInitialFields(client?: ClientRecord): ClientFields {
  return {
    companyName: client?.companyName ?? "",
    contactName: client?.contactName ?? "",
    contactEmail: client?.contactEmail ?? "",
    defaultHourlyRate: client?.defaultHourlyRate ?? 0,
    status: client?.status ?? "Active",
    notes: client?.notes ?? ""
  };
}

export function ClientFormScreen({
  editing,
  onNavigate
}: {
  editing?: ClientRecord;
  onNavigate?: (path: string) => void;
}) {
  const { t } = useT();
  const clients = useClients();
  const saveClient = useSaveClient();
  const updateClient = useUpdateClient();
  const [fields, setFields] = useState<ClientFields>(() => toInitialFields(editing));
  const [rateText, setRateText] = useState(() => String(editing?.defaultHourlyRate ?? ""));
  const [errors, setErrors] = useState<ClientFieldErrors>({});
  const [formError, setFormError] = useState<string | undefined>();

  function set<K extends keyof ClientFields>(key: K, value: ClientFields[K]) {
    setFields((prev) => ({ ...prev, [key]: value }));
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setFormError(undefined);
    const codes = validateClient(fields, rateText);
    const next: typeof errors = {};
    for (const [key, code] of Object.entries(codes)) {
      (next as Record<string, string>)[key] = t(code as Parameters<typeof t>[0]);
    }
    setErrors(next);
    if (Object.keys(next).length > 0) return;
    const payload: ClientFields = { ...fields, defaultHourlyRate: Number(rateText) };
    try {
      if (editing) {
        await updateClient.mutateAsync({
          itemId: editing.ItemId,
          payload: {
            companyName: payload.companyName.trim(),
            contactName: payload.contactName.trim(),
            contactEmail: payload.contactEmail.trim(),
            defaultHourlyRate: payload.defaultHourlyRate,
            status: payload.status,
            notes: payload.notes?.trim() ?? ""
          }
        });
        onNavigate?.(`/clients/${clientSlug(payload.companyName)}`);
      } else {
        const itemId = await saveClient.mutateAsync({ fields: payload, existing: clients.data?.items ?? [] });
        onNavigate?.(`/clients/${clientSlug(payload.companyName)}?saved=${itemId}`);
      }
    } catch (error) {
      if (error instanceof Error && error.message === "duplicate-name") {
        setFormError(t("clients.duplicate"));
      } else {
        setFormError(t("clients.saveFailed"));
        console.error(error);
      }
    }
  }

  const busy = saveClient.isPending || updateClient.isPending;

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
                  <h1 className="ds-h1">{editing ? t("clients.editTitle") : t("clients.newTitle")}</h1>
                  <p className="ds-text ds-muted" style={{ marginTop: "6px" }}>{t("clients.formSubtitle")}</p>
                </div>
                <div className="ds-actions">
                  <button className="ds-btn ds-btn-secondary" type="button" onClick={() => onNavigate?.("/clients")}>
                    {t("common.cancel")}
                  </button>
                </div>
              </div>

              <div className="cl-form-card">
                <form className="ds-form" onSubmit={onSubmit} noValidate>
                  <div className="ds-field">
                    <label className="ds-label" htmlFor="cl-company">{t("clients.fieldCompany")}</label>
                    <input
                      id="cl-company"
                      className="ds-input"
                      value={fields.companyName}
                      maxLength={120}
                      onChange={(event) => set("companyName", event.target.value)}
                    />
                    {errors.companyName ? <span className="cl-field-error">{errors.companyName}</span> : null}
                  </div>
                  <div className="ds-form-row">
                    <div className="ds-field">
                      <label className="ds-label" htmlFor="cl-contact">{t("clients.fieldContact")}</label>
                      <input
                        id="cl-contact"
                        className="ds-input"
                        value={fields.contactName}
                        onChange={(event) => set("contactName", event.target.value)}
                      />
                      {errors.contactName ? <span className="cl-field-error">{errors.contactName}</span> : null}
                    </div>
                    <div className="ds-field">
                      <label className="ds-label" htmlFor="cl-email">{t("clients.fieldEmail")}</label>
                      <input
                        id="cl-email"
                        className="ds-input"
                        type="email"
                        value={fields.contactEmail}
                        onChange={(event) => set("contactEmail", event.target.value)}
                      />
                      {errors.contactEmail ? <span className="cl-field-error">{errors.contactEmail}</span> : null}
                    </div>
                  </div>
                  <div className="ds-form-row">
                    <div className="ds-field">
                      <label className="ds-label" htmlFor="cl-rate">{t("clients.fieldRate")}</label>
                      <input
                        id="cl-rate"
                        className="ds-input"
                        type="number"
                        min={0}
                        max={1000}
                        step="0.01"
                        value={rateText}
                        onChange={(event) => setRateText(event.target.value)}
                      />
                      {errors.defaultHourlyRate ? <span className="cl-field-error">{errors.defaultHourlyRate}</span> : null}
                    </div>
                    <div className="ds-field">
                      <label className="ds-label" htmlFor="cl-status">{t("clients.fieldStatus")}</label>
                      <select
                        id="cl-status"
                        className="ds-select"
                        value={fields.status}
                        onChange={(event) => set("status", event.target.value as ClientFields["status"])}
                      >
                        <option value="Active">{t("clients.statusActive")}</option>
                        <option value="Archived">{t("clients.statusArchived")}</option>
                      </select>
                    </div>
                  </div>
                  <div className="ds-field">
                    <label className="ds-label" htmlFor="cl-notes">{t("clients.fieldNotes")}</label>
                    <textarea
                      id="cl-notes"
                      className="ds-textarea"
                      rows={3}
                      maxLength={1000}
                      value={fields.notes ?? ""}
                      onChange={(event) => set("notes", event.target.value)}
                    />
                  </div>
                  {formError ? (
                    <div className="ds-notice ds-notice-danger cl-form-error" role="alert">{formError}</div>
                  ) : null}
                  <div className="ds-form-actions">
                    <button className="ds-btn ds-btn-secondary" type="button" onClick={() => onNavigate?.("/clients")}>
                      {t("common.cancel")}
                    </button>
                    <button className="ds-btn" type="submit" disabled={busy}>
                      {busy ? t("common.saving") : t("clients.save")}
                    </button>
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
