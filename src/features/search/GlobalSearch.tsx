import { useState } from "react";
import type { MouseEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import { useT } from "../../lib/i18n/LocalizationProvider";
import { useAuth } from "../../app/providers/AuthProvider";
import { useSessionUser } from "../auth/useSessionUser";
import { findRecords, SCHEMAS } from "../../lib/blocks/gateway";
import { searchScopes, filterByTerm } from "./searchRules";

type Result = { id: string; title: string; sub: string; path: string };

function makeClientSlug(name: string): string {
  return name.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

export function GlobalSearch({ onNavigate }: { onNavigate?: (path: string) => void }) {
  const { t } = useT();
  const { status } = useAuth();
  const { user } = useSessionUser();
  const [term, setTerm] = useState("");
  const query = term.trim().toLowerCase();

  const scopes = searchScopes(user.roles);
  const canSearchClients = scopes.clients;
  const canSearchInvoices = scopes.invoices;

  const results = useQuery({
    enabled: status === "authenticated" && query.length >= 2,
    queryFn: async () => {
      const [projects, tasks, clients, invoices] = await Promise.all([
        findRecords<Record<string, unknown>>(SCHEMAS.Project, ["name", "clientName", "status"], { pageSize: 200 }),
        findRecords<Record<string, unknown>>(SCHEMAS.Task, ["title", "projectId", "status"], { pageSize: 200 }),
        canSearchClients
          ? findRecords<Record<string, unknown>>(SCHEMAS.Client, ["companyName", "contactName"], { pageSize: 200 })
          : Promise.resolve({ items: [], totalCount: 0 }),
        canSearchInvoices
          ? findRecords<Record<string, unknown>>(SCHEMAS.Invoice, ["number", "status"], { pageSize: 200 })
          : Promise.resolve({ items: [], totalCount: 0 })
      ]);
      const projectResults: Result[] = filterByTerm(projects.items, query, (row) => row.name)
        .slice(0, 5)
        .map((row) => ({ id: String(row.ItemId), title: String(row.name), sub: String(row.clientName ?? ""), path: `/projects/${String(row.ItemId)}` }));
      const taskResults: Result[] = filterByTerm(tasks.items, query, (row) => row.title)
        .slice(0, 5)
        .map((row) => ({ id: String(row.ItemId), title: String(row.title), sub: String(row.status ?? ""), path: `/projects/${String(row.projectId)}` }));
      const clientResults: Result[] = clients.items
        .filter((row) => filterByTerm([row], query, (r) => `${r.companyName} ${r.contactName}`).length > 0)
        .slice(0, 5)
        .map((row) => ({ id: String(row.ItemId), title: String(row.companyName), sub: String(row.contactName ?? ""), path: `/clients/${makeClientSlug(String(row.companyName))}` }));
      const invoiceResults: Result[] = filterByTerm(invoices.items, query, (row) => row.number)
        .slice(0, 5)
        .map((row) => ({ id: String(row.ItemId), title: String(row.number), sub: String(row.status ?? ""), path: `/invoices/${String(row.ItemId)}` }));
      return { projects: projectResults, tasks: taskResults, clients: clientResults, invoices: invoiceResults };
    },
    queryKey: ["search", query, canSearchClients, canSearchInvoices]
  });

  const go = (path: string) => (event: MouseEvent) => {
    if (!onNavigate) return;
    event.preventDefault();
    onNavigate(path);
  };

  const data = results.data;
  const hasAny = data
    ? data.projects.length + data.tasks.length + data.clients.length + data.invoices.length > 0
    : false;
  const placeholder = canSearchInvoices ? t("search.placeholderAdmin") : t("search.placeholder");

  function group(label: string, items: Result[]) {
    if (items.length === 0) return null;
    return (
      <>
        <div className="ds-label-caps" style={{ padding: "calc(8px * var(--space-scale, 1)) calc(12px * var(--space-scale, 1)) 4px" }}>{label}</div>
        {items.map((item) => (
          <a key={`${label}-${item.id}`} href={item.path} onClick={go(item.path)}>
            <b>{item.title}</b> {" "}<span className="ds-muted" style={{ fontSize: "12px" }}>{item.sub}</span>
          </a>
        ))}
      </>
    );
  }

  return (
    <details className="ds-menu tt-search ds-only-wide">
      <summary className="ds-input ds-input-sm" aria-label={t("search.label")} style={{ listStyle: "none", cursor: "text", display: "flex", alignItems: "center", color: "hsl(var(--muted-foreground))" }}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" width="16" height="16" style={{ marginRight: "8px" }}>
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
        {" "}
        <span>{placeholder}</span>
      </summary>
      <div className="ds-menu-list" style={{ width: "420px" }}>
        <div style={{ padding: "calc(8px * var(--space-scale, 1)) calc(12px * var(--space-scale, 1))" }}>
          <input className="ds-input ds-input-sm" type="search" value={term} onChange={(event) => setTerm(event.target.value)} placeholder={placeholder} aria-label={t("search.label")} autoFocus />
        </div>
        {query.length >= 2 && !hasAny && results.isSuccess ? (
          <div style={{ padding: "8px 12px" }} className="ds-muted">{t("search.noMatches")}</div>
        ) : null}
        {data ? group(t("nav.projects"), data.projects) : null}
        {data ? group(t("search.tasks"), data.tasks) : null}
        {data ? group(t("nav.clients"), data.clients) : null}
        {data ? group(t("nav.invoices"), data.invoices) : null}
      </div>
    </details>
  );
}
