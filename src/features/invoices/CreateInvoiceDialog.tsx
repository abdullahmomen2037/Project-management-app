import { useState } from "react";
import { Modal } from "../../shared/ui/Modal";
import { useT } from "../../lib/i18n/LocalizationProvider";
import { useUnbilledMinutes, useCreateInvoice, formatMoney } from "./useInvoices";

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

function formatHoursFromMinutes(minutes: number): string {
  return (minutes / 60).toFixed(2);
}

export function CreateInvoiceDialog({
  projectId,
  projectName,
  clientId,
  clientName,
  rate,
  onClose,
  onCreated
}: {
  projectId: string;
  projectName: string;
  clientId: string;
  clientName: string;
  rate: number;
  onClose: () => void;
  onCreated: (invoiceId: string) => void;
}) {
  const { t } = useT();
  const unbilled = useUnbilledMinutes(projectId);
  const createInvoice = useCreateInvoice();
  const [invoiceDate, setInvoiceDate] = useState(todayIso());
  const [dueDate, setDueDate] = useState(todayIso());
  const [error, setError] = useState<string | undefined>();
  const [busy, setBusy] = useState(false);

  const minutes = unbilled.data ?? 0;
  const noHours = unbilled.isSuccess && minutes <= 0;

  async function submit() {
    setError(undefined);
    if (minutes <= 0) {
      setError(t("invoices.noHours"));
      return;
    }
    if (dueDate < invoiceDate) {
      setError(t("invoices.errDateOrder"));
      return;
    }
    setBusy(true);
    try {
      const id = await createInvoice.mutateAsync({
        projectId,
        clientId,
        clientName,
        projectName,
        rate,
        invoiceDate: new Date(`${invoiceDate}T00:00:00.000Z`).toISOString(),
        dueDate: new Date(`${dueDate}T00:00:00.000Z`).toISOString()
      });
      if (id) onCreated(id);
      onClose();
    } catch (err) {
      const message = err instanceof Error ? err.message : "";
      if (message === "no-unbilled-hours") setError(t("invoices.noHours"));
      else if (message === "no-calculator") setError(t("invoices.calculatorUnavailable"));
      else setError(t("invoices.createFailed"));
      console.error(err);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal title={t("invoices.createTitle")} onClose={onClose}>
      <div className="ds-form">
        <div className="inv-summary">
          <span className="inv-summary-label">{t("invoices.unbilledHours")}</span>
          <b className="inv-summary-value">{formatHoursFromMinutes(minutes)}</b>
        </div>
        <div className="inv-summary">
          <span className="inv-summary-label">{t("invoices.colRate")}</span>
          <b className="inv-summary-value">{formatMoney(rate)}</b>
        </div>
        <div className="ds-form-row">
          <div className="ds-field">
            <label className="ds-label" htmlFor="ci-invoice-date">{t("invoices.invoiceDate")}</label>
            <input id="ci-invoice-date" className="ds-input" type="date" value={invoiceDate} onChange={(event) => setInvoiceDate(event.target.value)} />
          </div>
          <div className="ds-field">
            <label className="ds-label" htmlFor="ci-due-date">{t("invoices.dueDate")}</label>
            <input id="ci-due-date" className="ds-input" type="date" value={dueDate} onChange={(event) => setDueDate(event.target.value)} />
          </div>
        </div>
        {noHours ? <div className="ds-notice ds-notice-warning" role="status">{t("invoices.noHours")}</div> : null}
        {error ? <div className="ds-notice ds-notice-danger" role="alert">{error}</div> : null}
        <div className="ds-form-actions">
          <button className="ds-btn ds-btn-secondary" type="button" onClick={onClose}>{t("common.cancel")}</button>
          <button className="ds-btn" type="button" onClick={() => void submit()} disabled={busy || noHours}>{busy ? t("common.saving") : t("invoices.create")}</button>
        </div>
      </div>
    </Modal>
  );
}
