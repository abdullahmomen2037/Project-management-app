export type SearchRole = "admin" | "employee" | "customer";

export function searchScopes(roles: SearchRole[]): { clients: boolean; invoices: boolean } {
  const isAdmin = roles.includes("admin");
  const isEmployee = roles.includes("employee");
  return { clients: isAdmin || isEmployee, invoices: isAdmin };
}

export function matchesText(value: unknown, term: string): boolean {
  return String(value ?? "").toLowerCase().includes(term.trim().toLowerCase());
}

export function filterByTerm<T>(rows: T[], term: string, fields: (row: T) => unknown): T[] {
  return rows.filter((row) => matchesText(fields(row), term));
}
