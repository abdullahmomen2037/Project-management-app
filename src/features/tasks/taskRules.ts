import type { TaskFields } from "./useTasks";

export type TaskFieldErrors = Partial<Record<"title", string>>;

export function validateTask(fields: TaskFields): TaskFieldErrors {
  const errors: TaskFieldErrors = {};
  if (!fields.title.trim()) errors.title = "tasks.errTitleRequired";
  else if (fields.title.trim().length > 200) errors.title = "tasks.errTitleLong";
  return errors;
}
