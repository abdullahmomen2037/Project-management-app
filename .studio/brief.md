# Product brief

What it's made of:
**An app (only people you invite sign in).**
- An app behind sign-in: the starter's hosted sign-in guards every screen.
- Sign-in: only people an admin adds; no "Create an account" link. Accounts are the project's (another app may let people sign up), so signed in is not enough: every screen also requires one of the roles the features name, and anyone without one sees a plain "This app is for invited people" page. People are added in the Blocks console, or on an invite screen when a feature asks for one; they activate from an emailed link, which needs the project's mail set up.
- Staff-only screens are a role inside the app under their own path (e.g. `/manage`), guarded by that role.

**What it's for**
A 20-person design agency runs its client work in one place: clients and projects, a task board, tracked time, and invoices built from the billable hours. Clients sign in to a portal that shows only their own company's projects and invoices.

**Who uses it**
- Admin: Runs the agency side: clients, projects, tasks, time, invoices and roles. Sees every figure on the dashboard.
- Team member: An agency designer or producer: sees all clients and projects, works on tasks, comments, tracks their own time. No invoices, no revenue.
- Client: A person of a client company: sees only their own company's projects, task board and invoices, read only, and may comment on tasks.

**In this version**
Clients and projects, a four-column task board with drag and drop, task comments, a timer and weekly timesheets, invoices built from billable hours with a print view and Draft/Sent/Paid status, a dashboard with hours per project, revenue per month and overdue tasks, search and filters, and in-app notifications for assignments and comments. English only.

**Not in this version**
No file attachments, no email sending or email notifications, no client self sign-up, no PDF file made by the app (the print view is what gets saved as a PDF), no second currency, no estimates or capacity planning, no exports or reporting beyond the dashboard, no mobile app.

**Words that matter**
- Client company: A customer business in the project. Its people sign in with the Client role and see only its own projects and invoices.
- Billable: Tracked time that can go on an invoice. A task is billable or not, and its time entries follow it.
- Timesheet: One Monday to Sunday week of one person's time entries, with totals per day and per project.
- Overdue task: A task whose due date has passed and whose status is not Done.
- Invoice line: One project's billable hours on an invoice, with its rate and amount.

**Decisions so far**
- The three roles are named Admin, Team member and Client.
- Clients are client companies in the project, so each one's people belong to that company and see only its records.
- The client portal is read only apart from comments on tasks.
- Every amount in the app is in one currency, US dollars.
- Task priority is Low, Medium, High or Urgent and starts at Medium.
- Time entries sitting on an invoice are locked and cannot be changed or removed.
- Invoices are admin-only; team members never see invoices or revenue.
- Invoice amounts are worked out by the app from hours and the client's default hourly rate, never typed.

**Open questions (default taken)**
- Which currency the agency bills in Default: US dollars, shown as $ on every amount; switching it later is a one-line change.
- Whether clients may comment on tasks Default: Yes, clients comment on tasks of their own projects and see all comments there.
- Where the hourly rate on an invoice comes from Default: The client's default hourly rate, one rate for all lines of that invoice.
