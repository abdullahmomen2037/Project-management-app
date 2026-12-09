# Plan 4 · Invoice creation works

Creating an invoice now goes through: the app works out each line amount and the total from the tracked hours and the client's hourly rate as the invoice is saved, instead of relying on a separate calculator. Before: **Create invoice** stopped with 'the invoice calculator isn't available on this environment'; now the invoice opens as a Draft with its amounts and total filled in.

**What this plan does**
- Changes IN-01 Invoices from billable hours

**Built with (Blocks)**: what the plan says each feature uses and why. `.studio/blocks-usage.md` starts from these lines: keep each, and add what a feature needs that they miss.
- IN-01 Invoices from billable hours
  - records: Keeps each invoice with its lines, hours and status, and works out each line amount and the total from the hours and rate when the invoice is saved, so a user can never type or fake a total.
  - roles: Keeps invoices and revenue away from team members and other clients.
  - customer companies: Shows a client only their own company's invoices.

**Build steps**
- [ ] **T13 Invoice creation works** — Covers IN-01 (Invoices from billable hours). Done when The app does what the owner asked: Invoices can't be created yet: the invoice calculator isn't available on this environment.
this error show when try to create invoice

Build now: T13

## The project

This app is one of 1 in this project; they share sign-in, roles, record types (Data schemas), files and translations.

Reuse these record types; never create a second one under a similar name, and never change one another app keeps (push only the schemas this plan owns):
- Client (kept by this app): companyName, contactName, contactEmail, defaultHourlyRate, status, notes
- Comment (kept by this app): text, taskId, projectId, authorId, authorName
- Invoice (kept by this app): number, clientId, clientName, projectId, projectName, hours, amount, total, rate, invoiceDate and 2 more
- Notification (kept by this app): recipientId, actorName, text, taskId, projectId, isRead
- Project (kept by this app): name, clientId, clientName, status, startDate, dueDate, leadId, leadName, description
- Task (kept by this app): title, projectId, status, assigneeId, assigneeName, dueDate, priority, billable, description, boardOrder
- TimeEntry (kept by this app): taskId, projectId, personId, personName, entryDate, minutes, note, billable, invoiceId
