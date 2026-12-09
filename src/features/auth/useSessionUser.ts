import { useQuery } from "@tanstack/react-query";
import { useAuth } from "../../app/providers/AuthProvider";
import { blocksClient } from "../../lib/blocks/client";
import { useCurrentUser, userDisplayName } from "../profile/useCurrentUser";

export type AppRole = "admin" | "employee" | "customer";

const ROLE_SLUGS: Record<AppRole, string> = {
  admin: "management",
  employee: "employee",
  customer: "customer"
};

// In a project with companies, IAM comes back with roles grouped by company
// ({"<organization id>": ["team-lead"]}); accept both that and a plain list.
function flattenRoles(raw: unknown): string[] {
  if (!raw) return [];
  if (Array.isArray(raw)) return raw.map((entry) => String(entry).toLowerCase());
  if (typeof raw === "object") {
    const values = Object.values(raw as Record<string, unknown>);
    return values.flatMap((value) => (Array.isArray(value) ? value.map((entry) => String(entry).toLowerCase()) : []));
  }
  return [];
}

export type SessionUser = {
  userId: string;
  name: string;
  initials: string;
  email: string;
  roles: AppRole[];
  organizationId?: string;
  isAdmin: boolean;
  isEmployee: boolean;
  isClient: boolean;
  hasAnyRole: boolean;
  canSeeAgency: boolean;
};

function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean) as string[];
  if (parts.length === 0) return "?";
  const first = parts[0] ?? "";
  if (parts.length === 1) return first.slice(0, 2).toUpperCase();
  const last = parts[parts.length - 1] ?? "";
  return `${first[0] ?? ""}${last[0] ?? ""}`.toUpperCase();
}

export function useSessionUser() {
  const me = useCurrentUser();
  const profile = me.data?.data as Record<string, unknown> | undefined;
  const roles = flattenRoles(profile?.roles);
  const has = (role: AppRole) => roles.includes(ROLE_SLUGS[role]);
  const name = userDisplayName(profile as never) || String(profile?.email ?? "");
  const user: SessionUser = {
    userId: String(profile?.itemId ?? ""),
    name,
    initials: initialsOf(name),
    email: String(profile?.email ?? ""),
    roles: (["admin", "employee", "customer"] as AppRole[]).filter(has),
    organizationId: profile?.organizationId ? String(profile.organizationId) : undefined,
    isAdmin: has("admin"),
    isEmployee: has("employee"),
    isClient: has("customer"),
    hasAnyRole: has("admin") || has("employee") || has("customer"),
    canSeeAgency: has("admin") || has("employee")
  };
  return { ...me, user };
}

export function roleLabel(user: SessionUser): string {
  if (user.isAdmin) return "Admin";
  if (user.isEmployee) return "Team member";
  if (user.isClient) return "Client";
  return "";
}

export type DirectoryPerson = { userId: string; name: string; initials: string };

export function usePeople() {
  const { status } = useAuth();
  return useQuery({
    enabled: status === "authenticated",
    queryFn: async () => {
      const answer = await blocksClient.iam.users.list({ pageNo: 1, pageSize: 200 });
      const rows = (answer?.data ?? []) as Array<Record<string, unknown>>;
      return rows
        .map((row) => {
          const name = [row.firstName, row.lastName].filter(Boolean).join(" ").trim() || String(row.email ?? "");
          return { userId: String(row.itemId ?? ""), name, initials: initialsOf(name) };
        })
        .filter((person) => person.userId && person.name);
    },
    queryKey: ["iam", "users"]
  });
}
