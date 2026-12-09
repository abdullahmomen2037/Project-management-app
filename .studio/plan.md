# Plan 1 · First version

The agency gets one place for client work: clients and projects, a four-column task board, tracked time, and invoices built from billable hours. Clients sign in to a portal showing only their own company's projects and invoices.

**The plan as its people wrote it**: build what it says, as it says it.

## What changes

- **Projects**: every client and project in one list, with status, dates and the project lead.
- **Clients**: each client company with its contact and hourly rate, which sets what invoices charge.
- **Board**: a project's tasks in four columns, moved by drag and drop, each with an assignee, due date and priority.
- **Task panel**: the task's details and its comment thread, where the agency and the client talk it through.
- **Timer and Add time**: time on a task, either running clock or typed by hand.
- **Timesheet**: one Monday to Sunday week of a person's time, with totals per day and per project.
- **Invoices**: built from billable hours at the client's rate, printed as a PDF, marked Sent and Paid.
- **Dashboard**: hours per project, revenue per month and overdue tasks.
- **Search**: one box over projects, tasks, clients and invoices, plus filters on each list.
- **Notifications**: the bell that tells a designer a task is theirs or a comment has landed.

## How it works

### An admin

1. Signs in and lands on **Projects**.
2. Adds a client with its **Company name**, **Contact email** and **Default hourly rate**.
3. Adds a project for that client and opens its board.
4. Adds tasks to **Backlog** and drags cards across **Backlog**, **In progress**, **Review** and **Done**.
5. Sets an **Assignee** and a **Due date** on a task; the assignee gets a notification.
6. Opens **Timesheet** and checks a designer's week before invoicing.
7. Opens the project, taps **Create invoice**, and gets a total worked out from the hours at the client's rate.
8. Taps **Send** to lock the hours, and **Print** to give the client a PDF.
9. Taps **Mark as paid** when the money arrives, then reads the month on **Dashboard**.

### A team member

1. Signs in, lands on **Projects**, and searches or filters to find the job.
2. Opens the board and drags a card to **In progress**.
3. Taps **Start timer** on the task, and **Stop** when the work is done.
4. Reads the comment on the task and replies with **Post**.
5. Opens **Timesheet** to check the week adds up.
6. Sees hours and overdue tasks on **Dashboard**, with no revenue.

### A client

1. Signs in and sees only their own company's projects.
2. Opens a project and watches its board, read only.
3. Opens a task and adds a comment to answer the agency.
4. Opens **Invoices** to see each invoice with its total and whether it is paid.
5. Gets a notification when a comment is added to a task or one of their tasks is finished.

## What Studio assumed

- Amounts are in US dollars.
- Clients comment on tasks of their own projects; everything else in the portal is read only.
- An invoice uses the client's default hourly rate, one rate for every line.
- The PDF is what the browser prints from the invoice page; the app makes no file of its own.
- Invoices are emailed by hand, not from the app.
- Priority is Low, Medium, High or Urgent, and starts at Medium.
- A new task is billable unless someone unticks **Billable**.
- The client portal has no dashboard.

**What it must do**: each is checked when it is built.
- CP-01 AC1: When an Admin taps **Save client** with **Company name** empty, they see 'Company name is required.' and no client is added.
- CP-01 AC2: When an Admin adds a client called Acme Studio and adds a second one with the same name, they see 'A client called that already exists.'
- CP-01 AC3: When a Client opens the app, the **Clients** item is not in their sidebar.
- CP-02 AC1: When a team member taps **Save project** with a **Due date** earlier than **Start date**, they see 'The due date cannot be before the start date.'
- CP-02 AC2: When a Client signs in and opens **Projects**, they see only projects of their own client company.
- CP-02 AC3: When a team member opens a project page, they see the task board, the hours tracked and the invoice list on one page.
- TS-01 AC1: When a team member drags a card from **Backlog** to **In progress** and drops it, the card stays there and reads **In progress** after a reload.
- TS-01 AC2: When a Client opens a task card, they can move no card and see no **Delete task** button.
- TS-02 AC1: When a team member taps **Save** on a comment with empty text, they see 'Write something before saving.'
- TS-02 AC2: When a client and a team member both comment on the same task, both comments appear in order, oldest first.
- TM-01 AC1: When a team member taps **Start timer** on a task and taps **Stop** after 25 minutes, a time entry of 0:25 appears on that task.
- TM-01 AC2: When a team member opens a task and taps **Start timer** while another timer runs, they see 'You have a timer running on Landing page.' and the second one does not start.
- TM-02 AC1: When a team member opens **Timesheet**, they see Monday to Sunday of this week with a total per day and a total per project.
- TM-02 AC2: When a team member taps the arrow to a future week and taps **Add time**, they see 'You cannot enter time in the future.'
- IN-01 AC1: When an Admin taps **Create invoice** on a project with no unbilled hours, they see 'There are no unbilled hours on this project.'
- IN-01 AC2: When an Admin taps **Print** on an invoice, the printed page shows the agency name, the client, the invoice number, each project line with hours and amount, and the total.
- IN-01 AC3: When a Client opens **Invoices**, they see only their own company's invoices, with no **Create invoice** button and no other client's amounts.
- OV-01 AC1: When an Admin opens **Dashboard**, they see hours per project, revenue per month and overdue tasks, each worked out from current records.
- OV-01 AC2: When a team member opens **Dashboard**, they see no revenue figure at all.
- OV-02 AC1: When a team member types 'logo' in the search box, they get projects, tasks and clients whose name or title contains it, and no invoices.
- OV-02 AC2: When a Client opens **Search** and types a project name of another client, they get no results.
- NT-01 AC1: When a team member assigns a task to another designer, that designer's bell shows 1 unread and the list names the task.
- NT-01 AC2: When a team member comments on a task they are not assigned to and do not lead, they get no notification for it.

**What this plan does**
- Adds CP-01 Clients
- Adds CP-02 Projects
- Adds TS-01 Task board
- Adds TS-02 Task comments
- Adds TM-01 Time tracking on tasks
- Adds TM-02 Weekly timesheets
- Adds IN-01 Invoices from billable hours
- Adds OV-01 Dashboard
- Adds OV-02 Search and filters
- Adds NT-01 Assignment and comment notifications

**Built with (Blocks)**: what the plan says each feature uses and why. `.studio/blocks-usage.md` starts from these lines: keep each, and add what a feature needs that they miss.
- CP-01 Clients
  - records: Keeps each client company with its contact and hourly rate.
  - roles: Stops clients reaching the agency's client list.
  - customer companies: Each client is a company whose own people sign in with the Client role.
- CP-02 Projects
  - records: Keeps each project with its client, dates and status.
  - customer companies: Shows a client only their own company's projects.
  - roles: Keeps removal with Admins and the portal read only.
- TS-01 Task board
  - records: Keeps each task with its column, assignee, due date and priority.
  - roles: Makes the client's board read only.
- TS-02 Task comments
  - records: Keeps each comment with its task and author.
  - in-app notifications: Tells the assignee and the project lead when a comment is added.
- TM-01 Time tracking on tasks
  - records: Keeps every time entry with its task, person, date and minutes.
  - roles: Keeps team members to their own entries.
- TM-02 Weekly timesheets
  - records: Reads and writes time entries by week and person.
  - roles: Keeps everyone to their own timesheet unless they are an Admin.
- IN-01 Invoices from billable hours
  - records: Keeps each invoice with its lines, hours and status.
  - functions: Works out each amount from the hours and rate so a user can never type or fake a total.
  - roles: Keeps invoices and revenue away from team members and other clients.
  - customer companies: Shows a client only their own company's invoices.
- OV-01 Dashboard
  - records: Reads time entries, invoices and tasks to draw the charts.
  - functions: Works out hours and revenue totals so the figures cannot be typed or faked.
  - roles: Keeps revenue away from team members and the dashboard away from clients.
- OV-02 Search and filters
  - records: Searches across projects, tasks, clients and invoices.
  - roles: Never returns a record the person could not open.
- NT-01 Assignment and comment notifications
  - in-app notifications: Alerts each person inside the app when a task is assigned or a comment is added.
  - workflows: Tells the right people by itself when a task is assigned or a comment is posted.

**Build steps**
- [x] **T01 Sign in, roles and the client portal wall** — Covers AC-01 (Sign in and roles). Done when AC-01 AC1–AC2 hold: an invited person signs in and lands on Projects; a person without a role sees the not-allowed message.
- [ ] **T02 The clients screen** — Covers CP-01 (Clients). Done when CP-01 AC1–AC3 hold: a client can be added, the duplicate name is refused, and Clients is hidden from a client.
- [ ] **T03 The projects screen** — Covers CP-02 (Projects). Done when CP-02 AC1–AC3 hold: a project is created for a client, bad dates are refused, and a client sees only their own projects.
- [ ] **T04 The task board with drag and drop** — Covers TS-01 (Task board). Done when TS-01 AC1–AC2 hold: a card moves between columns and stays there, and a client's board is read only.
- [ ] **T05 Task comments and the bell** — Covers TS-02 (Task comments), NT-01 (Assignment and comment notifications). Done when TS-02 and NT-01 checks hold: a comment posts and appears in order, and assigning a task gives the assignee 1 unread.
- [ ] **T06 The timer and time on tasks** — Covers TM-01 (Time tracking on tasks). Done when TM-01 AC1–AC2 hold: a stopped timer saves 0:25 on the task, and a second timer is refused.
- [ ] **T07 Weekly timesheets** — Covers TM-02 (Weekly timesheets). Done when TM-02 AC1–AC2 hold: the week shows totals per day and per project, and future weeks refuse time.
- [ ] **T08 Invoices from billable hours** — Covers IN-01 (Invoices from billable hours). Done when IN-01 AC1–AC3 hold: an invoice totals the unbilled hours, Print gives the full invoice page, and a client sees only their own.
- [ ] **T09 The dashboard** — Covers OV-01 (Dashboard). Done when OV-01 AC1–AC2 hold: hours, revenue and overdue tasks all show, and a team member sees no revenue.
- [ ] **T10 Search and filters** — Covers OV-02 (Search and filters). Done when OV-02 AC1–AC2 hold: search finds by name and never returns another client's records.

This run builds T02, T03, T04, T05, T06, T07, T08, T09, T10, one step at a time: Studio gives you each step when the one before it is done.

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
