import { useState } from "react";
import type { MouseEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import { useT } from "../../lib/i18n/LocalizationProvider";
import { useAuth } from "../../app/providers/AuthProvider";
import { findRecords, SCHEMAS } from "../../lib/blocks/gateway";

export function GlobalSearch({ onNavigate }: { onNavigate?: (path: string) => void }) {
  const { t } = useT();
  const { status } = useAuth();
  const [term, setTerm] = useState("");
  const query = term.trim().toLowerCase();

  const results = useQuery({
    enabled: status === "authenticated" && query.length >= 2,
    queryFn: async () => {
      const [projects, tasks, clients] = await Promise.all([
        findRecords<Record<string, unknown>>(SCHEMAS.Project, ["name", "clientName", "status"], { pageSize: 200 }),
        findRecords<Record<string, unknown>>(SCHEMAS.Task, ["title", "projectId", "status"], { pageSize: 200 }),
        findRecords<Record<string, unknown>>(SCHEMAS.Client, ["companyName", "contactName"], { pageSize: 200 })
      ]);
      const contains = (value: unknown) => String(value ?? "").toLowerCase().includes(query);
      return {
        projects: projects.items.filter((row) => contains(row.name)).slice(0, 5).map((row) => ({ id: String(row.ItemId), title: String(row.name), sub: String(row.clientName ?? "") })),
        tasks: tasks.items.filter((row) => contains(row.title)).slice(0, 5).map((row) => ({ id: String(row.projectId), title: String(row.title), sub: String(row.status ?? "") })),
        clients: clients.items.filter((row) => contains(row.companyName) || contains(row.contactName)).slice(0, 5).map((row) => ({ id: String(row.companyName), title: String(row.companyName), sub: String(row.contactName ?? "") }))
      };
    },
    queryKey: ["search", query]
  });

  const go = (path: string) => (event: MouseEvent) => {
    if (!onNavigate) return;
    event.preventDefault();
    onNavigate(path);
  };

  const data = results.data;
  const hasAny = data ? data.projects.length + data.tasks.length + data.clients.length > 0 : false;

  return (
    <details className="ds-menu tt-search ds-only-wide">
      <summary className="ds-input ds-input-sm" aria-label="Search" style={{ listStyle: "none", cursor: "text", display: "flex", alignItems: "center", color: "hsl(var(--muted-foreground))" }}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" width="16" height="16" style={{ marginRight: "8px" }}>
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
        {" "}
        <span>{t("nav.projects")}, tasks, clients</span>
      </summary>
      <div className="ds-menu-list" style={{ width: "420px" }}>
        <div style={{ padding: "calc(8px * var(--space-scale, 1)) calc(12px * var(--space-scale, 1))" }}>
          <input className="ds-input ds-input-sm" type="search" value={term} onChange={(event) => setTerm(event.target.value)} placeholder="Search projects, tasks, clients" aria-label="Search projects, tasks, clients" />
        </div>
        {query.length >= 2 && !hasAny && results.isSuccess ? (
          <div style={{ padding: "8px 12px" }} className="ds-muted">Nothing matched. Try fewer words.</div>
        ) : null}
        {data && data.projects.length > 0 ? (
          <>
            <div className="ds-label-caps" style={{ padding: "calc(8px * var(--space-scale, 1)) calc(12px * var(--space-scale, 1)) 4px" }}>Projects</div>
            {data.projects.map((item) => (
              <a key={item.id} href={`/projects/${item.id}`} onClick={go(`/projects/${item.id}`)}>
                <b>{item.title}</b> {" "}<span className="ds-muted" style={{ fontSize: "12px" }}>{item.sub}</span>
              </a>
            ))}
          </>
        ) : null}
        {data && data.tasks.length > 0 ? (
          <>
            <div className="ds-label-caps" style={{ padding: "calc(8px * var(--space-scale, 1)) calc(12px * var(--space-scale, 1)) 4px" }}>Tasks</div>
            {data.tasks.map((item, index) => (
              <a key={`${item.id}-${index}`} href={`/projects/${item.id}`} onClick={go(`/projects/${item.id}`)}>
                <b>{item.title}</b> {" "}<span className="ds-muted" style={{ fontSize: "12px" }}>{item.sub}</span>
              </a>
            ))}
          </>
        ) : null}
        {data && data.clients.length > 0 ? (
          <>
            <div className="ds-label-caps" style={{ padding: "calc(8px * var(--space-scale, 1)) calc(12px * var(--space-scale, 1)) 4px" }}>Clients</div>
            {data.clients.map((item) => (
              <a key={item.id} href={`/clients/${encodeURIComponent(item.title)}`} onClick={go(`/clients/${encodeURIComponent(item.title)}`)}>
                <b>{item.title}</b> {" "}<span className="ds-muted" style={{ fontSize: "12px" }}>{item.sub}</span>
              </a>
            ))}
          </>
        ) : null}
      </div>
    </details>
  );
}
