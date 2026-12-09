import type { ClientFields, ClientRecord } from "./useClients";

export type ClientFieldErrors = Partial<Record<"companyName" | "contactName" | "contactEmail" | "defaultHourlyRate", string>>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateClient(fields: ClientFields, rateText: string): ClientFieldErrors {
  const errors: ClientFieldErrors = {};
  if (!fields.companyName.trim()) errors.companyName = "clients.errCompanyRequired";
  else if (fields.companyName.trim().length > 120) errors.companyName = "clients.errCompanyLong";
  if (!fields.contactName.trim()) errors.contactName = "clients.errContactRequired";
  if (!fields.contactEmail.trim()) errors.contactEmail = "clients.errEmailRequired";
  else if (!EMAIL_PATTERN.test(fields.contactEmail.trim())) errors.contactEmail = "clients.errEmailInvalid";
  const rate = Number(rateText);
  if (rateText.trim() === "" || Number.isNaN(rate)) errors.defaultHourlyRate = "clients.errRateRequired";
  else if (rate < 0 || rate > 1000) errors.defaultHourlyRate = "clients.errRateRange";
  return errors;
}

export function normalizeClientName(name: string): string {
  return name.trim().toLowerCase();
}

export function isDuplicateClientName(name: string, existing: ClientRecord[]): boolean {
  return existing.some(
    (client) => normalizeClientName(client.companyName) === normalizeClientName(name) && client.status !== "Archived"
  );
}

export type AgencyRole = "admin" | "employee" | "customer";

export function canSeeClients(roles: AgencyRole[]): boolean {
  return roles.includes("admin") || roles.includes("employee");
}

export function canAddClients(roles: AgencyRole[]): boolean {
  return roles.includes("admin") || roles.includes("employee");
}

export function canEditClients(roles: AgencyRole[]): boolean {
  return roles.includes("admin");
}
