// Creates an invoice from a project's unbilled billable time, at the client's
// default hourly rate. Amounts are computed here, never typed in the browser.

const GATEWAY_PATH = "/data/v4/gateway";

async function gql(ctx, query, variables) {
  const token = await ctx.blocks.getAccessToken();
  const base = ctx.env.BLOCKS_API_URL;
  if (!base) throw new Error("BLOCKS_API_URL is not set");
  const answer = await fetch(`${base}${GATEWAY_PATH}`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${token}`,
      "x-blocks-key": ctx.context.tenantId
    },
    body: JSON.stringify({ operationName: undefined, query, variables })
  });
  const json = await answer.json();
  if (json.errors && json.errors.length) {
    throw new Error("gateway: " + JSON.stringify(json.errors));
  }
  return json.data;
}

function selectQuery(name, fields) {
  const selection = ["ItemId", ...fields].join("\n      ");
  return `query ${name}($input: DynamicQueryInput) {
  ${name}(input: $input) { items { ${selection} } totalCount }
}`;
}

async function insert(ctx, schemaName, payload) {
  const field = `insert${schemaName}`;
  const query = `mutation ${field}($input: ${schemaName}InsertInput!) { ${field}(input: $input) { acknowledged itemId message } }`;
  const data = await gql(ctx, query, { input: payload });
  const result = data[field];
  if (!result || result.acknowledged === false || !result.itemId) {
    throw new Error(result?.message || "insert not acknowledged");
  }
  return result.itemId;
}

async function updateEntries(ctx, ids, invoiceId) {
  if (ids.length === 0) return;
  const field = "updateTimeEntry";
  const query = `mutation ${field}($filter: String, $input: TimeEntryUpdateInput!) { ${field}(filter: $filter, input: $input) { acknowledged totalImpactedData } }`;
  for (const id of ids) {
    const data = await gql(ctx, query, {
      filter: JSON.stringify({ ItemId: id }),
      input: { invoiceId }
    });
    if (!data[field] || data[field].acknowledged === false) {
      throw new Error("could not lock time entry " + id);
    }
  }
}

export default async function handler(input, ctx) {
  const body = input.body ?? input;
  const projectId = body.projectId;
  const clientId = body.clientId;
  const clientName = body.clientName ?? "";
  const projectName = body.projectName ?? "";
  const invoiceDate = body.invoiceDate;
  const dueDate = body.dueDate;
  const rate = Number(body.rate ?? 0);
  if (!projectId || !clientId || !invoiceDate) {
    return { statusCode: 400, body: { error: "projectId, clientId and invoiceDate are required" } };
  }
  if (dueDate && dueDate < invoiceDate) {
    return { statusCode: 400, body: { error: "due before invoice date" } };
  }

  const entries = await gql(
    ctx,
    selectQuery("getTimeEntrys", ["taskId", "projectId", "minutes", "billable", "invoiceId"]),
    { input: { filter: JSON.stringify({ projectId, billable: "Yes" }), pageNo: 1, pageSize: 1000 } }
  );
  const unbilled = (entries.getTimeEntrys?.items ?? []).filter((row) => !row.invoiceId);
  const totalMinutes = unbilled.reduce((sum, row) => sum + Number(row.minutes || 0), 0);
  if (totalMinutes <= 0) {
    return { statusCode: 200, body: { error: "no-unbilled-hours" } };
  }
  const hours = totalMinutes / 60;
  const amount = Math.round(hours * rate * 100) / 100;

  const existing = await gql(
    ctx,
    selectQuery("getInvoices", ["number"]),
    { input: { pageNo: 1, pageSize: 1, sort: JSON.stringify({ number: -1 }) } }
  );
  const year = String(invoiceDate).slice(0, 4);
  const lastNumber = existing.getInvoices?.items?.[0]?.number ?? "";
  const lastSeq = Number(String(lastNumber).split("-")[1] || 0);
  const number = `${year}-${String(lastSeq + 1).padStart(3, "0")}`;

  const invoiceId = await insert(ctx, "Invoice", {
    number,
    clientId,
    clientName,
    projectId,
    projectName,
    hours,
    amount,
    total: amount,
    rate,
    invoiceDate: new Date(invoiceDate).toISOString(),
    dueDate: dueDate ? new Date(dueDate).toISOString() : null,
    status: "Draft"
  });

  await updateEntries(ctx, unbilled.map((row) => row.ItemId), invoiceId);

  return { statusCode: 200, body: { invoiceId, number, hours, amount, total: amount, rate } };
}
