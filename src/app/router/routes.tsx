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

export function AppRouter() {
  const { path, search, navigate } = useRoute();

  if (path === "/login/callback") return <CallbackPage onNavigate={navigate} />;

  if (path === "/login" || path === "/sign-in") {
    const returnTo = new URLSearchParams(search).get("returnTo") || undefined;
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
          <ProjectsScreen activePath={path} onNavigate={navigate} />
        </RequireRole>
      </RequireAuth>
    );
  }

  if (path === "/error") return <ErrorPage onNavigate={navigate} />;

  return <NotFoundPage onNavigate={navigate} />;
}
