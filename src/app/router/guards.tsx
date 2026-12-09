import { useEffect } from "react";
import type { ReactNode } from "react";
import { useAuth } from "../providers/AuthProvider";
import { LoadingScreen } from "../../shared/ui/LoadingScreen";
import { useSessionUser } from "../../features/auth/useSessionUser";
import { NotAllowedScreen } from "../../features/auth/NotAllowedScreen";

type GuardProps = { children: ReactNode; onNavigate: (path: string) => void };

// currentPath is passed in from router state rather than read live from
// window.location.pathname so a StrictMode double-run never nests returnTo.
export function RequireAuth({ children, currentPath, onNavigate }: GuardProps & { currentPath: string }) {
  const { status } = useAuth();

  useEffect(() => {
    if (status === "unauthenticated") {
      onNavigate(`/login?returnTo=${encodeURIComponent(currentPath)}`);
    }
  }, [currentPath, status, onNavigate]);

  if (status !== "authenticated") return <LoadingScreen />;
  return <>{children}</>;
}

export function RedirectIfAuthenticated({ children, onNavigate }: GuardProps) {
  const { status } = useAuth();

  useEffect(() => {
    if (status === "authenticated") onNavigate("/");
  }, [status, onNavigate]);

  if (status === "loading" || status === "authenticated") return <LoadingScreen />;
  return <>{children}</>;
}

export function RequireRole({ children, anyOf, onNavigate }: GuardProps & { anyOf: Array<"admin" | "employee" | "customer"> }) {
  const { user, isLoading } = useSessionUser();
  if (isLoading) return <LoadingScreen />;
  const allowed = user.hasAnyRole && anyOf.some((role) => user.roles.includes(role));
  if (!allowed) return <NotAllowedScreen onNavigate={onNavigate} />;
  return <>{children}</>;
}
