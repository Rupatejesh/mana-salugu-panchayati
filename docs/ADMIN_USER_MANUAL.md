# Admin User Manual — SALUGU 360°

> **Phase:** Phase 15 (`v0.15.0`) · **Route:** `/admin`

## Accessing the Unified Administration Console

1. Sign in via `/login` with an authorized staff account (`super_admin`, `panchayat_admin`, `grievance_officer`, `content_manager`, `legal_reviewer`, or `ward_representative`).
2. Open `/admin` directly or click **Open Admin Console →** inside `/portal`.
3. Every tab and endpoint is protected **server-side** by RBAC middleware (`authenticate` + `authorize(perm)`).

## Console Tabs

- **Overview (`analytics:read`):** Live MongoDB counts, open grievances, pending verification total, `reconciledTotalPaise` (`Pending Verification` when unverified — never fake `₹0`), database connectivity, and recent audit activity.
- **Verification Centre (`analytics:read`):** Unified Maker-Checker queue across Legal, Schemes, Community, Development, Heritage, and GIS with **separate** `Verification`, `Editorial`, and `Consent` columns.
- **Moderation (`community:moderate`):** Pending citizen proposals, media drafts, and withdrawn heritage confirmation.
- **Audit Logs (`audit:read`):** Read-only filtered audit trail + formula-injection-safe CSV export (`salugu360-audit-logs.csv`). Passwords, tokens, and raw IPs are never exposed.
- **Anthem & Launch (`settings:manage`):** Manage the authorized **Official Mana Salugu Anthem** configuration (autoplay permanently locked to `false`) and toggle the optional skippable Eastern Ghats Grand Launch welcome overlay.
- **Wards & Queues:** Direct links to `/ward-admin` and `/grievances`.
