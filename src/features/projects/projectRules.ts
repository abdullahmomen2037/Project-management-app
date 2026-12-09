import type { ProjectFields } from "./useProjects";

export type ProjectFieldErrors = Partial<Record<"name" | "clientId" | "dueDate", string>>;

export function validateProject(fields: ProjectFields): ProjectFieldErrors {
  const errors: ProjectFieldErrors = {};
  if (!fields.name.trim()) errors.name = "projects.errNameRequired";
  else if (fields.name.trim().length > 120) errors.name = "projects.errNameLong";
  if (!fields.clientId) errors.clientId = "projects.errClientRequired";
  if (fields.startDate && fields.dueDate && fields.dueDate < fields.startDate) {
    errors.dueDate = "projects.errDateOrder";
  }
  return errors;
}
