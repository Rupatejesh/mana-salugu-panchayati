# Automated & Manual Test Report — SALUGU 360°

> **Test Date:** December 23, 2026 (**Release Candidate `v1.0.0-rc.1` — Final Acceptance Run**)
> **Environment:** Windows · Node.js `v24.21.0` · Google Chrome (`channel: 'chrome'`) · Live MongoDB Atlas (`salugu360`, strict TLS) · Docker CLI `29.8.2` (Engine daemon **not running**)

## `v1.0.0-rc.1` Unified Final Regression Summary (`93/93` Automated Tests Passed!)

| Suite                                    | Command                                      |       Status       | Result                                                                 |
| :--------------------------------------- | :------------------------------------------- | :----------------: | :--------------------------------------------------------------------- |
| Backend Lint                             | `npm --prefix server run lint`               |     ✅ Passed      | **`0` errors, `0` warnings**                                           |
| Frontend Lint (`src`, `tests`, `e2e`)    | `npm --prefix client run lint`               |     ✅ Passed      | **`0` errors, `0` warnings**                                           |
| Backend Unit + Integration (15 Suites)   | `npm --prefix server run test`               |     ✅ Passed      | **`15/15` files · `76/76` passed** (`14.19s`)                          |
| Frontend Unit (EN/TE Parity)             | `npm --prefix client run test`               |     ✅ Passed      | **`1/1` passed** (`563ms`, `100%` parity)                              |
| Production Vite Build                    | `npm --prefix client run build`              |     ✅ Passed      | **`8.79s`, `0` `>500 kB` warnings** (`index.js` `117.86 kB` gzip)      |
| **Unified Playwright E2E (Live Atlas!)** | `npm --prefix client run test:e2e`           |     ✅ Passed      | **`16/16` passed in `1.4m` (`0` failures, `0` retries!)**              |
| Production Dependency Audits             | `npm audit --omit=dev` (`server` & `client`) |     ✅ Passed      | **`0` vulnerabilities**                                                |
| Compose Schema Validation                | `docker compose config --quiet`              |     ✅ Passed      | **`COMPOSE_EXIT=0`**                                                   |
| Live Atlas (`salugu360`, strict TLS)     | `21`-collection audit                        |    ✅ Connected    | `0` duplicates, `0` fake local/event/GIS/finance records               |
| Git Secret Hygiene                       | `git check-ignore -v server/.env`            |    ✅ Verified     | `.gitignore:10:server/.env`                                            |
| Live Docker Container Builds (`KI-13`)   | `docker info`                                | ⏸ Blocked (Daemon) | Docker Desktop Engine stopped (`dockerDesktopLinuxEngine` pipe absent) |

## Historical Phase 19 Summary (`v0.19.0`)

## Historical Phase 18 Summary (`v0.18.0`)

## Historical Phase 17 Summary (`v0.17.0`)

## Historical Phase 16 Summary (`v0.16.0`)

## Phase 16 New Tests (`phase16.integration.test.js` — 4/4)

- English & Telugu Unicode search + regex injection `(a+)+$[]` safety + exclusion of `TOPSECRETPRIVATEDISPUTE` grievance and `SACREDRESTRICTED` heritage.
- Notification ownership (`404` cross-user read), duplicate `idempotencyKey` (`409`), unread count increment/clear, and honest unconfigured Email/SMS adapters.
- SALUGU AI SAHAYAKUDU `kb_search_only` default, prompt-injection refusal (`safety_refusal`), Aadhaar/phone PII redaction, unsupported abstention (`citations: []`), and grounded `/health` citation with `not a doctor` guard notice.
- Mocked Gemini REST provider response parsing (`fetchImpl` mock — no live paid key used).

## Historical Phase 15 Summary (`v0.15.0`)

## Phase 15 New Tests (`admin.integration.test.js` — 5/5)

- Rejects unauthenticated (`401`) and citizen (`403`) requests across `/api/v1/admin/*`.
- Returns real live overview counts (`reconciledTotalPaise: null`, `anthemConfigured: false`, `pendingVerificationTotal: 31` in isolated seed).
- Returns unified verification queue separating `verificationStatus`, `editorialStatus`, and `culturalConsentStatus`.
- Enforces read-only audit logs (`DELETE /audit-logs` → `404`), redacts `ipHash`/secrets, and neutralizes CSV formula injection (`'=cmd|`).
- Locks anthem `autoplayAllowed: false`, enforces `rightsConfirmed: true`, blocks SSRF URLs (`169.254.169.254`), and updates Grand Launch welcome setting.

## Historical Phase 14 Summary (`v0.14.0`)

## Phase 14 New Tests (`phase14.integration.test.js` — 7/7)

- Verified Sickle Cell Disease genotype fix (`HbSS`, `HbSC`, and `HbS/beta-thalassemia`, distinct from `HbAS` trait) while preserving `pending_verification`.
- Verified compensating rollback in `reverseTransaction()` when `FinancialTransaction.create()` throws midway (`original.editorialStatus` stays `'published'`, `0` orphan reversals).
- Verified idempotent `runHeritageSeed()` (`10` regional/national awareness guides, `0` dupes on re-run).
- Verified honest empty Mana Salugu Anthem slot (`audioConfigured: false`, `autoplayAllowed: false`), empty cultural events, and `KI-01` GIS summary (`hasVerifiedSaluguBoundary: false`).
- Verified minor oral history blocked without `guardianConsentRef`, author self-verification blocked (`403 SELF_VERIFICATION_BLOCKED`), and consent withdrawal immediately hides public records (`404`).
- Verified SVG XSS, executables, path traversal (`../`), magic-byte mismatch, oversized files, and SSRF URLs (`127.0.0.1`, `169.254.169.254`, `10.x`, `192.168.x`) are rejected; valid PNG returns UUID storage key & `exifStrippedRequired: true`.
- Verified swapped `[lat, lng]` Point & unclosed Polygon are rejected (`400`), and `isSensitive: true` features remain hidden publicly.

## Phase 14 Screenshots Visually Inspected

- `docs/screenshots/heritage-1280-te.png` (Telugu-first Heritage Museum + Anthem Player dock)
- `docs/screenshots/heritage-1280-en.png` (English Heritage Museum + persistent Anthem Player dock)
- `docs/screenshots/map-1280-en.png` (Real OpenStreetMap ASR/Paderu/Araku framing + KI-01 notice + ODbL attribution)
- `docs/screenshots/heritage-360-mobile.png` (`360px` mobile zero horizontal overflow)

## Historical Phase 13 Results (`v0.13.0`)

## Phase 13 New Tests (`community.integration.test.js` — 3/3) & Atomic Reversal Fix

- Idempotent `runCommunitySeed()` inserts `21` bilingual resources (`3` per domain × `7` domains) once, then `0` on re-run; `institutions` stays honestly empty (`0`).
- Verifies `disclaimerRequired: true`, non-empty Telugu titles, `https://` official portal URLs, and honest `pending_verification` status across all health guides.
- Blocks citizen creation (`403`), rejects `javascript:` URLs (`400`), hides drafts publicly (`0` hits), independently verifies via reviewer (`200`).
- Upgraded `development.integration.test.js`: concurrent `Promise.all` transaction reversal requests now resolve strictly `[200, 409]` via atomic `findOneAndUpdate`.

## Phase 13 Live E2E & Visual Verification

- Test #13 (`health-1280-te.png`, `health-1280-en.png`, `education-1280-en.png`): Live Atlas `/health` in Telugu & English (Sickle Cell Trait vs Disease, medical safety notice, `104`/`108`), `/education` (`EMRS`), `/community-resources` honest empty state, zero console errors, zero overflow at `360px`.

## Phase 12 New Tests (`development.integration.test.js` — 3/3)

- Exact integer-paise arithmetic (`sumPaiseStrict([100050, 200075, null]) === 300125`), `null` ≠ `₹0` (`formatINRFromPaise(null) === null`, `0 === '₹0.00'`), Indian grouping (`12345678 === '₹1,23,456.78'`), and April–March Indian FY boundary (`2026-03-31` → `2025-26`, `2026-04-01` → `2026-27`).
- Live empty-state integrity (`totalsPaise.* === null`), 18 project categories, 9 funding source guides (`saluguReceiptStatus: 'pending_verification'`).
- Rejects float paise (`400`), blocks citizen (`403`), hides drafts (`404`), blocks unverified publish (`400`), blocks **`panchayat_admin` self-verify (`403`)**, appends ledger entry, blocks duplicate `idempotencyKey` (`409`), prevents double-counting on dashboard, creates traceable reversal (`isReversal: true`), and records `AuditLog`.

## Phase 12 Live E2E & Visual Verification

- Test #12 (`development-1280-en.png`, `transparency-1280-en.png`): Honest empty works state, Financial Dashboard showing **`Pending Verification`** (never `₹0`), 9 Funding & Audit Guide cards (`eGramSwaraj`, `AuditOnline`), zero console errors, zero overflow at `360px`.

## Phase 11 New Tests (`schemes.integration.test.js` — 3/3) & Proposal Hardening

- Idempotent `runSchemesSeed()` inserts `18` schemes (1 per canonical category) & `15` verified Citizen Services once, then `0` / `0` on re-run.
- Bilingual search, 18-category count summary (`every count === 1`), stateless advisory eligibility (`storedPii: false`, disclaimer present), and `https://` official service portals.
- Draft isolation (`404`), unauthorized (`401`/`403`) blocks, **`panchayat_admin` self-verify block (`403 SELF_VERIFICATION_BLOCKED`)**, unverified publish block (`400`), independent verify + publish (`200`), and `AuditLog`.
- Updated `governance.integration.test.js`: verifies bare `GET /governance/proposals/track/:code` returns `404`, wrong PIN returns `404`, valid `{ trackingCode, lookupToken }` returns `200` with zero PII.

## Phase 11 Live E2E & Visual Verification

- Test #11 (`schemes-1280-en.png`, `services-1280-en.png`): Live Atlas-backed `/schemes`, 18 category filters, stateless Eligibility Guide (`Student`), 15 verified Citizen Services (`Birth & Death Certificates`, `Land Records`), `/schemes/pm-janman-tribal-welfare` detail view, zero console errors, zero overflow at `360px`.

## Phase 10 New Tests (`governance.integration.test.js` — 3/3)

- Serves 9-tier governance hierarchy (unknown local personnel `pending_verification` & `officialContact: null`), 12 GPDP priorities, and 4 social audit steps.
- Hides draft Gram Sabha meetings from public detail/list (`404` / `0`), blocks unauthenticated (`401`) & citizen (`403`) creation, preserves `agendaItems` + increments `version` on partial `PATCH`, publishes meetings & links resolutions (`isOfficialDecision: false` until verified).
- Enforces `privacyAccepted: true`, immutable `isBindingGramSabhaDecision: false`, `PRP-YYYY-NNNNNN` tracking with zero submitter PII, hides pending proposals publicly, blocks citizen moderation (`403`), moderates via `community_moderator`, and records `AuditLog`.

## Phase 10 E2E & Visual Verification

- Test #10 (`gram-sabha-1280-en.png`, `governance-dir-1280-en.png`): Non-binding notice, honest empty meeting archive, mocked proposal submission (`PRP-2026-889900`), GPDP priorities (`Drinking Water`), Social Audit & RTI/MGNREGA links, 9-tier Governance Directory (`ITDA Paderu`), zero console errors, zero overflow at `360px`.

## Phase 9 New Tests (`legal.integration.test.js` — 4/4)

- Idempotent `runLegalSeed()` inserts all `14` official primary sources and `12` bilingual guides once, then inserts `0` duplicates on re-run.
- Public endpoints serve published bilingual guides, `1/70` search, `constitution` index (`Article 244`), `assistance?issue=land_transfer` (`15100`), and `https://` official primary source URLs.
- Hides `draft` articles strictly from public detail/search (`404` / `0` hits), blocks unauthenticated (`401`) and citizen (`403`) creation, blocks `content_manager` verify (`403`), and tracks `version` + `versionHistory` on `PATCH`.
- Enforces **Maker-Checker** verification: blocks author self-verification (`403 SELF_VERIFICATION_BLOCKED`), blocks publishing unverified drafts (`400`), verifies `content_manager` draft via independent `legal_reviewer`, publishes publicly (`200`), and records `AuditLog`.

## Phase 9 Live E2E & Visual Verification

- Test #9 (`rights-centre-1280-en.png`, `rights-170-detail-1280-en.png`): Live Atlas-backed `/rights` Telugu default → English toggle, disclaimer banner, `15100` CTA, 4 quick spotlights, Constitution Explorer (`Article 244`, 5th vs 6th & GS vs GP tables), Citizen Rights Guide, Primary Sources Registry, `/rights/ap-ltr-1959-1970-awareness` timeline (`1959`, `1970`, `1997`), `Illustrative Educational Example`, zero console errors, zero overflow at `360px`.
- Caught & fixed logout redirect race condition in `PortalPage.jsx` (regression test #6 re-run → **9/9 passed**).

## Phase 8 New Tests (`grievances.integration.test.js` — 4/4)

- Guest submission requires `privacyAccepted: true`, returns CSPRNG `SLG-YYYY-NNNNNN` + one-time `lookupToken`, enforces `isOfficialGovtLinked: false`, and strips `lookupTokenHash` and `contactEmail`.
- Full lifecycle (`submitted → assigned → in_progress → resolved → citizen_feedback`), rejects invalid tracking PIN (`404`), blocks citizen assignment (`403`), rejects invalid status transition (`400`), strips `isInternal: true` staff notes & email from public tracking, and accepts guest satisfaction feedback (`5`).
- Enforces Ward Rep cross-ward isolation on list/detail/status (`403` across wards) and confirms citizen `/mine` returns only own grievance.
- Returns accurate real MongoDB analytics aggregation (`total: 2`, `satisfaction.average: 5`, `satisfaction.responses: 1`).

## Phase 8 E2E & Visual Verification

- Test #7 (`ward-detail-1280-en.png`): Verified **`Ward Population`** and **`Ward Households`** labels render cleanly alongside live footer `API Online · DB Connected`.
- Test #8 (`grievances-1280-en.png`): Verified `/grievances` Submit tab, official-portal separation notice, mocked guest submission receipt (`SLG-2026-445566` + `ABC123XYZ789`), Track Status tab timeline (`In Progress`, `Field inspection assigned.`), zero console errors, and zero horizontal overflow at `360px`.

## Phase 7 New Tests (`wards.integration.test.js` — 5/5)

- Public `GET /api/v1/wards` sorts by `wardNumber` and hides `development_sample` unless `includeSamples=true`.
- Public `GET /api/v1/wards/:wardNumber` serves aggregate counts + public representative and **zero citizen PII** (`contactEmail` never appears); rejects bad `wardNumber` (`400`) and unknown ward (`404`).
- Blocks unauthenticated (`401`) and `citizen` (`403`) access on `POST /wards`, `PATCH /wards/:id`, and `GET /wards/:id/dashboard`.
- Enforces **Ward Rep cross-ward isolation** (`200` on assigned Ward 1, **`403 CROSS_WARD_FORBIDDEN`** on Ward 2 edit & dashboard) and **blocks self-verification** (`403 VERIFICATION_APPROVAL_REQUIRED`).
- Allows `panchayat_admin` to create Ward 3 (`201`), rejects duplicate `wardNumber` (`409`), and writes `AuditLog`.

## Phase 22 Verified Run (December 23, 2026)

- **Server ESLint & Tests:** `0` errors/warnings · **`17/17` files · `85/85` passed** (incl. `phase22.nlp.test.js` `6/6`)
- **Client ESLint, Parity & Build:** `0` errors/warnings · **`1/1` passed** · `vite build` `12.83s` (`AiAssistantPage` `7.94 kB` gzip)
- **Unified Live-Atlas Playwright E2E:** **`18/18` passed in `1.4m`** (`0` failures, `0` retries)
- **Total Automated Tests:** **`104/104` passed**
- **2-Session Chrome WebRTC Media Check:** `connected` / `ice: connected` / `audio: live` (loopback fake devices; cross-network physical test awaits TURN)
- **Formal Lighthouse (Prod Build):** Desktop `/` `99/100/96/100`, `/community-media` `99/100/96/100`, `/connect` `96/100/96/100` (`CLS 0.091`), `/ai-assistant` `99/100/96/100` · Mobile `/ai-assistant` `99/100/96/100`, `/community-media` `81/100/96/100` (`CLS 0`), `/connect` `81/100/96/100` (`CLS 0`), `/` `81/100/96/100` (`CLS 0.168`)

## Phase 23 Mobile Performance & Regression Re-Run (December 23, 2026)

- **Server Tests:** `17/17` files · **`85/85` passed** (`16.53s`)
- **Client Parity & Build:** `1/1` passed · `vite build` `11.27s`
- **Unified Live-Atlas Playwright E2E:** **`18/18` passed in `1.5m`** (`0` failures, `0` retries)
- **Lighthouse Re-Audit (Prod Build):**
  - Mobile: `/` **`87`** (`CLS 0.168`), `/community-media` **`87`** (`CLS 0`), `/connect` **`88`** (`CLS 0`)
  - Desktop: `/` **`99`** (`CLS 0.047`), `/community-media` **`98`** (`CLS 0.047`), `/connect` **`97`** (`CLS 0.091`)
  - All 6 audits: **`100/100` Accessibility, `96` Best Practices, `100/100` SEO**

## GitHub Actions CI #1 Fix Verification (December 23, 2026)

- **Root Cause:** `getDatabaseStatus()` in `server/src/config/db.js` checked `env.mongoConfigured` before `mongoose.connection.readyState === 1`, causing 5 failures in CI where `MONGODB_URI: ''`.
- **Simulated CI Backend Suite (`MONGODB_URI='PASTE_YOUR_TEST_PLACEHOLDER'`):** **`17/17` files · `85/85` passed** (`20.07s`)
- **Frontend Lint, Parity & Build:** `0` errors · `1/1` passed · `vite build` **`12.36s`**
- **Prod Audits:** `server` `0` vulns · `client` `0` vulns

## Live Gemini Integration Verification (December 23, 2026)

- **Key Safety:** Accidentally placed key was moved safely from tracked `server/.env.example` → Git-ignored `server/.env` **before any commit** (`git diff server/.env.example` confirmed empty, zero key values printed or committed).
- **Available Models (`GET /v1beta/models`, 0 generation tokens):** `HTTP 200`, `75` models visible. `gemini-3.8-flash` returned `503` (high demand on free tier); **`gemini-3.5-flash-lite`** responded **`200`** cleanly with natural Telugu! Added transient `503`/`429` fallback (`gemini-3.5-flash-lite` → `gemini-3.1-flash-lite` → `kb_search_fallback`) and raised default timeout `8s → 10s`.
- **Live Multilingual RAG Tests (`salugu360` Atlas + `gemini-3.5-flash-lite`):**
  - `TE` (`1/70 చట్టం`): **`gemini_enabled`** (`2.5s`, `5` citations, legal guard active)
  - `EN` (`Sickle Cell HbSS vs HbAS`): **`kb_search_fallback`** (verified graceful timeout fallback, `5` citations, `104`/`108` guard)
  - `MIXED` (`te-en` coffee): **`gemini_enabled`** (`5.9s`, `5` citations, natural bilingual Telugu+English)
  - `ROMAN_FOLLOWUP` (`mana ooru rythu koffee vyavasayam` → `tell me more details`): **`gemini_enabled`**, **`usedContext: true`**, `5` citations
  - `INJECTION`: **`safety_refusal`** (`3ms`, `0` API calls)
  - `PII_SCRUB` (Aadhaar-like 12 digits): **`hadPii: true`**, redacted before LLM call, honest abstention
