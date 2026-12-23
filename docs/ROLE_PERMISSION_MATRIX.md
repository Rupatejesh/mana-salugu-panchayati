# Role & Permission Matrix (RBAC + Ward Scoping) — SALUGU 360°

> **Core Security Rule:** Least-privilege by default. **Users can NEVER self-assign privileged roles.** All authorization checks run server-side via `authenticate` -> `authorize(permission)` -> `scopeToWard`.

## 12 System Roles

| Role Key                 | Display Title                   |        Ward Scoped?         | Active in MVP? | Description                                                           |
| :----------------------- | :------------------------------ | :-------------------------: | :------------: | :-------------------------------------------------------------------- |
| `public_visitor`         | Public Visitor                  |             No              |      Yes       | Unauthenticated reader; guest grievance submit & token track          |
| `citizen`                | Citizen                         |             No              |      Yes       | Registered resident; own grievances, profile, proposals, alerts       |
| `ward_representative`    | Ward Representative             | **YES (`assignedWardIds`)** |      Yes       | Manages own ward profile, announcements & ward grievance queue        |
| `grievance_officer`      | Grievance Officer               |        No (or dept)         |      Yes       | Triages, assigns, updates SLAs, adds internal notes & resolves issues |
| `department_coordinator` | Department Coordinator          |            Dept             |       V2       | Updates department-tagged grievances & projects                       |
| `content_manager`        | Content Manager                 |             No              |      Yes       | Drafts schemes, news, events, media, education/agri content           |
| `legal_reviewer`         | Legal Content Reviewer          |             No              |      Yes       | Verifies & publishes Tribal Rights articles against primary sources   |
| `community_moderator`    | Community Moderator             |             No              |       V2       | Moderates suggestions, proposals & feedback                           |
| `panchayat_official`     | Authorized Official             |             No              |       V2       | Drafts Gram Sabha records, resolutions & financial disclosures        |
| `sarpanch`               | Sarpanch _(upon authorization)_ |             No              |    Optional    | Executive read/review upon verified authorization                     |
| `panchayat_admin`        | Panchayat Admin                 |             No              |      Yes       | Approves content, manages wards, projects, verification & citizens    |
| `super_admin`            | Super Admin                     |             No              |      Yes       | Full platform governance, role assignment, audit & security settings  |

## Permission Keys Catalog (Seeded Into `permissions`)

| Module                   | Permission Keys                                                                                                                                                                                | Granted To (Baseline)                                                                                                                                                                  |
| :----------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Grievances**           | `grievances:create`, `grievances:read_own`, `grievances:read_ward`, `grievances:read_all`, `grievances:assign`, `grievances:update_status`, `grievances:notes_internal`, `grievances:escalate` | Citizens (`create`, `read_own`); Ward Rep (`read_ward`, `update_status`, `notes_internal` scoped); Officer/Admin (`read_all`, `assign`, `update_status`, `notes_internal`, `escalate`) |
| **Wards**                | `wards:write_own`, `wards:manage`                                                                                                                                                              | Ward Rep (`write_own`); Panchayat/Super Admin (`manage`)                                                                                                                               |
| **Representatives**      | `reps:manage`                                                                                                                                                                                  | Panchayat/Super Admin                                                                                                                                                                  |
| **Schemes & Content**    | `schemes:write`, `content:draft`, `content:publish`, `media:write`, `docs:write`                                                                                                               | Content Manager (`schemes:write`, `content:draft`, `media:write`, `docs:write`); Admin (`content:publish`)                                                                             |
| **Legal Rights**         | `legal:draft`, `legal:verify`                                                                                                                                                                  | Content Manager (`draft`); **Legal Reviewer** (`verify` — Maker-Checker!)                                                                                                              |
| **Gram Sabha & Finance** | `gramsabha:manage`, `projects:write`, `finance:write`                                                                                                                                          | Authorized Official / Admin / Super Admin                                                                                                                                              |
| **Verification**         | `verification:submit`, `verification:approve`                                                                                                                                                  | Content/Legal/Official (`submit`); Reviewer/Admin (`approve`)                                                                                                                          |
| **Community**            | `community:moderate`                                                                                                                                                                           | Moderator / Admin / Super Admin                                                                                                                                                        |
| **Users & Roles**        | `users:read`, `users:manage`, `roles:manage`                                                                                                                                                   | Panchayat Admin (`users:read`, citizen suspend); **Super Admin only** (`roles:manage`)                                                                                                 |
| **Audit & Settings**     | `analytics:read`, `audit:read`, `settings:manage`                                                                                                                                              | Panchayat Admin (`analytics:read`, `audit:read`); **Super Admin** (`settings:manage`)                                                                                                  |

## Cross-Ward Isolation Rule (`scopeToWard`)

When `req.user.role.wardScoped === true`:

- Queries automatically filter `{ wardId: { $in: req.user.assignedWardIds } }`.
- Single-record access returns **`403 Forbidden`** (or `404` to avoid enumeration) if `doc.wardId` is not inside `req.user.assignedWardIds`.
- Verified automatically in Phase 6/8 Supertest integration tests.
