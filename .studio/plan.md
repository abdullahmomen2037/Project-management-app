# Plan 3 · Save Task Not working

Saving an edited task now sticks. The panel has one **Save task** button for new tasks and edits, it shows 'Task saved.', closes, and the card already shows the new title, assignee, due date, priority and billable flag without a reload. Reopening the card shows the same values, and clearing the title is refused with 'Title is required.'

**What this plan does**
- Changes TS-01 Task board

**Built with (Blocks)**: what the plan says each feature uses and why. `.studio/blocks-usage.md` starts from these lines: keep each, and add what a feature needs that they miss.
- TS-01 Task board
  - records: Keeps each task with its column, assignee, due date and priority.
  - roles: Makes the client's board read only.

**Build steps**
- [ ] **T12 Save Task Not working** — Covers TS-01 (Task board). Done when The app does what the owner asked: Save Task Not working

Build now: T12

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
