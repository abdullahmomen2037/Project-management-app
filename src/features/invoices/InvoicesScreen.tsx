import { useMemo } from "react";
import type { MouseEvent } from "react";
import { SidebarPart } from "../../app/layout/SidebarPart";
import { HeaderPart } from "../../app/layout/HeaderPart";
import { useT } from "../../lib/i18n/LocalizationProvider";
import { useSessionUser } from "../auth/useSessionUser";
import { useInvoices, formatMoney, formatHours } from "./useInvoices";
import type { InvoiceLine } from "./useInvoices";
import "./InvoicesScreen.css";

function statusBadge(status: string): string {
  if (status === "Paid") return "ds-badge-success";
  if (status === "Sent") return "ds-badge-info";
  return "ds-badge-quiet";
}

function formatDate(value?: string): string {
  if (!value) return "";
  return new Date(value).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

export function InvoicesScreen({ onNavigate }: { onNavigate?: (path: string) => void }) {
  const { t } = useT();
  const { user } = useSessionUser();
  const invoices = useInvoices();

  const goTo = (path: string) => (event: MouseEvent) => {
    if (!onNavigate) return;
    event.preventDefault();
    onNavigate(path);
  };

  const rows = invoices.data?.items ?? [];
  const byNumber = useMemo(() => {
    const map = new Map<string, InvoiceLine[]>();
    for (const row of rows) {
      const list = map.get(row.number) ?? [];
      list.push(row);
      map.set(row.number, list);
    }
    return Array.from(map.entries());
  }, [rows]);

  const grandTotal = rows.reduce((sum, row) => sum + Number(row.total || 0), 0);

  return (
    <div className="studio-screen-invoices" style={{ display: "contents" }}>
      <main data-screen="invoices">
        <div className="ds-shell">
          <SidebarPart onNavigate={onNavigate} />
          <div className="ds-shell-main">
            <HeaderPart onNavigate={onNavigate} />
            <div className="ds-page inv-page">
              <div className="ds-page-head">
                <div>
                  <h1 className="ds-h1">{t("invoices.title")}</h1>
                  <p className="ds-text ds-muted" style={{ marginTop: "6px" }}>{t("invoices.subtitle")}</p>
                </div>
              </div>

              <div className="ds-table-card inv-tablecard">
                {invoices.isError ? (
                  <div className="ds-empty"><p className="ds-text">{t("invoices.error")}</p></div>
                ) : invoices.isLoading ? (
                  <div className="ds-empty"><p className="ds-text ds-muted">{t("common.loading")}</p></div>
                ) : byNumber.length === 0 ? (
                  <div className="ds-empty">
                    <div className="ds-empty-icon">
                      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
                        <path d="M6 3h9l4 4v14H6Z" />
                        <path d="M14 3v5h5M9 12h7M9 16h7" />
                      </svg>
                    </div>
                    <p className="ds-text">{t("invoices.empty")}</p>
                  </div>
                ) : (
                  <div className="ds-table-wrap">
                    <table className="ds-table ds-table-compact">
                      <thead>
                        <tr>
                          <th>{t("invoices.colNumber")}</th>
                          {user.isAdmin ? <th className="ds-only-wide">{t("invoices.colClient")}</th> : null}
                          <th className="ds-only-wide">{t("invoices.colProject")}</th>
                          <th style={{ textAlign: "right" }}>{t("invoices.colHours")}</th>
                          <th style={{ textAlign: "right" }}>{t("invoices.colTotal")}</th>
                          <th>{t("invoices.colStatus")}</th>
                          <th aria-label={t("invoices.colActions")} />
                        </tr>
                      </thead>
                      <tbody>
                        {byNumber.map(([number, lines]) => {
                          const first = lines[0];
                          if (!first) return null;
                          const total = lines.reduce((sum, line) => sum + Number(line.total || 0), 0);
                          const hours = lines.reduce((sum, line) => sum + Number(line.hours || 0), 0);
                          return (
                            <tr key={number}>
                              <td className="inv-num">
                                <a href={`/invoices/${first.ItemId}`} className="inv-link" onClick={goTo(`/invoices/${first.ItemId}`)}>{number}</a>
                                <div className="inv-sub">{formatDate(first.invoiceDate)}</div>
                              </td>
                              {user.isAdmin ? <td className="ds-only-wide">{first.clientName ?? ""}</td> : null}
                              <td className="ds-only-wide">{lines.map((line) => line.projectName ?? "").join(", ")}</td>
                              <td className="inv-num">{formatHours(hours)}</td>
                              <td className="inv-num">{formatMoney(total)}</td>
                              <td><span className={`ds-badge ${statusBadge(first.status)}`}>{first.status}</span></td>
                              <td>
                                <div className="ds-row-actions">
                                  <a href={`/invoices/${first.ItemId}`} className="ds-btn ds-btn-ghost ds-btn-sm" onClick={goTo(`/invoices/${first.ItemId}`)}>{t("invoices.open")}</a>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                      <tfoot>
                        <tr className="inv-total-row">
                          <th scope="row" colSpan={user.isAdmin ? 4 : 3}>{t("invoices.grandTotal")}</th>
                          <td className="inv-num">{formatMoney(grandTotal)}</td>
                          <td colSpan={2} />
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
