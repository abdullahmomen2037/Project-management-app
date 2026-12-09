# Blocks usage

Fresh every run. One section per feature this run builds, starting from the plan's "Built with" lines.

## CP-01 Clients (T02)

- **Blocks work**: reads and writes the existing `Client` rows through the Data Gateway (list, insert, update). Access already deployed: read and write for Management and Team member, edit and delete for Management only, so a client (customer role) never sees the agency's client list. The Clients sidebar item is shown only to the agency side (`canSeeAgency`), and the route is guarded by Management/Team member.
- **The plan left out**: nothing new in Blocks; the record type and its access rules from the earlier run are reused as they are. The client page's invoice list is read from `Invoice` (admin-only) and its projects from `Project`.
- **Skills**: blocks-data-gateway-crud (records through `src/lib/blocks/gateway.ts`); this app's own look kit for the not-yet-designed Clients screens (no Client design exists, so they follow `.studio/look.json` and the `ds-*` kit).
