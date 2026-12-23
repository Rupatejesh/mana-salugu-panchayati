# Security Audit — SALUGU 360°

> **Last Audited:** December 23, 2026 (CI #1 Fix — `actions/checkout` v5.1.0 & `actions/setup-node` v6.5.0 SHA-Pinned, `0` Prod Vulns)

## Phase 22 Controls Implemented & Verified

| Control | Implementation | Verification |
| :--- | :--- | :--- |
| Allowlisted Voice Navigation | Strictly internal non-admin routes + lang toggle + Anthem play/stop; blocks `/admin`, external URLs, JS & DB mutations | Tested (`phase22.nlp.test.js` + Playwright #18) |
| Voice Consent & Zero Raw Audio | Explicit push-to-talk only; Anthem pauses on mic start; mic stops during TTS; tracks & `AudioContext` released on unmount | Reviewed + documented (`VOICE_PRIVACY_AND_SECURITY_POLICY.md`) |
| Gemini Cost, Timeout & Privacy Guards | Disabled default (`kb_search_only`), `gemini-3.8-flash` configurable, `8s` timeout, `maxOutputTokens: 400`, daily cap (`AI_DAILY_LIMIT`), zero DB history | Tested (`phase22.nlp.test.js`) |
| GitHub Pre-Push Secret Audit | `.gitignore:10:server/.env` verified; regex secret scan across repo candidate files returned `SECRET_HITS=0` | Executed before local commit |

## Phase 21 Controls Implemented & Verified

| Control                                    | Implementation                                                                                                                                                                                             | Verification                                                 |
| :----------------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :----------------------------------------------------------- |
| Community Media Consent & Minor Safeguards | Rejects missing `peopleConsentConfirmed`/`rightsConfirmed` (`400 CONSENT_REQUIRED`) and `involvesMinors` without `guardianConsentConfirmed` (`400 GUARDIAN_CONSENT_REQUIRED`)                              | Tested (`phase21.integration.test.js`)                       |
| Pre-Publication Moderation & Privacy       | Citizen posts ALWAYS start `pending_review` (hidden publicly); `public`/`citizens_only`/`private` honored; owner-only edit/delete (`403` cross-user); duplicate-safe reporting                             | Tested (`phase21.integration.test.js`)                       |
| Cloudinary Signed Upload Safety            | `POST /uploads/sign` returns `503 STORAGE_NOT_CONFIGURED` until server `.env` credentials exist; `CLOUDINARY_API_SECRET` never leaves server; SSRF & traversal blocked                                     | Tested (`phase21.integration.test.js`)                       |
| Salugu Connect Signaling Auth              | Socket.IO handshake strictly verifies JWT (`AUTH_REQUIRED` unauth); non-members denied (`ROOM_FORBIDDEN`); mutual `ConnectBlock` blocks room creation (`403`) & joins; `recordingEnabled: false` immutable | Tested (2-client Socket.IO in `phase21.integration.test.js`) |
| Production CSP Updated                     | Explicitly allows `https://res.cloudinary.com` (`imgSrc`/`mediaSrc`) and `ws:`/`wss:` (`connectSrc`) for Socket.IO signaling                                                                               | Verified in `server/src/app.js`                              |

See detailed Phase 17 audit evidence in [COMPREHENSIVE_SECURITY_AUDIT.md](COMPREHENSIVE_SECURITY_AUDIT.md), [OWASP_SECURITY_CHECKLIST.md](OWASP_SECURITY_CHECKLIST.md), [PRIVACY_AND_DATA_PROTECTION_AUDIT.md](PRIVACY_AND_DATA_PROTECTION_AUDIT.md), [AI_SAFETY_AUDIT_REPORT.md](AI_SAFETY_AUDIT_REPORT.md), and [FINANCIAL_INTEGRITY_AUDIT.md](FINANCIAL_INTEGRITY_AUDIT.md).

## Phase 16 Controls Implemented & Verified

| Control                              | Implementation                                                                                                                                                | Verification                           |
| :----------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------ | :------------------------------------- |
| Safe Bilingual Search                | Escaped regex (`escapeRegex`), length cap (`120`), rate limit (`120/15m`), excludes `grievances`, `users`, `audit_logs`, `draft`, `isRestricted`, `withdrawn` | Tested (`phase16.integration.test.js`) |
| Notification Ownership & Idempotency | `userId: req.user.id` filter on read/unread/mark-read (`404` on cross-user), sparse unique `idempotencyKey`, relative deepLink check (`/...` only)            | Tested                                 |
| AI Prompt-Injection & PII Defense    | Pattern refusal (`safety_refusal`), Aadhaar/phone/email/IFSC scrubbing before retrieval/LLM, untrusted `<REFERENCE_DATA>` framing, read-only guarantee        | Tested                                 |
| AI Provider Safety                   | Disabled by default (`kb_search_only`), server-side API key only, `8s` timeout, daily quota cap, zero conversation persistence                                | Tested (mocked Gemini + live KB-only)  |

## Phase 15 Controls Implemented & Verified

| Control                                  | Implementation                                                                                                                                                                                                                                                                   | Verification                                                            |
| :--------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :---------------------------------------------------------------------- |
| Explicit Production Helmet CSP (`KI-04`) | `defaultSrc: 'self'`, `scriptSrc: 'self'`, `imgSrc` limited to `'self'`, `data:`, `https://*.tile.openstreetmap.org`, `objectSrc: 'none'`, `frameAncestors: 'none'`, `upgradeInsecureRequests`                                                                                   | Reviewed in `server/src/app.js`                                         |
| Unified Admin RBAC                       | All `/api/v1/admin/*` routes require `authenticate` + `authorize(...)` (`analytics:read`, `audit:read`, `community:moderate`, `settings:manage`)                                                                                                                                 | Tested (`401`/`403` in `admin.integration.test.js`)                     |
| Read-Only Audit Logs & CSV Safety        | No `PATCH`/`DELETE` routes; redacts `ipHash`, passwords, tokens; prefixes formula chars (`=`, `+`, `-`, `@`) with `'` in CSV export                                                                                                                                              | Tested (`admin.integration.test.js`)                                    |
| Anthem Rights & Autoplay Lock            | `autoplayAllowed: false` hard-locked server-side; requires `rightsConfirmed: true` to enable audio; SSRF URLs blocked                                                                                                                                                            | Tested                                                                  |
| Financial Reversal Rollback Audit        | Atomic `findOneAndUpdate` CAS + compensating rollback inside `catch` works across standalone & Atlas topologies. Note: native replica-set multi-document transaction (`session.withTransaction`) is recommended before high-concurrency multi-record fiscal writes in production | Honest limitation documented; rollback verified by fault-injection test |
| Live Atlas Verification (`KI-11`)        | Strict TLS connected via restricted `/32` IP (`117.252.52.167/32`) to `salugu360`; `0` duplicates, `0` TLS weakening                                                                                                                                                             | Verified live                                                           |

## Phase 14 Controls Implemented & Verified

| Control                       | Implementation                                                                                                                                                                              | Verification                           |
| :---------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | :------------------------------------- |
| Financial Reversal Rollback   | Atomic `findOneAndUpdate` CAS + `try/catch` compensating rollback if `FinancialTransaction.create()` fails midway                                                                           | Tested (`phase14.integration.test.js`) |
| Media Upload Security         | Allowlisted MIME/size caps, `.svg`/script/executable blocking, path-traversal blocking, magic-byte validation, randomized UUID keys, EXIF GPS strip policy, `uploadCheckLimiter` (`30/15m`) | Tested (`phase14.integration.test.js`) |
| SSRF Protection               | `isSafeExternalHttpsUrl()` enforces `https://` and blocks `localhost`, `::1`, `127.x`, `10.x`, `172.16–31.x`, `192.168.x`, `169.254.169.254`                                                | Tested                                 |
| Cultural Consent & Minors     | Separates source verification, consent & editorial status; hides `isRestricted` & `withdrawn`; blocks minor records without `guardianConsentRef`; instant `/withdraw` hides publicly        | Tested                                 |
| GIS Privacy & WGS84 Integrity | Strict `[lng, lat]` & closed-ring Polygon validation; `isSensitive: true` / `publicVisibility: false` permanently hidden from public API                                                    | Tested                                 |
| Strict TLS & IP Allowlist     | Refused to disable TLS or add `0.0.0.0/0` when dynamic IP rotated to `117.252.52.167/32` (`KI-11`)                                                                                          | Verified                               |

## Dependency Audits

- `server/`: **0 production vulnerabilities, 0 dev vulnerabilities**
- `client/`: **0 production vulnerabilities, 0 dev vulnerabilities**

## Phase 4 Controls Implemented & Verified

| Control                         | Implementation                                                                                                  | Verification                                         |
| :------------------------------ | :-------------------------------------------------------------------------------------------------------------- | :--------------------------------------------------- |
| Password Hashing                | `bcryptjs` (cost `12` from env; dummy compare when user missing)                                                | Tested (`auth.integration.test.js`)                  |
| Access Tokens                   | Short-lived JWT (`15m`), `type: 'access'` check, **in-memory only** in browser                                  | Expired & wrong-type rejected (`401`)                |
| Refresh Sessions                | `HttpOnly`, `SameSite=lax`, path-scoped `/api/v1/auth` cookie; SHA-256 hash in DB; rotation + replay revocation | Reuse of old cookie returns `401`                    |
| Privilege Escalation Prevention | Zod `.strict()` rejects `role`/`roleId`/`status`; service hard-codes `citizen`                                  | Tested (`400 VALIDATION_ERROR`)                      |
| RBAC & Cross-Ward Isolation     | `authenticate` → `authorize(perm)` → `scopeToWard()`                                                            | Tested (`403 FORBIDDEN`, `403 CROSS_WARD_FORBIDDEN`) |
| NoSQL Body Sanitization         | `sanitizeBody` recursively removes `$*` and dotted keys on `req.body`                                           | Tested (`400`)                                       |
| Auth Rate Limiting              | `authRateLimiter` (`10 req / 15m`) active on `/register` and `/login`                                           | Verified live (`429` on 11th request)                |
| DPDP Privacy Rights             | Unbundled `privacyAccepted` & `emailUpdates` consents; self-service `DELETE /auth/me` PII anonymization         | Tested (`401` post-delete + `AuditLog`)              |
| Production CSP                  | Helmet enables strict CSP when `NODE_ENV=production` (relaxed only for dev Swagger UI)                          | Code reviewed                                        |
| Secret Hygiene                  | `server/.env` git-ignored; zero secrets in frontend, logs, or API responses                                     | Verified                                             |

## Phase 6 Controls Implemented & Verified

| Control                                 | Implementation                                                                                                                         | Verification                                |
| :-------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------ |
| Admin User & Role RBAC                  | `users:read`, `users:manage`, Super Admin-only `roles:manage`                                                                          | Tested (`401` / `403` denials)              |
| Last Super Admin Protection             | Blocks suspending or demoting last active `super_admin` (`409 LAST_SUPER_ADMIN`) & blocks self-suspend (`400`)                         | Tested (`users.integration.test.js`)        |
| Session Revocation on Governance Change | Clears `refreshTokenHash` on suspend, role change, and password reset                                                                  | Tested                                      |
| Single-Use Password Reset               | 32-byte CSPRNG token, SHA-256 hash + 15m TTL (`select: false`), uniform anti-enumeration HTTP `200`, `timingSafeEqual`, cleared on use | Tested (invalid, reused, expired all `400`) |

## Phase 7 Controls Implemented & Verified

| Control                         | Implementation                                                              | Verification                                  |
| :------------------------------ | :-------------------------------------------------------------------------- | :-------------------------------------------- |
| Cross-Ward Isolation            | `scopeToWard()` enforced on `PATCH /wards/:id` & `GET /wards/:id/dashboard` | Tested (`403 CROSS_WARD_FORBIDDEN`)           |
| Maker-Checker Ward Verification | Ward Rep cannot self-promote `verification.status` to `verified`            | Tested (`403 VERIFICATION_APPROVAL_REQUIRED`) |
| Zero Household / Citizen PII    | Public ward API aggregates counts only; strips `contactEmail` & tokens      | Tested (`wards.integration.test.js`)          |

## Phase 8 Controls Implemented & Verified

| Control                      | Implementation                                                                                                                      | Verification                              |
| :--------------------------- | :---------------------------------------------------------------------------------------------------------------------------------- | :---------------------------------------- |
| Guest Grievance PIN Hashing  | CSPRNG `SLG-YYYY-NNNNNN` + 12-char URL-safe `lookupToken`; stored solely as SHA-256 `lookupTokenHash` (`select: false`), shown once | Tested (`grievances.integration.test.js`) |
| Grievance Rate Limiting      | `grievanceRateLimiter` (`20 req / 15m`) active on public submit/track endpoints alongside `authRateLimiter` (`10 req / 15m`)        | Code reviewed & active                    |
| Internal Notes Isolation     | `isInternal: true` notes strictly stripped from public tracking & citizen `/mine` serializers                                       | Tested (`grievances.integration.test.js`) |
| Ward-Scoped Grievance Access | Cross-ward access blocked for `ward_representative` (`403 CROSS_WARD_FORBIDDEN`)                                                    | Tested (`grievances.integration.test.js`) |
| Official Portal Honesty      | `isOfficialGovtLinked: false` enforced on every record + bilingual Spandana/PGRS separation notice on `/grievances`                 | Tested & screenshot verified              |
| Complete Audit Trail         | Every create, assign, status change, note, reopen, and feedback writes `GrievanceHistory` + `AuditLog`                              | Tested (`grievances.integration.test.js`) |

## Phase 9 Controls Implemented & Verified

| Control                          | Implementation                                                                                                                                                                  | Verification                         |
| :------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | :----------------------------------- |
| Draft Visibility Isolation       | Public `/legal/articles` & `/:slug` strictly filter `editorialStatus: 'published'`                                                                                              | Tested (`404` / `0` search hits)     |
| Maker-Checker Legal Verification | `legal:draft` vs `legal:verify`; author cannot self-verify (`403 SELF_VERIFICATION_BLOCKED`); `sourceIds` required before verification; cannot publish unverified draft (`400`) | Tested (`legal.integration.test.js`) |
| Zod Partial-Update Safety        | Removed `.default(...)` from `updateArticleSchema` so `PATCH` never wipes `sourceIds`                                                                                           | Fixed & verified (`48/48`)           |
| Official Portal Links Only       | All seeded primary sources use verified `https://` `.gov.in` / `.nic.in` domains; `createSourceSchema` enforces `https://`                                                      | Tested (`legal.integration.test.js`) |
| Legal Disclaimer & Privacy       | Immutable `disclaimerRequired: true`; educational awareness only; zero citizen land records or AI document uploads                                                              | Verified on UI & API                 |

## Phase 10 Controls Implemented & Verified

| Control                           | Implementation                                                                                                                        | Verification                                    |
| :-------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------ | :---------------------------------------------- |
| Non-Binding Digital Participation | Immutable `isBindingGramSabhaDecision: false` on `CommunityProposal` + bilingual UI disclaimer                                        | Tested (`governance.integration.test.js` & E2E) |
| Moderation & Draft Isolation      | Public `/meetings` strictly filter `editorialStatus: 'published'`; public `/proposals` strictly filter `moderationStatus: 'approved'` | Tested (`404` / `0` hits)                       |
| Zero Attendance / Contact PII     | Never stores or exposes raw attendance signatures, Aadhaar, private phones, or submitter identity on public proposals                 | Code reviewed & tested                          |
| RBAC & Versioning                 | `gramsabha:manage` & `community:moderate` enforced; partial `PATCH` preserves agendas and logs `versionHistory` + `AuditLog`          | Tested (`governance.integration.test.js`)       |
| HTTPS Public Documents            | Zod enforces `https://` URLs on meeting documents and resolutions                                                                     | Code reviewed                                   |

## Phase 11 Controls Implemented & Verified

| Control                           | Implementation                                                                                                                                          | Verification                                                   |
| :-------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------ | :------------------------------------------------------------- |
| Proposal Enumeration Fix          | Replaced bare `GET /proposals/track/:code` with `POST /proposals/track` requiring CSPRNG `lookupToken` (SHA-256 `select: false`, `timingSafeEqual`)     | Tested (`404` on bare `GET` & wrong PIN; live check confirmed) |
| Zero-PII Eligibility Assistant    | Stateless `POST /schemes/eligibility` accepts minimal tag enums only; saves zero DB records; collects zero Aadhaar/bank/income numbers                  | Tested (`storedPii: false`)                                    |
| Scheme Maker-Checker Verification | `schemes:write` vs `verification:approve`; even `panchayat_admin` cannot self-verify (`403 SELF_VERIFICATION_BLOCKED`); drafts hidden (`404`)           | Tested (`schemes.integration.test.js`)                         |
| Separate Status Semantics         | Distinguishes operational (`active/unknown/closed/expired`), editorial (`draft/verified/published`), and verification (`pending_verification/verified`) | Verified on UI & API                                           |
| HTTPS Official Portals Only       | All seeded schemes & 15 citizen services use verified `.gov.in` / `.nic.in` / `apssdc.in` `https://` URLs                                               | Tested (`schemes.integration.test.js`)                         |

## Phase 12 Controls Implemented & Verified

| Control                          | Implementation                                                                                                                             | Verification                               |
| :------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------- | :----------------------------------------- |
| Exact Integer-Paise Integrity    | Safe-integer validation (`Number.isSafeInteger`), float/negative rejected (`400`), `null ≠ ₹0` preserved end-to-end                        | Tested (`development.integration.test.js`) |
| Zero Double-Counting & Reversals | Project-grain dashboard sums; append-only `FinancialTransaction` with unique `idempotencyKey` (`409` duplicate) & traceable `reversalOfId` | Tested (`development.integration.test.js`) |
| Maker-Checker & Ward Scope       | `projects:write` + `finance:write` + `verification:approve`; even `panchayat_admin` cannot self-verify (`403`); drafts hidden (`404`)      | Tested (`development.integration.test.js`) |
| Zero Fictional Live Amounts      | Live Atlas `development_projects: 0`, all dashboard totals strictly `null` (`Pending Verification`)                                        | Verified live on Atlas & UI                |

## Phase 13 Controls Implemented & Verified

| Control                           | Implementation                                                                                                     | Verification                             |
| :-------------------------------- | :----------------------------------------------------------------------------------------------------------------- | :--------------------------------------- |
| Concurrent Financial Reversal Fix | Atomic `findOneAndUpdate` compare-and-swap on `reverseTransaction()`                                               | Tested (`Promise.all` → `[200, 409]`)    |
| Unsafe URL Prevention             | Zod enforces `https://` URLs; `javascript:` rejected (`400`)                                                       | Tested (`community.integration.test.js`) |
| Medical & Child Safety Notices    | Immutable `disclaimerRequired: true`; zero medical/genetic/child PII forms; Sickle Cell Trait vs Disease separated | Verified on Atlas & E2E                  |
| Specialist Review Policy          | All `21` Phase 13 guides flagged `pending_verification` (`KI-10`); self-verification blocked (`403`)               | Tested & live verified                   |

## Remaining / Operational Items

- **MongoDB Atlas IP Allowlist (`KI-07` — RESOLVED):** Single-IP **`59.88.214.58/32`** added by owner (never `0.0.0.0/0`). Live TLS handshake (`rejectUnauthorized: true`) succeeded; `salugu360` ping returned `{ ok: 1 }`. TLS certificate verification was **never** weakened.
- **Pending Future Controls:** Strict production CSP scoping (`KI-04`), CSRF double-submit review if cross-origin prod cookies move to `SameSite=None`, strict file-upload magic-byte checks before enabling photo attachments on grievances.
