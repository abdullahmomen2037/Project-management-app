# Blocks usage

Fresh every run. One section per feature this run builds, starting from the plan's "Built with" lines.

## AC-01 Sign in and roles

- **Blocks work**: hosted OIDC sign-in via the scaffold (kept, not rebuilt); three project roles (Management `management`, Team member `employee`, Client `customer`); multi-organization enabled with organization creation from sign-up and email sign-up on, new accounts starting as Management, so a company comes into being at sign-up; the Client/Project/Task/Comment/TimeEntry/Invoice/Notification record types with per-operation access rules that split the agency side from the client portal and keep a client to their own company's rows by `OrganizationId`. The app reads the signed-in person's roles from IAM `me` and every screen is guarded by one of the three roles.
- **The plan left out**: the platform has no company on a signed-up account unless multi-org + org-creation-from-signup are both on (done); the mail for invitations/activation is not configured, so people the owner adds by sign-up work but an emailed invitation link needs the project's mail set up.
- **Skills**: blocks-bootstrap (scaffold), blocks-iam-access-control, blocks-iam-organizations, blocks-iam-sso-oidc-configuration.

## CP-02 Projects (list half, T01)

- **Blocks work**: reads `Project` rows (filtered by access rules so a client sees only their company's), plus `TimeEntry` minutes per project for the hours column and `Client` names for the filter. Real records replace the design's sample values.
- **The plan left out**: nothing for the list.
- **Skills**: blocks-data-gateway-crud (wired with the gateway helpers in `src/lib/blocks/gateway.ts`), this app's own skill for the ported ProjectsScreen.

## Languages

- The project chose English only. The service held Bengali, German and Bhutani, which no app chose; removed them. English is the default and the only language; no language switch.
