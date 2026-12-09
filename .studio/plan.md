# Plan 2 · Sign out ends the session

Signing out now ends the session at once and takes people back to the hosted sign-in page. Old addresses and the back button show the sign-in page, not app screens.

**What this plan does**
- Changes AC-01 Sign in and roles

**Built with (Blocks)**: what the plan says each feature uses and why. `.studio/blocks-usage.md` starts from these lines: keep each, and add what a feature needs that they miss.
- AC-01 Sign in and roles
  - sign-in: Signs people in on the hosted page and sends them back to the app.
  - roles: Keeps the agency side and the client portal apart.
  - customer companies: Each client company holds its own people and its own records.

**Build steps**
- [ ] **T11 Sign out ends the session** — Covers AC-01 (Sign in and roles). Done when The app does what the owner asked: signout not working properly

Build now: T11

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
