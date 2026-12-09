import { blocksClient } from "./client";

// The SDK's collection.list() only selects declared fields, and one schema's
// query name does not always naively pluralize (TimeEntry -> getTimeEntrys),
// so the runtime queries below name the query and mutation explicitly and ask
// the gateway for the system fields we need (ItemId, CreatedBy, CreatedDate).
// Passing the schema name keeps the gateway's own field mapping in charge of
// what gets read and written.

export type RecordAnswer<T> = { items: T[]; totalCount: number };

type GatewayAnswer = {
  data?: Record<string, unknown>;
  errors?: unknown;
  message?: string | null;
};

export function queryError(answer: GatewayAnswer | undefined): string | undefined {
  if (!answer) return "The server did not answer.";
  const errors = answer.errors;
  if (Array.isArray(errors) && errors.length > 0) {
    const first = errors[0];
    if (first && typeof first === "object") {
      const record = first as Record<string, unknown>;
      return String(record.message ?? record.detail ?? JSON.stringify(record));
    }
    return String(first);
  }
  if (errors && typeof errors === "object") {
    const values = Object.values(errors as Record<string, unknown>);
    if (values.length > 0) return String(values[0]);
  }
  if (typeof errors === "string" && errors.trim()) return errors;
  return undefined;
}

function readList<T>(answer: GatewayAnswer, field: string): RecordAnswer<T> {
  const holder = (answer.data ?? {}) as Record<string, unknown>;
  const block = holder[field] as { items?: T[]; totalCount?: number } | undefined;
  return { items: block?.items ?? [], totalCount: block?.totalCount ?? block?.items?.length ?? 0 };
}

export type SchemaRef = { schemaName: string; queryName: string };

export async function findRecords<T = Record<string, unknown>>(
  schema: SchemaRef,
  fields: string[],
  options: { filter?: Record<string, unknown>; pageNo?: number; pageSize?: number; sort?: Record<string, unknown> } = {}
): Promise<RecordAnswer<T>> {
  const field = `get${schema.queryName}`;
  const selection = Array.from(new Set(["ItemId", "CreatedBy", "CreatedDate", ...fields])).join("\n      ");
  const query = `query ${field}($input: DynamicQueryInput) {
  ${field}(input: $input) {
    items {
      ${selection}
    }
    totalCount
  }
}`;
  const input: Record<string, unknown> = {
    filter: options.filter ? JSON.stringify(options.filter) : undefined,
    pageNo: options.pageNo ?? 1,
    pageSize: options.pageSize ?? 200
  };
  if (options.sort) input.sort = JSON.stringify(options.sort);
  const answer = (await blocksClient.data.graphql({ operationName: field, query, variables: { input } })) as GatewayAnswer;
  const error = queryError(answer);
  if (error) throw new Error(error);
  return readList<T>(answer, field);
}

export async function findOne<T = Record<string, unknown>>(schema: SchemaRef, fields: string[], itemId: string): Promise<T | undefined> {
  const answer = await findRecords<T>(schema, fields, { filter: { ItemId: itemId }, pageSize: 1 });
  return answer.items[0];
}

export type MutationResult = { acknowledged: boolean; itemId?: string; message?: string };

export async function insertRecord(schema: SchemaRef, payload: Record<string, unknown>): Promise<MutationResult> {
  const field = `insert${schema.schemaName}`;
  const query = `mutation ${field}($input: ${schema.schemaName}InsertInput!) { ${field}(input: $input) { acknowledged itemId message totalImpactedData } }`;
  const answer = (await blocksClient.data.graphql({ operationName: field, query, variables: { input: payload } })) as GatewayAnswer;
  const error = queryError(answer);
  if (error) throw new Error(error);
  const holder = (answer.data ?? {}) as Record<string, unknown>;
  const result = holder[field] as MutationResult | undefined;
  if (!result) throw new Error("The record was not saved.");
  if (result.acknowledged === false) throw new Error(result.message || "The record was not saved.");
  if (!result.itemId) throw new Error(result.message || "The record was not saved.");
  return result;
}

export async function patchRecord(schema: SchemaRef, itemId: string, payload: Record<string, unknown>): Promise<MutationResult> {
  const field = `update${schema.schemaName}`;
  const query = `mutation ${field}($filter: String, $input: ${schema.schemaName}UpdateInput!) { ${field}(filter: $filter, input: $input) { acknowledged itemId message totalImpactedData } }`;
  const answer = (await blocksClient.data.graphql({
    operationName: field,
    query,
    variables: { filter: JSON.stringify({ ItemId: itemId }), input: payload }
  })) as GatewayAnswer;
  const error = queryError(answer);
  if (error) throw new Error(error);
  const holder = (answer.data ?? {}) as Record<string, unknown>;
  const result = holder[field] as MutationResult | undefined;
  if (result && result.acknowledged === false) throw new Error(result.message || "The record was not saved.");
  return result ?? { acknowledged: true };
}

export async function removeRecord(schema: SchemaRef, itemId: string): Promise<void> {
  const field = `delete${schema.schemaName}`;
  const query = `mutation ${field}($filter: String, $input: ${schema.schemaName}DeleteInput!) { ${field}(filter: $filter, input: $input) { acknowledged itemId message totalImpactedData } }`;
  const answer = (await blocksClient.data.graphql({
    operationName: field,
    query,
    variables: { filter: JSON.stringify({ ItemId: itemId }), input: { isHardDelete: false } }
  })) as GatewayAnswer;
  const error = queryError(answer);
  if (error) throw new Error(error);
  const holder = (answer.data ?? {}) as Record<string, unknown>;
  const result = holder[field] as MutationResult | undefined;
  if (result && result.acknowledged === false) throw new Error(result.message || "The record was not removed.");
}

export function fullIsoDate(value: string): string {
  return new Date(`${value}T00:00:00.000Z`).toISOString();
}

export const SCHEMAS = {
  Client: { schemaName: "Client", queryName: "Clients" },
  Project: { schemaName: "Project", queryName: "Projects" },
  Task: { schemaName: "Task", queryName: "Tasks" },
  Comment: { schemaName: "Comment", queryName: "Comments" },
  TimeEntry: { schemaName: "TimeEntry", queryName: "TimeEntrys" },
  Invoice: { schemaName: "Invoice", queryName: "Invoices" },
  Notification: { schemaName: "Notification", queryName: "Notifications" }
} as const;
