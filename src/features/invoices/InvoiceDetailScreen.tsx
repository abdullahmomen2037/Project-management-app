import { useState } from "react";
import type { MouseEvent } from "react";
import { SidebarPart } from "../../app/layout/SidebarPart";
import { HeaderPart } from "../../app/layout/HeaderPart";
import { useT } from "../../lib/i18n/LocalizationProvider";
import { useSessionUser } from "../auth/useSessionUser";
import { useSetInvoiceStatus, useDeleteInvoice, formatMoney, formatHours } from "./useInvoices";
import type { InvoiceLine, InvoiceStatus } from "./useInvoices";
import "./InvoiceDetailScreen.css";

function formatDate(value?: string): string {
  if (!value) return "";
  return new Date(value).toLocaleDateString("en-GB", { day: "2-digit", month: "long", year: "numeric" });
}

export function InvoiceDetailScreen({
  lines,
  onNavigate
}: {
  lines: InvoiceLine[];
  onNavigate?: (path: string) => void;
}) {
  const { t } = useT();
  const { user } = useSessionUser();
  const setStatus = useSetInvoiceStatus();
  const deleteInvoice = useDeleteInvoice();
  const [notice, setNotice] = useState<string | undefined>();
  const [error, setError] = useState<string | undefined>();

  const first = lines[0];
  if (!first) return null;
  const total = lines.reduce((sum, line) => sum + Number(line.total || 0), 0);
  const hours = lines.reduce((sum, line) => sum + Number(line.hours || 0), 0);
  const number = first.number;
  const canManage = user.isAdmin;

  const goTo = (path: string) => (event: MouseEvent) => {
    if (!onNavigate) return;
    event.preventDefault();
    onNavigate(path);
  };

  async function change(status: InvoiceStatus, message: string) {
    setError(undefined);
    try {
      for (const line of lines) {
        await setStatus.mutateAsync({ itemId: line.ItemId, status });
      }
      setNotice(message);
    } catch (err) {
      setError(t("invoices.statusFailed"));
      console.error(err);
    }
  }

  async function remove() {
    setError(undefined);
    try {
      for (const line of lines) await deleteInvoice.mutateAsync(line.ItemId);
      onNavigate?.("/invoices");
    } catch (err) {
      setError(t("invoices.deleteFailed"));
      console.error(err);
    }
  }

  return (
    <div className="studio-screen-invoices" style={{ display: "contents" }}>
      <main data-screen="invoices">
        <div className="ds-shell">
          <SidebarPart onNavigate={onNavigate} />
          <div className="ds-shell-main inv-detail-shell">
            <HeaderPart onNavigate={onNavigate} />
            <div className="ds-page inv-page">
              <div className="ds-page-head inv-no-print">
                <div>
                  <a href="/invoices" className="ds-muted" style={{ fontSize: "13px" }} onClick={goTo("/invoices")}>{t("invoices.title")}</a>
                  <h1 className="ds-h1" style={{ marginTop: "6px" }}>{number}</h1>
                  <p className="ds-text ds-muted" style={{ marginTop: "6px" }}>{first.clientName ?? ""} · {first.status}</p>
                </div>
                <div className="ds-actions">
                  {canManage && first.status === "Draft" ? (
                    <>
                      <button className="ds-btn ds-btn-danger" type="button" onClick={() => void remove()} disabled={deleteInvoice.isPending}>{t("invoices.delete")}</button>
                      <button className="ds-btn" type="button" onClick={() => void change("Sent", t("invoices.sentNotice"))} disabled={setStatus.isPending}>{t("invoices.send")}</button>
                    </>
                  ) : null}
                  {canManage && first.status === "Sent" ? (
                    <button className="ds-btn" type="button" onClick={() => void change("Paid", t("invoices.paidNotice"))} disabled={setStatus.isPending}>{t("invoices.markPaid")}</button>
                  ) : null}
                  <button className="ds-btn ds-btn-secondary" type="button" onClick={() => window.print()}>{t("invoices.print")}</button>
                </div>
              </div>

              {notice ? <div className="ds-notice ds-notice-success inv-no-print" role="status">{notice}</div> : null}
              {error ? <div className="ds-notice ds-notice-danger inv-no-print" role="alert">{error}</div> : null}

              <article className="inv-print" id="invoice-print">
                <header className="inv-print-head">
                  <div>
                    <div className="inv-print-agency">{t("app.agencyName")}</div>
                    <div className="inv-print-sub">{t("invoices.printSub")}</div>
                  </div>
                  <div className="inv-print-meta">
                    <div className="inv-print-label">{t("invoices.colNumber")}</div>
                    <div className="inv-print-number">{number}</div>
                    <div className="inv-print-dates">
                      <span>{t("invoices.invoiceDate")}: {formatDate(first.invoiceDate)}</span>
                      <span>{t("invoices.dueDate")}: {formatDate(first.dueDate)}</span>
                    </div>
                  </div>
                </header>

                <section className="inv-print-client">
                  <div className="inv-print-label">{t("invoices.billTo")}</div>
                  <div className="inv-print-client-name">{first.clientName ?? ""}</div>
                </section>

                <table className="inv-print-table">
                  <thead>
                    <tr>
                      <th>{t("invoices.colProject")}</th>
                      <th className="inv-print-right">{t("invoices.colHours")}</th>
                      <th className="inv-print-right">{t("invoices.colRate")}</th>
                      <th className="inv-print-right">{t("invoices.colAmount")}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {lines.map((line) => (
                      <tr key={line.ItemId}>
                        <td>{line.projectName ?? ""}</td>
                        <td className="inv-print-right">{formatHours(line.hours)}</td>
                        <td className="inv-print-right">{formatMoney(line.rate)}</td>
                        <td className="inv-print-right">{formatMoney(line.amount)}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr>
                      <td colSpan={2} />
                      <th className="inv-print-right">{t("invoices.total")}</th>
                      <th className="inv-print-right">{formatMoney(total)}</th>
                    </tr>
                    <tr>
                      <td colSpan={2} />
                      <td className="inv-print-right ds-muted">{t("invoices.colHours")}</td>
                      <td className="inv-print-right">{formatHours(hours)}</td>
                    </tr>
                  </tfoot>
                </table>
                <footer className="inv-print-foot">
                  <span>{t("invoices.statusLabel")}: {first.status}</span>
                </footer>
              </article>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
