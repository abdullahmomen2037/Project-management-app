# Blocks usage

Fresh every run. One section per feature this run builds, starting from the plan's "Built with" lines.

## CP-01 Clients (T02)

- **Blocks work**: reads and writes the existing `Client` rows through the Data Gateway (list, insert, update). Access already deployed: read and write for Management and Team member, edit and delete for Management only, so a client (customer role) never sees the agency's client list. The Clients sidebar item is shown only to the agency side (`canSeeAgency`), and the route is guarded by Management/Team member.
- **The plan left out**: nothing new in Blocks; the record type and its access rules from the earlier run are reused as they are. The client page's invoice list is read from `Invoice` (admin-only) and its projects from `Project`.
- **Skills**: blocks-data-gateway-crud (records through `src/lib/blocks/gateway.ts`); this app's own look kit for the not-yet-designed Clients screens (no Client design exists, so they follow `.studio/look.json` and the `ds-*` kit).

## TS-01 Task board (T04)

- **Blocks work**: reads and writes the existing `Task` rows for one project (title, status, assignee, due date, priority, billable, description, boardOrder) through the Data Gateway; a drag/drop calls update with the new status and board order. Access already deployed: read is agency plus a client limited to their own organization, write/edit for Management and Team member, so a client's board is read only and a client can move nothing. The assignee picker reads project people (the Management and Team member roles hold `blocks-iam::iam::users` from T03).
- **The plan left out**: nothing new in Blocks; the record type and its rules are reused. The board lives inside the project page from T03.
- **Skills**: blocks-data-gateway-crud (records through `src/lib/blocks/gateway.ts`); this app's own look kit for the board, which has no separate design.

## TM-01 Time tracking on tasks (T06)

- **Blocks work**: reads and writes the existing `TimeEntry` rows (taskId, projectId, personId, personName, entryDate, minutes, note, billable, invoiceId) through the Data Gateway. A running timer is kept in the browser between Start and Stop; Stop writes one entry. Add time writes a hand-typed entry. Access already deployed: management sees and edits all, a team member reads/writes and edits their own while unbilled, a client sees no entries (only project totals). The billable flag is copied from the task when the entry is saved.
- **The plan left out**: nothing new in Blocks; the record type and its rules are reused. The top-bar clock and task-panel total reuse the existing `useRunningTimer`/`useTaskTime` helpers.
- **Skills**: blocks-data-gateway-crud (records through `src/lib/blocks/gateway.ts`); this app's own look kit.

## TM-02 Weekly timesheets (T07)

- **Blocks work**: reads `TimeEntry` rows for one Monday-to-Sunday week and one person (or everyone for an admin) through the Data Gateway, and adds typed entries; totals per day and per project are computed from those rows. Access: management reads everyone's and edits all; a team member reads their own project time and edits their own (the time-read/time-edit rules fixed in T06). A client never reaches the Timesheet route.
- **The plan left out**: nothing new in Blocks; the TimeEntry type and rules are reused. Time already on an invoice (invoiceId set) is shown greyed out and not editable here (the lock is enforced by T08's invoice flow and the entries' invoice field).
- **Skills**: blocks-data-gateway-crud (records through `src/lib/blocks/gateway.ts`); this app's own look kit.

## OV-01 Dashboard (T09)

- **Blocks work**: reads `TimeEntry` (minutes, entryDate, projectId) for hours per project for the chosen month, `Invoice` (total, invoiceDate, status) for revenue per month over the last 12 months (Admin only), and `Task` (title, status, dueDate, assignee, projectId) for overdue tasks, all through the Data Gateway. Access: management and team members read time and tasks across projects; only management reads invoices, so a team member never sees revenue; a client cannot open the Dashboard. The plan's calculator function cannot be deployed in this environment, so the read-only totals are summed from the same records the screen already reads.
- **The plan left out**: a function for the totals is named but cannot deploy here; the dashboard is a read-only view of records the person may already read, so it draws from them directly and nothing is stored.
- **Skills**: blocks-data-gateway-crud (records through `src/lib/blocks/gateway.ts`); this app's own look kit.

## OV-02 Search and filters (T10)

- **Blocks work**: one search box reads Projects (name/clientName), Tasks (title), Clients (company/contact) and, for Admins only, Invoices (number) through the Data Gateway; each query only returns records the deployed access rules already let that person read, so a client's search over their own company's projects and invoices can never surface another company's records, and a team member never gets invoices. List filters on Projects, Clients and the task board narrow what is shown; Clear filters resets them.
- **The plan left out**: nothing new in Blocks; search is read-only over the existing types and their rules.
- **Skills**: blocks-data-gateway-crud (records through `src/lib/blocks/gateway.ts`); this app's own look kit.

## IN-01 Invoices from billable hours (T13: invoice creation works)

**Blocks work**
- roles: Management may open Invoices and create, edit and delete them; the `blocks-iam::iam::invoices` permission gates the invoice forms' create, edit and delete controls. Team members keep none; a client keeps read-only.
- records: the Invoice record type is written straight from the app by signed-in Management, with each amount and the total worked out from the project's unbilled billable time and the client's hourly rate in the same save, so a total is never typed and a create either lands complete or not at all.
- customer companies: read access stays Custom, so a client sees only their own company's invoices and changes nothing; Management sees all.

**The plan left out**: a separate invoice calculator service (the plan's earlier "calculator" function). The platform here can't build or run functions, so the app itself works out the amounts at save time, which is what the plan now describes anyway. Nothing else.

**Skills**: `blocks-data-gateway-crud` (app-side create/save/batch time-entry locking), `blocks-iam-access-control` (Management permission for invoice create/edit/delete).

**Limit**: a cancel of a half-made invoice would need a delete-and-restore of its time entries; none is needed because only finished records are written and the amount is never left for a later step.
