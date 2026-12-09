# Plan

Owner-facing build record. One line per item; each Blocks item names the skill `.studio/blocks-usage.md` gave it.

## Shell and access

- [x] App shell: brand, sidebar, header, colour mode (this app's own skill: look kit + ported parts)
- [x] Hosted sign-in page with one Sign in button (blocks-bootstrap scaffold, kept as is)
- [x] Three roles: Management, Team member, Client (blocks-iam-access-control)
- [x] Customer companies: multi-org on, org at sign-up (blocks-iam-organizations)
- [x] Client and project record types with access rules (blocks-data-gateway-configuration)
- [x] Task, comment, time, invoice, notification record types (blocks-data-gateway-configuration)
- [x] Client portal wall: no-role people see the not-allowed page (blocks-iam-access-control + this app)
- [x] Projects list screen wired to real records (this app's own skill: ported ProjectsScreen)
- [x] App words in `app-3d6bcb39` module, English only (blocks-localization-configuration)

## Later steps (Studio gives each when the one before is done)

- [x] T02 Clients list screen (blocks-data-gateway-crud)
- [x] T02 Add client form with validation (blocks-data-gateway-crud)
- [x] T02 Client page: details, projects, invoices (blocks-data-gateway-crud)
- [x] T02 Archive client with confirm (blocks-data-gateway-crud)
- [x] T02 Sidebar Clients hidden from clients (this app)
- [x] T02 Check and build app
- [x] T03 Projects list wired to real records, filters, sort (blocks-data-gateway-crud)
- [x] T03 Add/Edit project form with date rule (blocks-data-gateway-crud)
- [x] T03 Project page: board, hours, invoices (blocks-data-gateway-crud)
- [x] T03 Client sees only own company projects, read only (blocks-data-gateway-crud)
- [x] T04 Four-column board with drag and drop (blocks-data-gateway-crud)
- [x] T04 Add/edit task panel, filters, overdue (blocks-data-gateway-crud)
- [x] T04 Client board read only (blocks-data-gateway-crud)
- [x] T05 Task comment thread, post and delete (blocks-data-gateway-crud)
- [x] T05 Assignment and comment notifications (blocks-data-gateway-crud)
- [x] T05 Real bell: unread count, list, mark read (blocks-data-gateway-crud)
- [x] T06 Start/stop timer, top-bar clock, task total (blocks-data-gateway-crud)
- [x] T06 Add time by hand with date rule (blocks-data-gateway-crud)
- [x] T06 Team members read/edit own time entries (blocks-data-gateway-crud)
- [x] T07 Week view Monday to Sunday, day and project totals (blocks-data-gateway-crud)
- [x] T07 Week arrows, Add time per day, future week refused (blocks-data-gateway-crud)
- [x] T07 Admin views everyone; clients blocked (blocks-data-gateway-crud)
- [x] T08 Invoice list, detail, print view (blocks-data-gateway-crud)
- [x] T08 Create invoice dialog calling the calculator function (blocks-functions)
- [x] T08 Send locks time, Mark as paid, Delete draft (blocks-data-gateway-crud)
- [x] T08 Client sees own invoices, read only (blocks-data-gateway-crud)
- [x] T09 Hours per project, revenue per month, overdue tasks (blocks-data-gateway-crud)
- [x] T09 Month picker; revenue hidden from team members (blocks-data-gateway-crud)
- [x] T09 Dashboard route, sidebar link, clients blocked (blocks-data-gateway-crud)
- [x] T10 Top-bar search over projects, tasks, clients, invoices (blocks-data-gateway-crud)
- [x] T10 Role-scoped search: no invoices for team, own company for client (blocks-data-gateway-crud)
- [x] T10 List filters on Projects, Clients and board (blocks-data-gateway-crud)

## Save Task (T12)

- [x] Fix edit save payload: billable and due date on update (blocks-data-gateway-crud)
- [x] Show "Task saved." and refresh card after save (this app)
- [x] Check and build app

## Invoice creation works (T13)

- [x] Create invoice in the app: amounts and total from hours and rate (blocks-data-gateway-crud)
- [x] Give Management the invoice form's create, edit and delete permission (blocks-iam-access-control)
- [x] Check and build app
