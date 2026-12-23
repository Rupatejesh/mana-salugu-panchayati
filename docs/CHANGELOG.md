# Changelog — SALUGU 360°

All notable changes are recorded chronologically.

## [1.0.0-rc.1 + CI Fix] — 2026-12-23 (GitHub Actions CI #1 Root Cause & Node 24 Upgrade)

### Fixed
- **Root Cause Fix (`server/src/config/db.js`):** Updated `getDatabaseStatus()` to check actual `mongoose.connection.readyState === 1` first so isolated CI `MongoMemoryServer` runs (with empty `MONGODB_URI`) report truthful readiness — resolved all 5 failures in `db.integration.test.js` & `wards.integration.test.js` (`85/85` passed under simulated CI env).
- **Node 20 Deprecation Warnings Resolved (`.github/workflows/ci.yml`):** Upgraded to official live-verified Node 24 SHA-pinned releases (`actions/checkout@fbc6f3992d24b796d5a048ff273f7fcc4a7b6c09 # v5.1.0` and `actions/setup-node@249970729cb0ef3589644e2896645e5dc5ba9c38 # v6.5.0`), keeping `permissions: { contents: read }`.
- Created `docs/GITHUB_CI_FAILURE_RESOLUTION_REPORT.md`.

## [1.0.0-rc.1 + Phase 23] — 2026-12-23 (Mobile WebP Optimization, Branch `main` & Owner Integration Prep)

### Improved & Verified
- Verified local commit `f4078159a6b03ac42fa6596c9ea110505cf432ac`, `0` secrets across Git history, renamed branch `master → main`, live Atlas `salugu360` strict TLS connected.
- Verified `gemini-3.8-flash` as a stable current production model via official `ai.google.dev` documentation.
- Added responsive mobile WebP variants (`eastern-ghats-village-dawn-mobile.webp` `66.2 KB`, `eastern-ghats-hero-mist-mobile.webp` `16.9 KB`), scoped auto-launch overlay to `/` for fast deep-links, reserved profile card height on `HomePage.jsx`.
- **Lighthouse Mobile Perf jumped `+6 to +7` points:** `/` `81 → 87`, `/community-media` `81 → 87` (`CLS 0`), `/connect` `81 → 88` (`CLS 0`); Desktop `97–99`; `100/100` A11y & SEO across all audits.
- Re-verified full **`104/104`** automated regression baseline (`17/17` server `85/85`, `1/1` parity, `18/18` unified live-Atlas Playwright).

## [1.0.0-rc.1 + Phase 22] — 2026-12-23 (Hybrid Bilingual NLP Voice Assistant, Bug Resolution, Perf & GitHub Prep)

### Added & Improved

- **Workspace Cleanup:** Formatted **74** files with Prettier (zero rules disabled); fixed `extractEntities()` article regex in `nlpEngine.js`; verified `0` ESLint errors/warnings and `SECRET_HITS=0`.
- **Hybrid Bilingual NLP (`server/src/modules/ai/nlpEngine.js`, `voiceCommands.js`):** Auto language detection (`te`, `en`, `te-en`, `roman_te`), 50+ Romanized Telugu lexicon terms, intent classification, entity extraction, stateless session context (`≤6` turns), clarification follow-ups, safe allowlisted voice navigation/UI commands.
- **STT, TTS & Voice UI (`useSpeechRecognition.js`, `useSpeechSynthesis.js`, `AiAssistantPage.jsx`):** Push-to-talk Web Speech API (`te-IN`/`en-IN`), real `AnalyserNode` mic waveform, honest Telugu voice-pack check (never fakes Telugu with English voice), speed/pause/resume/stop/replay, echo prevention, Anthem audio coordination, light/dark toggle.
- **Gemini Adapter (`aiProvider.js`):** Configurable `gemini-3.8-flash` default (disabled default `kb_search_only`), `8s` timeout, `maxOutputTokens: 400`, daily quota cap, session context, graceful fallback.
- **Performance & WebRTC:** Fixed `ConnectPage` Desktop CLS **`0.439 → 0.091`** (`Perf 79 → 96`); `/ai-assistant` scored **`99/100/96/100`** on Mobile & Desktop; verified 2-session loopback Chrome WebRTC audio connection (`connected`/`live`).
- **Tests:** Added `server/tests/phase22.nlp.test.js` (`6/6`) + Playwright Test #18 (**`104/104` total tests!**).
- **Docs:** Added `PHASE_22_BUG_RESOLUTION_REPORT.md`, `NLP_ASSISTANT_ARCHITECTURE.md`, `TELUGU_ENGLISH_VOICE_ASSISTANT_GUIDE.md`, `SPEECH_TO_TEXT_SETUP_GUIDE.md`, `TEXT_TO_SPEECH_SETUP_GUIDE.md`, `GEMINI_INTEGRATION_GUIDE.md`, `VOICE_PRIVACY_AND_SECURITY_POLICY.md`, `VOICE_ASSISTANT_EVALUATION_REPORT.md`, `GITHUB_PUBLICATION_REPORT.md`, `PHASE_22_ACCEPTANCE_REPORT.md`.

## [1.0.0-rc.1 + Phase 21] — 2026-12-23 (Realistic Grand Launch, Brand Identity, Community Media & Salugu Connect)

### Added

- **Docker-Free MERN Ready:** Preserved Docker/Compose/CI cleanly as optional infrastructure (`KI-13`); added beginner Windows startup guide & verified Vercel/Render free-tier evaluation (`DOCKER_FREE_STARTUP_GUIDE.md`).
- **Original Brand Identity (`client/public/brand/`):** Bespoke circular emblem (banyan tree, Eastern Ghats mountains, golden sunrise, village houses, community unity — non-governmental) in `5` vector SVGs + `5` transparent PNGs + `favicon.svg`.
- **Realistic Cinematic Grand Launch:** 35mm-style Eastern Ghats village dawn panorama (`eastern-ghats-village-dawn.webp`, `231 KB`), layered mist/sunbeams/birds/petals/particles, animated logo reveal, exact Telugu/English title reveal, ~10s pacing bar, immediate Skip/`Escape`, Low Data Mode toggle, reduced-motion static fallback, zero autoplay, explicit AI visualization disclosure.
- **Swarna-Panchayat-Inspired Governance Hub:** Refreshed `HomePage.jsx` with misty Eastern Ghats hero (`56.8 KB` WebP), circular emblem, 12-tile bilingual services hub, live honest `KI-01` profile, Community Pillars strip, Anthem showcase, and Replay Intro button.
- **Salugu Community Media (`/community-media`, `/api/v1/community-media/*`):** 9 categories, albums, masonry gallery, fullscreen lightbox (photo + video), consent & minor guardian safeguards, pre-pub moderation queue, likes, comments, duplicate-safe reports, owner privacy/delete, honest Cloudinary `503 STORAGE_NOT_CONFIGURED`.
- **Salugu Connect (`/connect`, `/api/v1/connect/*`, `/socket.io`):** Real-time WebRTC + JWT-authenticated Socket.IO signaling, 1:1/audio/appointment/group rooms (mesh cap `6`), incoming call Accept/Reject, explicit camera/mic activation, screen share, mutual blocking, abuse reports, `recordingEnabled: false` immutable, honest STUN-only notice (`KI-14`).
- **Tests:** Added `server/tests/phase21.integration.test.js` (`3/3` incl. live 2-client Socket.IO SDP relay) + Playwright Test #17 (**`97/97` total tests passing!**). Fixed `PageHeader` `breadcrumb` prop object bug caught by Playwright.
- **Docs:** Added all 9 Phase 21 docs (`DOCKER_FREE_STARTUP_GUIDE.md`, `CINEMATIC_GRAND_LAUNCH_GUIDE.md`, `BRAND_IDENTITY_GUIDE.md`, `COMMUNITY_MEDIA_ARCHITECTURE.md`, `MEDIA_CONSENT_AND_MODERATION_POLICY.md`, `CLOUDINARY_SETUP_GUIDE.md`, `VIDEO_CALL_ARCHITECTURE.md`, `WEBRTC_DEPLOYMENT_REQUIREMENTS.md`, `PHASE_21_ACCEPTANCE_REPORT.md`).

## [1.0.0-rc.1] — 2026-12-23 (Phase 20 — Release Candidate & Grand Launch Acceptance)

### Released

- Bumped workspace, API status, OpenAPI 3.1 spec, and Compose image tags to **`1.0.0-rc.1`**.
- Refreshed root `README.md` from legacy Phase 3 text to the complete `v1.0.0-rc.1` platform summary & quick-start guide.
- Re-verified live Atlas `salugu360` across all `21` collections (zero fake records, zero duplicates).
- Created `docs/RELEASE_NOTES_v1.0.0-rc.1.md` and `docs/FINAL_ACCEPTANCE_REPORT.md`.
- Honestly preserved `KI-01`, `KI-08`, `KI-09`, `KI-10`, `KI-12` (no anthem assets in `client/public/` yet — playback safely disabled), and `KI-13` (Docker Desktop Engine stopped locally).

## [0.19.0] — 2026-12-23 (Phase 19 — Docker, Docker Compose, GitHub Actions CI/CD & Production Infrastructure)

### Added

- Multi-stage hardened `server/Dockerfile` (`node:22-alpine`, non-root `USER node`, native healthcheck), `server/.dockerignore`.
- Multi-stage `client/Dockerfile` (`node:22-alpine` → `nginx:1.27-alpine`), `client/nginx.conf` (`/api/v1/` reverse proxy, gzip, `1y` immutable cache, security headers, `X-Robots-Tag: noindex, nofollow` on private/auth routes), `client/.dockerignore`.
- `docker-compose.yml` (private bridge network `salugu360_private_net`, `no-new-privileges`, memory/CPU caps, internal-only API port, optional isolated `--profile test-db` `mongo:8.0` `tmpfs` replica set; validated `COMPOSE_EXIT=0`).
- `.github/workflows/ci.yml` (least-privilege `contents: read`, SHA-pinned actions, isolated synthetic test jobs, Docker build check — not yet pushed/executed on GitHub).
- Dynamic `<meta name="robots" content="noindex, nofollow">` on private/auth/admin routes inside `AppShell.jsx`.
- 12 Phase 19 infra & handoff docs (`DOCKER_ARCHITECTURE.md`, `DOCKER_SETUP_GUIDE.md`, `DOCKER_COMPOSE_GUIDE.md`, `CONTAINER_SECURITY_AUDIT.md`, `CI_CD_PIPELINE_GUIDE.md`, `CI_SECRET_MANAGEMENT_GUIDE.md`, `PRODUCTION_ENVIRONMENT_GUIDE.md`, `DEPLOYMENT_OPTIONS_COMPARISON.md`, `DOMAIN_AND_HTTPS_SETUP_GUIDE.md`, `BACKUP_RESTORE_VERIFICATION.md`, `MONITORING_AND_OPERATIONS_GUIDE.md`, `PHASE_20_GRAND_LAUNCH_HANDOFF.md`).

## [0.18.0] — 2026-12-23 (Phase 18 — Final QA, Formal Lighthouse, Native MongoDB Transactions & SEO)

### Added & Improved

- Added `min-h-[85vh]` to `RouteFallback()` (`client/src/App.jsx`), cutting lazy-route Mobile CLS by up to **97%** (`0.752 → 0.021` on `/schemes`) and lifting Desktop Lighthouse Performance to **`93–100`** across every route.
- Upgraded `reverseTransaction()` (`server/src/modules/development/development.service.js`) to use native MongoDB multi-document ACID transactions (`session.withTransaction`) on replica sets (including Atlas) with clean standalone CAS + compensating rollback fallback.
- Added SEO & metadata foundations: `client/public/robots.txt` (blocking private/auth/admin routes), `client/public/sitemap.xml` (`30` public routes), Open Graph + `theme-color` tags in `client/index.html`, and dynamic per-route `document.title` in `AppShell.jsx`.
- Installed project-local `lighthouse` (`0` vulnerabilities) and ran formal mobile & desktop production-build audits (`100` A11y / `96` BP across all 14 audits; `100` SEO on all public routes).
- Achieved a **clean single unified `16/16` live-Atlas Playwright E2E run** (`1.4m`, `0` failures, `0` retries).
- Created 14 Phase 18 reports (`MASTER_REQUIREMENTS_TRACEABILITY_MATRIX.md`, `FINAL_UI_UX_AUDIT.md`, `FINAL_FUNCTIONAL_ACCEPTANCE_REPORT.md`, `FINAL_ACCESSIBILITY_REPORT.md`, `LIGHTHOUSE_PERFORMANCE_REPORT.md`, `FINAL_BILINGUAL_CONTENT_AUDIT.md`, `LOW_BANDWIDTH_OPTIMIZATION_REPORT.md`, `SEO_AND_METADATA_AUDIT.md`, `FINANCIAL_TRANSACTION_VERIFICATION.md`, `INTEGRATION_STATUS_REGISTRY.md`, `ANTHEM_ASSET_REQUIREMENTS.md`, `FINAL_OWNER_ACTION_CHECKLIST.md`, `PRODUCTION_READINESS_REPORT.md`, `PHASE_19_INFRASTRUCTURE_HANDOFF.md`).

## [0.17.0] — 2026-12-23 (Phase 17 — Comprehensive Security, WCAG 2.2 AA Accessibility, Performance & QA Audit)

### Fixed

- Darkened `--color-status-pending` (`#9a6300` → `#7a4c00` in `client/src/index.css`) to achieve ~`6.1:1` contrast (resolved all `axe-core` `color-contrast` violations across `/heritage` and `/map`).
- Enlarged `/login` password visibility toggle button (`w-9`, `36px × 42px` in `LoginPage.jsx`) to satisfy WCAG 2.5.8 target size (`0` `target-size` violations).
- Moved desktop navigation breakpoint from `lg:` (`1024px`) → `xl:` (`1280px`) in `AppShell.jsx`, eliminating the `70px` horizontal overflow at `1024px` (`0` overflow across all `9` viewports `320px`–`1920px`).

### Added

- Installed `@axe-core/playwright` (`0` vulnerabilities) and ran full WCAG 2.2 AA scans (`11/11` views → `0` violations post-fix).
- Created 11 Phase 17 audit reports: `COMPREHENSIVE_SECURITY_AUDIT.md`, `OWASP_SECURITY_CHECKLIST.md`, `ACCESSIBILITY_AUDIT_REPORT.md`, `WCAG_2_2_AA_CHECKLIST.md`, `LIGHTHOUSE_PERFORMANCE_REPORT.md`, `MOBILE_RESPONSIVENESS_REPORT.md`, `FULL_FUNCTIONAL_QA_REPORT.md`, `AI_SAFETY_AUDIT_REPORT.md`, `FINANCIAL_INTEGRITY_AUDIT.md`, `PRIVACY_AND_DATA_PROTECTION_AUDIT.md`, `PRE_DOCKER_READINESS_CHECKLIST.md`, and `BUG_RESOLUTION_REPORT.md`.

## [0.16.0] — 2026-12-23 (Phase 16 — Unified Bilingual Search, Notifications & SALUGU AI SAHAYAKUDU)

### Added

- **Unified Bilingual Search** (`server/src/modules/search/`): English + Telugu Unicode + transliteration aliases, escaped regex, rate-limited `/api/v1/search` & `/suggestions`, weighted relevance ranking, strictly excludes private grievances, users, drafts, restricted culture, and withdrawn media.
- **Notifications** (`Notification.model.js`, `server/src/modules/notifications/`): owner-scoped in-app inbox, unread count, mark read / mark all read, sparse unique `idempotencyKey`, relative deep-links, honest unconfigured Email/SMS/WhatsApp/Push adapter status.
- **SALUGU AI SAHAYAKUDU** (`server/src/modules/ai/`): KB-only RAG assistant defaulting to **`kb_search_only`** (external Gemini disabled by default), prompt-injection refusal, Aadhaar/phone/email/IFSC PII scrubbing, abstention when unsupported, domain guards (Health `104`/`108`, Legal `15100`), zero conversation persistence.
- Admin intelligence monitor `GET /api/v1/admin/intelligence-status` (`analytics:read`, zero secrets exposed).
- Frontend routes & widgets: `/search` (`SearchPage.jsx`), `/notifications` (`NotificationsPage.jsx`), `/ai-assistant` (`AiAssistantPage.jsx`), floating `AiAssistantLauncher.jsx`, header search icon & authenticated bell badge.
- 10 new Phase 16 docs (`SEARCH_ARCHITECTURE.md`, `BILINGUAL_SEARCH_GUIDE.md`, `NOTIFICATION_ARCHITECTURE.md`, `NOTIFICATION_PROVIDER_SETUP.md`, `AI_ASSISTANT_ARCHITECTURE.md`, `RAG_KNOWLEDGE_BASE_POLICY.md`, `AI_PROMPT_SECURITY_POLICY.md`, `AI_PRIVACY_AND_RETENTION_POLICY.md`, `AI_PROVIDER_SETUP_GUIDE.md`, `AI_EVALUATION_REPORT.md`).
- `server/tests/phase16.integration.test.js` (`4/4` passing; total backend `15/15` files · `76/76`).

## [0.15.0] — 2026-12-23 (Phase 15 — Unified Admin Console, Security Hardening & Grand Launch Preparation)

### Added

- Unified Admin API (`server/src/modules/admin/admin.routes.js`): `/api/v1/admin/overview` (real counts, `reconciledTotalPaise: null`), `/verification-queue` (separate `verificationStatus`, `editorialStatus`, `culturalConsentStatus`), `/moderation`, read-only `/audit-logs` + formula-injection-safe CSV `/audit-logs/export`, `/anthem` (permanently `autoplayAllowed: false`, `rightsConfirmed` required, SSRF-checked), and `/settings/launch-intro`.
- Unified bilingual `/admin` console (`client/src/pages/AdminConsolePage.jsx`, lazy chunk `3.70 kB` gzip) with 6 role-aware tabs and quick shortcut from `/portal` for staff roles.
- Optional, skippable, reduced-motion-safe **Eastern Ghats Grand Launch Welcome** screen (`client/src/components/GrandLaunchWelcome.jsx`) showing once per session with Telugu/English toggle & optional Anthem trigger (zero autoplay).
- Added explicit strict production Helmet CSP (`KI-04` hardened) allowing `'self'`, `https://*.tile.openstreetmap.org`, and Google Fonts only.
- 9 new operations & launch docs: `ADMIN_USER_MANUAL.md`, `VERIFICATION_WORKFLOW_GUIDE.md`, `MODERATION_POLICY.md`, `BACKUP_AND_RECOVERY_GUIDE.md`, `PRODUCTION_DEPLOYMENT_GUIDE.md`, `INCIDENT_RESPONSE_PLAN.md`, `GRAND_LAUNCH_CHECKLIST.md`, `ANTHEM_INTEGRATION_GUIDE.md`, `FINAL_EXTERNAL_VERIFICATION_CHECKLIST.md`.
- `server/tests/admin.integration.test.js` (`5/5` passing; total backend `14/14` files · `72/72`).
- Playwright E2E Test #15 (`Grand Launch Welcome` + `Escape` dismissal + `/admin` unauth redirect).

### Resolved Live on Atlas

- Closed `KI-11`: live strict-TLS connection verified to `salugu360` via `117.252.52.167/32`; executed idempotent `seed:heritage` twice (`10` inserted → `0` dupes) and live `fix:sickle-cell` (`matched: 1, modified: 1`).

## [0.14.0] — 2026-12-23 (Phase 14 — Culture, Heritage, Media, Responsible Tourism, Anthem Architecture & Interactive GIS)

### Added

- Models: `HeritageArticle`, `CulturalEvent`, `MediaAlbum`, `MediaAsset` (metadata only — no binaries in MongoDB), and `GeographicFeature` (`2dsphere` WGS84 GeoJSON validator).
- Backend APIs: `/api/v1/heritage/*` (museum, festivals, oral history consent/withdrawal, tourism, sources, anthem slot), `/api/v1/media/*` (`mediaSecurity.js` magic-byte/SVG/traversal/SSRF validator + Cloudinary-ready adapter stub), and `/api/v1/gis/*` (honest `KI-01` summary + sensitive-feature filter).
- Idempotent seed `seedHeritage.js` (`10` regional/national awareness guides, `0` fake Salugu events/oral histories/photos/GIS markers) and safe targeted updater `fixSickleCellCopy.js`.
- Persistent **Official Mana Salugu Anthem** player (`AnthemContext`, `AnthemPlayer`, `AnthemSection`, `anthem.config.js`) with zero autoplay, seek, volume/mute, repeat, bilingual lyrics/credits drawer, and reduced-motion-safe visualizer — awaiting owner's authorized Telugu song, lyrics & artwork.
- Installed `leaflet@1.9.4` + `react-leaflet@5.0.0` (React 19 compatible, `0` audit vulns, lazy `vendor-map` chunk `45.29 kB` gzip).
- Bilingual frontend routes: `/culture`, `/heritage`, `/heritage/:slug`, `/festivals`, `/tourism`, `/gallery`, `/gallery/:slug`, `/map` (OSM ODbL attribution, tile-error fallback, accessible list alternative, honest `KI-01` regional framing).
- 7 new docs: `CULTURAL_HERITAGE_SOURCE_REGISTRY.md`, `CULTURAL_CONSENT_POLICY.md`, `GIS_DATA_DICTIONARY.md`, `GIS_VERIFICATION_CHECKLIST.md`, `MEDIA_UPLOAD_SECURITY_POLICY.md`, `RESPONSIBLE_TOURISM_GUIDELINES.md`, `SALUGU_FIELD_DATA_COLLECTION_TEMPLATE.md`.
- `server/tests/phase14.integration.test.js` (`7/7` passing; total backend `13/13` files · `67/67`).

### Fixed

- Corrected Sickle Cell Disease oversimplification in `communityResources.data.js` (`HbSS`, `HbSC`, and `HbS/beta-thalassemia`, distinct from `HbAS` trait), keeping `pending_verification`.
- Added compensating rollback in `reverseTransaction()` (`development.service.js`) if `FinancialTransaction.create()` throws midway after atomic CAS update.
- Switched `media.routes.js` to named `{ rateLimit }` import from `express-rate-limit`.

## [0.13.0] — 2026-12-23 (Phase 13 — Education, Agriculture, Health & Tribal Community Development)

### Added

- Added reusable `CommunityResource` (`7` domains) and `CommunityInstitution` models exported from `server/src/models/index.js`.
- Seeded **`21` bilingual guides** idempotently (`seedCommunity.js`, `npm --prefix server run seed:community`, `0` duplicates on re-run; `pending_verification` pending specialist review) across Education, Youth/Exams (incl. MERN/Python/AI roadmap), ASR Agriculture (coffee/pepper/millets/MFP), Economy/MSME, Health (Sickle Cell Trait vs Disease), Women (`181`), and Child Welfare (`1098`). Kept `community_institutions` honestly empty (`0`).
- Implemented `/api/v1/community/*` (`community.routes.js`) and 8 bilingual lazy-loaded frontend routes (`/education`, `/youth`, `/agriculture`, `/livelihoods`, `/health`, `/women-empowerment`, `/child-welfare`, `/community-resources`).
- Created 5 Phase 13 registries (`COMMUNITY_RESOURCE_SOURCE_REGISTRY.md`, `HEALTH_CONTENT_REVIEW_CHECKLIST.md`, `AGRICULTURE_CONTENT_VERIFICATION_CHECKLIST.md`, `EDUCATION_AND_YOUTH_RESOURCE_REGISTRY.md`, `IMAGE_ATTRIBUTION_REGISTRY.md`).
- Added `server/tests/community.integration.test.js` (`3` tests) and live Atlas E2E test #13 (`health-1280-te.png`, `health-1280-en.png`, `education-1280-en.png`).
- Updated OpenAPI 3.1 spec, `/api/v1/status`, and `home.phaseBadge` to `0.13.0` / Phase 13.

### Security Fixed

- Upgraded `reverseTransaction()` in `development.service.js` to atomic `findOneAndUpdate` compare-and-swap preventing concurrent duplicate financial reversals (verified via `Promise.all` → `[200, 409]`).

## [0.12.0] — 2026-12-22 (Phase 12 — Development & Financial Transparency)

### Added

- Extended `DevelopmentProject` model (`18` canonical categories + exact integer-paise stages, `null ≠ ₹0`, `editorialStatus`, `versionHistory`) and added `FundingSource` and append-only `FinancialTransaction` (`idempotencyKey`, traceable `reversalOfId`) exported from `server/src/models/index.js`.
- Implemented `server/src/modules/development/` (`money.utils.js`, `development.data.js`, `development.validators.js`, `development.service.js`, `development.routes.js`) covering `/api/v1/development/*` (projects, dashboard with zero double-counting, 18 categories, 9 funding guides linked to `egramswaraj.gov.in`, `auditonline.gov.in`, `fincomindia.nic.in`, `panchayat.gov.in`, `nrega.nic.in`, `tribal.nic.in`, `itdapaderu.com`, Maker-Checker verify/publish, duplicate-blocked transactions & reversals).
- Installed `recharts` (`0` vulnerabilities, lazy-split `vendor-charts` chunk) and implemented bilingual `DevelopmentPage` (`/development`, `/transparency`) & `DevelopmentDetailPage` (`/development/:slug`) with exact Indian currency formatting (`client/src/utils/currency.js`).
- Added `docs/FINANCIAL_DATA_DICTIONARY.md`, `docs/FINANCIAL_VERIFICATION_CHECKLIST.md`, and `docs/DEVELOPMENT_PROJECT_DATA_COLLECTION_TEMPLATE.md`.
- Added `server/tests/development.integration.test.js` (`3` tests) and Playwright E2E test #12 (`docs/evidence/development-1280-en.png`, `docs/evidence/transparency-1280-en.png`).
- Updated OpenAPI 3.1 spec, `/api/v1/status`, and `home.phaseBadge` to `0.12.0` / Phase 12.

### Fixed

- Switched `DevelopmentProject.description` to `optionalLocalizedTextSchema` so projects drafted without optional description validate cleanly.

## [0.11.0] — 2026-12-22 (Phase 11 — Government Schemes & Citizen Services Directory)

### Added

- Extended `Scheme` model non-destructively (separate operational, editorial & verification statuses, `eligibilityTags`, `sourceReferences`, `versionHistory`) and added `CitizenService` model (`server/src/models/CitizenService.model.js`).
- Created idempotent `$setOnInsert` seed `seedSchemes.js` (`npm --prefix server run seed:schemes`) seeding **`18` bilingual schemes** across all `18` canonical categories (`pending_verification` for amounts/deadlines) and **`15` verified official Citizen Services portals** (`meeseva.ap.gov.in`, `meebhoomi.ap.gov.in`, `epdsap.ap.gov.in`, `sspensions.ap.gov.in`, `pgrs.ap.gov.in`, `jnanabhumi.ap.gov.in`, `scholarships.gov.in`, `nrega.nic.in`, `rtionline.gov.in`, `andhrapradesh.nalsa.gov.in`, `apssdc.in`, `swavlambancard.gov.in`, `tribal.nic.in`).
- Implemented `server/src/modules/schemes/` (`/api/v1/schemes/*`) including bilingual search, 18-category counts, stateless zero-PII advisory eligibility guide (`POST /eligibility`), citizen services directory (`GET /services`), Maker-Checker verification (`403 SELF_VERIFICATION_BLOCKED`), and `AuditLog`.
- Implemented bilingual `SchemesDirectoryPage` (`/schemes`) and `SchemeDetailPage` (`/schemes/:slug`) with 3 accessible tabs, 18 category chips, minimal-data Eligibility Guide, and 15 Citizen Service cards.
- Added `server/tests/schemes.integration.test.js` (`3` tests) and live Atlas-backed Playwright E2E test #11 (`docs/evidence/schemes-1280-en.png`, `docs/evidence/services-1280-en.png`).
- Updated OpenAPI 3.1 spec, `/api/v1/status`, and `home.phaseBadge` to `0.11.0` / Phase 11.

### Security Fixed

- Hardened `CommunityProposal` tracking against enumeration: added SHA-256 `lookupTokenHash` (`select: false`), one-time CSPRNG `lookupToken`, and replaced bare `GET /governance/proposals/track/:trackingCode` with `POST /governance/proposals/track` (`{ trackingCode, lookupToken }`). Updated `GramSabhaPage.jsx`, `apiClient.js`, and `governance.integration.test.js`.

## [0.10.0] — 2026-12-22 (Phase 10 — Gram Sabha & Panchayat Governance Digital Centre)

### Added

- Added 3 Mongoose 9 models (`GramSabhaMeeting`, `Resolution`, `CommunityProposal`) exported from `server/src/models/index.js` with strict immutability (`isBindingGramSabhaDecision: false`), `versionHistory`, and verification metadata.
- Implemented `server/src/modules/governance/` (`/api/v1/governance/*`) covering published meetings & archive, resolutions, informal non-binding citizen proposals (`PRP-YYYY-NNNNNN` tracking, moderation workflow), 9-tier governance hierarchy (`governance.data.js`, pending verification on unknown contacts), 12 GPDP thematic priority domains (no fabricated budgets), and 4-step social audit awareness guide.
- Implemented bilingual `GramSabhaPage` (`/gram-sabha`) with 5 accessible tabs, honest empty states (zero fabricated meetings/resolutions), non-binding distinction notice, RTI/MGNREGA/PESA cross-links, and footer navigation link in `AppShell.jsx`.
- Added `server/tests/governance.integration.test.js` (`3` tests) and Playwright Chrome E2E test #10 (`docs/evidence/gram-sabha-1280-en.png`, `docs/evidence/governance-dir-1280-en.png`).
- Updated OpenAPI 3.1 spec, `/api/v1/status`, and `home.phaseBadge` to `0.10.0` / Phase 10.

## [0.9.0] — 2026-12-22 (Phase 9 — Tribal Constitutional & Legal Rights Centre)

### Added

- Extended `LegalSource` and `LegalArticle` Mongoose schemas non-destructively with `editorialStatus`, `articleNumbers`, `tags`, `jurisdiction`, `commencementDate`, `amendmentStatus`, `authorityToApproach`, `documentsMayBeRequired`, `caseStudies` (`isIllustrative: true`), `timeline`, `versionHistory`, `featured`, and bilingual text indexes.
- Created `server/src/seeds/legalSources.data.js` (`14` verified official `.gov.in` / `.nic.in` sources), `server/src/seeds/legalArticles.data.js` (`12` comprehensive bilingual EN/TE guides covering Constitution Preamble/Articles `14–25`, `29`, `46`, `243M`, `244`, `275(1)`, `330–342`, Fifth Schedule & TAC, NCST, Dedicated 1/70 Awareness Centre, _Samatha v. State of AP (1997)_, PESA 1996 & AP PESA Rules 2011, FRA 2006, SC/ST PoA 1989, RTI 2005, MGNREGA 2005, RTE 2009, Legal Services Authorities Act 1987 `15100`, RFCTLARR 2013), and idempotent `$setOnInsert` script `seedLegal.js` (`npm --prefix server run seed:legal`).
- Implemented `server/src/modules/legal/` (`/api/v1/legal/*`) with search, category/article/verification filtering, Constitution Explorer index, citizen rights-assistance guidance, primary sources registry, editorial drafts, version history, strict Maker-Checker self-verify blocking, and `AuditLog`.
- Implemented bilingual `RightsCentrePage` (`/rights`) with 4 accessible tabs (Legal Library, Constitution Explorer with 5th vs 6th & GS vs GP tables, Citizen Rights Guide with `15100`, Primary Sources Registry) and `RightsDetailPage` (`/rights/:slug`) with historical timeline, illustrative case studies, expandable FAQs, and official source cards.
- Added `server/tests/legal.integration.test.js` (`4` tests) and live Atlas-backed Playwright Chrome E2E test #9 (`docs/evidence/rights-centre-1280-en.png`, `docs/evidence/rights-170-detail-1280-en.png`).
- Updated OpenAPI 3.1 spec, `/api/v1/status`, and `home.phaseBadge` to `0.9.0` / Phase 9.

### Fixed

- Added `optionalLocalizedTextSchema` in `LegalArticle.model.js` so optional bilingual fields (`practicalExample`, `limitations`, `authorityToApproach`) pass Mongoose validation when omitted.
- Separated `updateArticleSchema` from `createArticleSchema` in `legal.validators.js` so partial `PATCH` updates never overwrite `sourceIds` with empty defaults.
- Fixed logout redirect race condition in `PortalPage.jsx` (`navigate('/', { replace: true })` before clearing auth state).

## [0.8.0] — 2026-12-22 (Phase 8 — Smart Citizen Grievance System & Live Atlas Verification)

### Added

- Implemented `server/src/modules/grievances/` (`grievances.validators.js`, `grievances.service.js`, `grievances.routes.js`) mounted at `/api/v1/grievances` covering guest submission (`POST /guest`), PIN-based public tracking (`POST /track`), citizen submission (`POST /`), own grievances (`GET /mine`), feedback (`POST /:id/feedback`), reopen (`POST /:id/reopen`), ward-scoped staff list/detail/analytics (`GET /`, `GET /analytics`, `GET /:id`), assignment (`PATCH /:id/assign`), lifecycle transitions (`PATCH /:id/status`), and internal/public notes (`POST /:id/notes`).
- Added CSPRNG tracking code (`SLG-YYYY-NNNNNN`) + one-time `lookupToken` stored solely as SHA-256 hash (`select: false`), `isOfficialGovtLinked: false`, `grievanceRateLimiter` (`20 req / 15m`), internal note stripping on public/citizen views, `GrievanceHistory`, and `AuditLog`.
- Implemented bilingual `GrievancesPage` (`/grievances`) with Submit/Track accessible tabs, 15 grievance categories, privacy consent, official-portal separation disclaimer, one-time receipt copy card, and public status timeline.
- Extended `client/src/api/apiClient.js` with `submitGuestGrievance`, `submitAuthGrievance`, `trackGrievance`, and `fetchMyGrievances`.
- Added `server/tests/grievances.integration.test.js` (4 isolated `mongodb-memory-server` tests) and Playwright Chrome E2E test #8 (`/grievances` submit, receipt, track, `360px` overflow).
- Updated OpenAPI 3.1 spec, `/api/v1/status`, and `home.phaseBadge` to `0.8.0` / Phase 8.

### Fixed & Verified

- **Resolved `KI-07`:** Confirmed live MongoDB Atlas connection to `salugu360` after owner added `59.88.214.58/32` (`PING: { ok: 1 }`, seed counts `1/30/12/3/0`, zero duplicates).
- Fixed `WardDetailPage` labels in both languages (`wards.populationLabel` → `Ward Population` / `వార్డు జనాభా`, `wards.householdsLabel` → `Ward Households` / `వార్డు కుటుంబాలు`).
- Restored `authRateLimiter` alongside `grievanceRateLimiter` in `server/src/middleware/rateLimit.js`.

## [0.7.0] — 2026-12-22 (Phase 7 — Ward Management & Representative Dashboard)

### Added

- Implemented `server/src/modules/wards/` (`GET /wards`, `GET /wards/:wardNumber`, `POST /wards`, `PATCH /wards/:id`, `GET /wards/:id/dashboard`) with strict `scopeToWard()` cross-ward isolation, Maker-Checker self-verification blocking, aggregate indicators (zero citizen/household PII), and `AuditLog`.
- Implemented bilingual `WardsDirectoryPage` (`/wards`), `WardDetailPage` (`/wards/:wardNumber`), and role-protected `WardDashboardPage` (`/ward-admin`).
- Added `server/tests/wards.integration.test.js` (5 isolated `mongodb-memory-server` tests) and Playwright E2E test #7 (`/wards`, mocked `/wards/1`, `/ward-admin` redirect, 360px overflow).
- Updated OpenAPI 3.1 spec to `0.7.0`.

### Fixed

- Fixed extra space before comma in `PortalPage.jsx` greeting (`Welcome, {name}`).
- Documented exact Atlas shard diagnostic (`59.88.214.58/32`, TCP `27017` OK on all 3 shards, TLS `SSL alert 80` before auth).

## [0.6.0] — 2026-12-22 (Phase 6 — Admin User Governance, Password Reset & Citizen Portal)

### Added

- Added `server/src/modules/users/` (`GET /users`, `GET /users/roles`, `GET /users/:id`, `PATCH /users/:id/status`, `PATCH /users/:id/role`) with strict RBAC (`users:read`, `users:manage`, Super Admin `roles:manage`), self-suspend guard, **`LAST_SUPER_ADMIN` protection (`409`)**, ward ID existence validation, immediate refresh-token revocation, and full `AuditLog` entries.
- Added single-use 15-minute expiring CSPRNG password reset tokens (SHA-256 hash stored, `select: false`, `toJSON`-stripped) via `POST /api/v1/auth/forgot-password` (uniform anti-enumeration response, rate-limited, zero unauthorized emails) and `POST /api/v1/auth/reset-password`.
- Added bilingual `ForgotPasswordPage` (`/forgot-password`), `ResetPasswordPage` (`/reset-password`), `Forgot password?` link on `LoginPage`, and full editable Citizen Portal profile form (`fullName`, `phone`, `preferredLang` live language sync) in `PortalPage`.
- Added `server/tests/users.integration.test.js` (6 isolated `mongodb-memory-server` tests) and expanded Playwright E2E test #6 (forgot/reset/portal profile edit/logout).
- Updated OpenAPI 3.1 spec to `0.6.0`.

## [0.5.0] — 2026-12-22 (Phase 5 — Core Public Pages & Diagnostic Cleanup)

### Added

- Implemented bilingual Phase 5 core public pages under `client/src/pages/public/`: `AboutPage` (`/about`), `ProfilePage` (`/profile`, live API), `DemographicsPage` (`/demographics`, explicit village `584765` vs GP `212197` warning), `EmergencyPage` (`/emergency`, statutory `112/108/100/101/104/1098/181/1930` click-to-call helplines), `DataSourcesPage` (`/data-sources`, live `/verification-summary` table + approved primary repos), and reusable `LegalInfoPage` powering `/privacy`, `/terms`, `/accessibility`, and `/disclaimer`.
- Added reusable editorial `PageHeader` with illustrative Eastern Ghats SVG contour motif and breadcrumb navigation.
- Extended `client/src/api/apiClient.js` with `fetchVerificationSummary`, `fetchPublicSettings`, and `fetchPublicAnnouncements`.
- Updated `AppShell.jsx` navigation & footer links, lazy-loaded all Phase 5 routes in `App.jsx`, and updated `en.json` / `te.json` with full bilingual strings.
- Added `docs/BUG_RESOLUTION_REPORT.md` documenting the 142-problem investigation, root causes, fixes, and Atlas TLS alert 80 diagnostics.

### Fixed

- Resolved 26 Prettier formatting issues, 82 Markdownlint formatting issues, and added `.vscode/settings.json` for confirmed Tailwind CSS v4 `@theme` editor false positive.
- Fixed relative import path in `AboutPage.jsx` (`../../components/ui/PageHeader`).
- Expanded `client/package.json` lint script to include `tests e2e`.

## [0.4.0] — 2026-12-22 (Phase 4 — Auth, RBAC & Design System Polish)

### Added

- JWT access token (`15m`) + rotating HttpOnly refresh cookie (`7d`, SHA-256 stored hash + replay detection) auth backend (`server/src/modules/auth/*`, `server/src/utils/jwt.js`).
- `authenticate`, `authorize(permission)`, and `scopeToWard()` middleware (`server/src/middleware/auth.js`), `recordAuditLog()` (`server/src/middleware/audit.js`), and Express 5-safe `sanitizeBody()` (`server/src/middleware/sanitize.js`).
- Strict Zod v4 auth schemas blocking role self-assignment and requiring DPDP `privacyAccepted: true`, plus DPDP self-service `DELETE /api/v1/auth/me` PII anonymization.
- Frontend in-memory access token storage with single-flight `/auth/refresh` interceptor (`client/src/api/apiClient.js`), `AuthContext` + `useAuth.js`, `ProtectedRoute.jsx`, reusable `Button` & `FormField` components.
- Bilingual Telugu & English `LoginPage`, `RegisterPage`, and protected `PortalPage` with DPDP consent toggle and account deletion confirmation.
- Expanded `auth.integration.test.js` (`11` tests: consent, escalation, duplicate, wrong password, NoSQL payload, rotation, replay, expired/wrong-type token, logout revocation, RBAC, cross-ward isolation, DPDP deletion) and Playwright E2E test #5 (`/login`, `/register`, `/portal` redirect, 360px overflow).
- Updated OpenAPI 3.1 spec to `0.4.0` documenting all 7 `/api/v1/auth` endpoints.

### Fixed & Polished

- Updated `home.phaseBadge` to `Phase 4 · Auth, RBAC & Live DB` and localized the `pending_verification` notice in Telugu on `HomePage.jsx`.
- Replaced deprecated Mongoose `new: true` with `returnDocument: 'after'` in `auth.service.js`.
- Removed unused `_maxAge` destructuring in `auth.routes.js`.
- Added non-sensitive `localStorage` session hint flag (`salugu360_has_session`) to eliminate noisy anonymous `/auth/refresh` 401 console errors.
- Added `vendor-forms` manual chunk in Vite build.

## [0.3.0] — 2026-12-22 (Phase 3 + Phase 2 Gap Closure)

### Added

- Completed all 16 Tier-1 Mongoose 9 models (`Announcement`, `AuditLog`, `VerificationRecord`, `Setting` + `index.js` barrel alongside the 13 existing models).
- Added Express 5-safe Zod v4 validation middleware (`server/src/middleware/validate.js`).
- Added pagination & allowlisted sort helper (`server/src/utils/pagination.js`) and CSPRNG tracking/token helper (`server/src/utils/trackingCode.js`).
- Added canonical RBAC catalog (`30` permissions, `12` roles) and safe idempotent `$setOnInsert` seed script (`server/src/seeds/seedFoundation.js`).
- Connected `GET /api/v1/public/panchayat` to live MongoDB `salugu360` with graceful fallback.
- Added `GET /api/v1/public/verification-summary`, `GET /api/v1/public/settings` (`isPublic: true` only), and validated `GET /api/v1/public/announcements`.
- Added isolated `mongodb-memory-server` integration tests (`server/tests/db.integration.test.js`) and client localization parity unit tests (`client/tests/locales.test.js`).
- Added Playwright automated browser E2E suite (`client/e2e/app.spec.js`) across 6 viewports (`360px`–`1920px`) with screenshot capture in `docs/evidence/`.
- Added `docs/IMPLEMENTATION_ROADMAP.md`, `docs/SECURITY_AUDIT.md`, `docs/TEST_REPORT.md`, `docs/KNOWN_ISSUES.md`, and `docs/CHANGELOG.md`.

### Fixed & Improved (Phase 2 Gaps Resolved)

- Upgraded `i18next` (`27.2.16`) + `react-i18next` (`18.0.4`) resolving `GHSA-6jcc-5g8w-32mx` (**0 client prod & dev vulnerabilities**).
- Upgraded `vitest` (`5.1.2`) in both `server/` and `client/` clearing critical `tinypool` and moderate `@vitest/mocker` dev advisories (**0 server prod & dev vulnerabilities**).
- Installed `eslint-plugin-react`, restored strict `no-unused-vars`, and split `useAccessibility.js` from `AccessibilityContext.jsx` (**0 ESLint errors, 0 warnings**).
- Implemented route-level `React.lazy()` code splitting + Vite `manualChunks` (**eliminated >500 kB chunk warning**; entry `74.70 kB` gzip).
- Replaced deprecated `doc.validateSync()` calls in `server/tests/models.test.js` with `await doc.validate()`.

## [0.2.0] — 2026-12-22 (Phase 2)

- Scaffolded `server/` (Express 5 + Mongoose 9 + Swagger + Pino + Helmet + CORS + Rate Limit) and `client/` (React 19 + Vite + Tailwind v4 `@theme` + EN/TE `i18next` + A11y controls).
- Verified live MongoDB Atlas (`salugu360`) connection and `.env` Git exclusion.

## [0.1.0] — 2026-12-22 (Phase 0 & Phase 1)

- Completed approved 48-deliverable Master Blueprint, ADRs, DB Schema Spec, RBAC Matrix, Data Collection Checklist, and Legal Content Sources Registry.
