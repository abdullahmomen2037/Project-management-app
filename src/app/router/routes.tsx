import { useCallback, useEffect, useState } from "react";
import { RedirectIfAuthenticated, RequireAuth, RequireRole } from "./guards";
import { CallbackPage } from "../../features/auth/CallbackPage";
import { ErrorPage } from "../../features/auth/ErrorPage";
import { LoginPage } from "../../features/auth/LoginPage";
import { NotFoundPage } from "../../features/auth/NotFoundPage";
import { ProjectsScreen } from "../../features/projects/ProjectsScreen";
import { NotAllowedScreen } from "../../features/auth/NotAllowedScreen";
import { useSessionUser } from "../../features/auth/useSessionUser";
import { LoadingScreen } from "../../shared/ui/LoadingScreen";
import { ClientsScreen } from "../../features/clients/ClientsScreen";
import { ClientFormScreen } from "../../features/clients/ClientFormScreen";
import { ClientDetailScreen } from "../../features/clients/ClientDetailScreen";
import { useClients, clientSlug } from "../../features/clients/useClients";
import { ProjectFormScreen } from "../../features/projects/ProjectFormScreen";
import { ProjectDetailScreen } from "../../features/projects/ProjectDetailScreen";
import { useProjects } from "../../features/projects/useProjects";
import { TimesheetScreen } from "../../features/timesheet/TimesheetScreen";
import { InvoicesScreen } from "../../features/invoices/InvoicesScreen";
import { InvoiceDetailScreen } from "../../features/invoices/InvoiceDetailScreen";
import { useInvoices } from "../../features/invoices/useInvoices";
import { DashboardScreen } from "../../features/dashboard/DashboardScreen";

function useRoute() {
  const [path, setPath] = useState(() => window.location.pathname);
  const [search, setSearch] = useState(() => window.location.search);
  useEffect(() => {
    const onPopState = () => {
      setPath(window.location.pathname);
      setSearch(window.location.search);
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);
  const navigate = useCallback((nextPath: string) => {
    const [nextPathname = "/", queryString = ""] = nextPath.split("?");
    window.history.pushState({}, "", nextPath);
    setPath(nextPathname);
    setSearch(queryString ? `?${queryString}` : "");
  }, []);
  return { path, search, navigate };
}

function Home({ onNavigate }: { onNavigate: (path: string) => void }) {
  const { user, isLoading } = useSessionUser();
  if (isLoading) return <LoadingScreen />;
  if (!user.hasAnyRole) return <NotAllowedScreen onNavigate={onNavigate} />;
  return <ProjectsScreen onNavigate={onNavigate} />;
}

const AGENCY: Array<"admin" | "employee"> = ["admin", "employee"];

function ClientsListRoute({ onNavigate }: { onNavigate: (path: string) => void }) {
  return (
    <RequireAuth currentPath="/clients" onNavigate={onNavigate}>
      <RequireRole anyOf={AGENCY} onNavigate={onNavigate}>
        <ClientsScreen onNavigate={onNavigate} />
      </RequireRole>
    </RequireAuth>
  );
}

function ClientFormRoute({ slug, onNavigate }: { slug?: string; onNavigate: (path: string) => void }) {
  const clients = useClients();
  const editing = slug ? clients.data?.items.find((client) => clientSlug(client.companyName) === slug) : undefined;
  if (slug && clients.isLoading) {
    return (
      <RequireAuth currentPath={slug} onNavigate={onNavigate}>
        <LoadingScreen />
      </RequireAuth>
    );
  }
  if (slug && !editing) {
    return (
      <RequireAuth currentPath={slug} onNavigate={onNavigate}>
        <NotFoundPage onNavigate={onNavigate} />
      </RequireAuth>
    );
  }
  return (
    <RequireAuth currentPath={slug ?? "/clients/new"} onNavigate={onNavigate}>
      <RequireRole anyOf={AGENCY} onNavigate={onNavigate}>
        <ClientFormScreen editing={editing} onNavigate={onNavigate} />
      </RequireRole>
    </RequireAuth>
  );
}

function ClientDetailRoute({
  slug,
  saved,
  onNavigate
}: {
  slug: string;
  saved?: string;
  onNavigate: (path: string) => void;
}) {
  const clients = useClients();
  const client = clients.data?.items.find((entry) => clientSlug(entry.companyName) === slug);
  if (clients.isLoading) {
    return (
      <RequireAuth currentPath={`/clients/${slug}`} onNavigate={onNavigate}>
        <LoadingScreen />
      </RequireAuth>
    );
  }
  if (!client) {
    return (
      <RequireAuth currentPath={`/clients/${slug}`} onNavigate={onNavigate}>
        <NotFoundPage onNavigate={onNavigate} />
      </RequireAuth>
    );
  }
  return (
    <RequireAuth currentPath={`/clients/${slug}`} onNavigate={onNavigate}>
      <RequireRole anyOf={AGENCY} onNavigate={onNavigate}>
        <ClientDetailScreen client={client} saved={Boolean(saved)} onNavigate={onNavigate} />
      </RequireRole>
    </RequireAuth>
  );
}

function ProjectFormRoute({ itemId, onNavigate }: { itemId?: string; onNavigate: (path: string) => void }) {
  const projects = useProjects();
  const editing = itemId ? projects.data?.items.find((project) => project.ItemId === itemId) : undefined;
  const guardPath = itemId ?? "/projects/new";
  if (itemId && projects.isLoading) {
    return (<RequireAuth currentPath={guardPath} onNavigate={onNavigate}><LoadingScreen /></RequireAuth>);
  }
  if (itemId && !editing) {
    return (<RequireAuth currentPath={guardPath} onNavigate={onNavigate}><NotFoundPage onNavigate={onNavigate} /></RequireAuth>);
  }
  return (
    <RequireAuth currentPath={guardPath} onNavigate={onNavigate}>
      <RequireRole anyOf={AGENCY} onNavigate={onNavigate}>
        <ProjectFormScreen editing={editing} onNavigate={onNavigate} />
      </RequireRole>
    </RequireAuth>
  );
}

function ProjectDetailRoute({ itemId, onNavigate }: { itemId: string; onNavigate: (path: string) => void }) {
  const projects = useProjects();
  const project = projects.data?.items.find((entry) => entry.ItemId === itemId);
  if (projects.isLoading) {
    return (<RequireAuth currentPath={`/projects/${itemId}`} onNavigate={onNavigate}><LoadingScreen /></RequireAuth>);
  }
  if (!project) {
    return (<RequireAuth currentPath={itemId} onNavigate={onNavigate}><NotFoundPage onNavigate={onNavigate} /></RequireAuth>);
  }
  return (
    <RequireAuth currentPath={itemId} onNavigate={onNavigate}>
      <RequireRole anyOf={["admin", "employee", "customer"]} onNavigate={onNavigate}>
        <ProjectDetailScreen project={project} onNavigate={onNavigate} />
      </RequireRole>
    </RequireAuth>
  );
}

function InvoicesRoute({ onNavigate }: { onNavigate: (path: string) => void }) {
  return (
    <RequireAuth currentPath="/invoices" onNavigate={onNavigate}>
      <RequireRole anyOf={["admin", "customer"]} onNavigate={onNavigate}>
        <InvoicesScreen onNavigate={onNavigate} />
      </RequireRole>
    </RequireAuth>
  );
}

function InvoiceDetailRoute({ itemId, onNavigate }: { itemId: string; onNavigate: (path: string) => void }) {
  const invoices = useInvoices();
  const all = invoices.data?.items ?? [];
  const target = all.find((line) => line.ItemId === itemId);
  const lines = target ? all.filter((line) => line.number === target.number) : [];
  if (invoices.isLoading) {
    return (<RequireAuth currentPath={itemId} onNavigate={onNavigate}><LoadingScreen /></RequireAuth>);
  }
  if (!target) {
    return (<RequireAuth currentPath={itemId} onNavigate={onNavigate}><NotFoundPage onNavigate={onNavigate} /></RequireAuth>);
  }
  return (
    <RequireAuth currentPath={itemId} onNavigate={onNavigate}>
      <RequireRole anyOf={["admin", "customer"]} onNavigate={onNavigate}>
        <InvoiceDetailScreen lines={lines} onNavigate={onNavigate} />
      </RequireRole>
    </RequireAuth>
  );
}

export function AppRouter() {
  const { path, search, navigate } = useRoute();
  const query = new URLSearchParams(search);

  if (path === "/login/callback") return <CallbackPage onNavigate={navigate} />;

  if (path === "/login" || path === "/sign-in") {
    const returnTo = query.get("returnTo") || undefined;
    return (
      <RedirectIfAuthenticated onNavigate={navigate}>
        <LoginPage returnTo={returnTo} />
      </RedirectIfAuthenticated>
    );
  }

  if (path === "/") {
    return (
      <RequireAuth currentPath={path} onNavigate={navigate}>
        <Home onNavigate={navigate} />
      </RequireAuth>
    );
  }

  if (path === "/projects") {
    return (
      <RequireAuth currentPath={path} onNavigate={navigate}>
        <RequireRole anyOf={["admin", "employee", "customer"]} onNavigate={navigate}>
          <ProjectsScreen onNavigate={navigate} />
        </RequireRole>
      </RequireAuth>
    );
  }

  if (path === "/projects/new") return <ProjectFormRoute onNavigate={navigate} />;

  const projectEditMatch = path.match(/^\/projects\/([^/]+)\/edit$/);
  if (projectEditMatch) return <ProjectFormRoute itemId={decodeURIComponent(projectEditMatch[1] ?? "")} onNavigate={navigate} />;

  const projectMatch = path.match(/^\/projects\/([^/]+)$/);
  if (projectMatch) return <ProjectDetailRoute itemId={decodeURIComponent(projectMatch[1] ?? "")} onNavigate={navigate} />;

  if (path === "/timesheet") {
    return (
      <RequireAuth currentPath={path} onNavigate={navigate}>
        <RequireRole anyOf={AGENCY} onNavigate={navigate}>
          <TimesheetScreen onNavigate={navigate} />
        </RequireRole>
      </RequireAuth>
    );
  }

  if (path === "/dashboard") {
    return (
      <RequireAuth currentPath={path} onNavigate={navigate}>
        <RequireRole anyOf={AGENCY} onNavigate={navigate}>
          <DashboardScreen onNavigate={navigate} />
        </RequireRole>
      </RequireAuth>
    );
  }

  if (path === "/invoices") return <InvoicesRoute onNavigate={navigate} />;

  const invoiceMatch = path.match(/^\/invoices\/([^/]+)$/);
  if (invoiceMatch) return <InvoiceDetailRoute itemId={decodeURIComponent(invoiceMatch[1] ?? "")} onNavigate={navigate} />;

  if (path === "/clients") return <ClientsListRoute onNavigate={navigate} />;
  if (path === "/clients/new") return <ClientFormRoute onNavigate={navigate} />;

  const editMatch = path.match(/^\/clients\/([^/]+)\/edit$/);
  if (editMatch) return <ClientFormRoute slug={decodeURIComponent(editMatch[1] ?? "")} onNavigate={navigate} />;

  const detailMatch = path.match(/^\/clients\/([^/]+)$/);
  if (detailMatch) {
    return (
      <ClientDetailRoute
        slug={decodeURIComponent(detailMatch[1] ?? "")}
        saved={query.get("saved") ?? undefined}
        onNavigate={navigate}
      />
    );
  }

  if (path === "/error") return <ErrorPage onNavigate={navigate} />;

  return <NotFoundPage onNavigate={navigate} />;
}
