# SALUGU 360°

> **Every Home. Every Voice. Every Ward.**
> *Connecting Communities. Protecting Rights. Transforming Governance.*

An independent, bilingual (**Telugu + English**), production-oriented **MERN Stack** digital governance ecosystem built for **Salugu Gram Panchayat**, Alluri Sitharama Raju District, Andhra Pradesh, India.

> **Disclaimer:** SALUGU 360° is an **independent digital governance initiative** unless formal government authorization is obtained. It is **not** an official government website, does not issue official certificates, and digital polls/suggestions here do not constitute legally binding Gram Sabha decisions.

---

## Core Mission

Connect citizens, habitations/wards, Gram Sabha, tribal communities, farmers, women, youth, students, senior citizens, persons with disabilities, SHGs, and local institutions through:

- **Verified-First Public Information** (`sourceTitle`, `sourceUrl`, `lastVerifiedDate`, `verificationStatus`)
- **Smart Citizen Grievance Lifecycle** (guest + registered, ward-scoped, auditable)
- **Tribal Constitutional & Legal Rights Centre** (PESA, FRA, Regulation 1/1970, Fifth Schedule, RTI, SC/ST PoA, MGNREGA)
- **Government Schemes, Gram Sabha & Development Transparency**
- **Rural-First Accessibility & Performance** (WCAG 2.2 AA, Telugu-first typography, budget Android ready)

## Technology Stack (Approved)

- **Frontend:** React 19 · Vite · JavaScript ES6+ · Tailwind CSS v4 · React Router · TanStack Query v5 · React Hook Form · Zod v4 · `i18next` · Recharts · Leaflet (V2.5) · React Three Fiber v9+ (optional lazy V2.5)
- **Backend:** Node.js LTS · Express 5 · REST `/api/v1/` · JWT (15m) + rotating HttpOnly refresh cookie · `bcryptjs` · Zod v4 · Helmet · Rate Limiting · `pino` · Swagger/OpenAPI
- **Database:** MongoDB (Atlas M0 `ap-south-1` recommended for dev/pilot) · Mongoose 9
- **Testing & Quality:** ESLint · Prettier · Vitest · React Testing Library · Supertest · Playwright · axe

## Documentation Index

| Document | Purpose |
| :--- | :--- |
| [docs/PROJECT_STATUS.md](docs/PROJECT_STATUS.md) | Live tracker of phases, completed work, unverified data, and next tasks |
| [docs/IMPLEMENTATION_ROADMAP.md](docs/IMPLEMENTATION_ROADMAP.md) | Vertical-slice roadmap from Phase 0 through Phase 20 |
| [docs/TEST_REPORT.md](docs/TEST_REPORT.md) | Automated unit, DB integration, API, and Playwright browser test evidence |
| [docs/SECURITY_AUDIT.md](docs/SECURITY_AUDIT.md) | Dependency audit status, HTTP hardening, and pending security controls |
| [docs/CHANGELOG.md](docs/CHANGELOG.md) | Chronological release and phase history |
| [docs/KNOWN_ISSUES.md](docs/KNOWN_ISSUES.md) | Active advisories, technical debt, and recently resolved items |
| [docs/MASTER_PROJECT_BLUEPRINT.md](docs/MASTER_PROJECT_BLUEPRINT.md) | High-level architecture, scope, sitemap, API domains, costs & roadmap |
| [docs/ARCHITECTURE_DECISIONS.md](docs/ARCHITECTURE_DECISIONS.md) | Formal Architecture Decision Records (ADR-001 to ADR-010) |
| [docs/DATABASE_SCHEMA.md](docs/DATABASE_SCHEMA.md) | Tier-1 MVP MongoDB schemas, indexes, validation & sub-schemas |
| [docs/ROLE_PERMISSION_MATRIX.md](docs/ROLE_PERMISSION_MATRIX.md) | 12-role RBAC + ward-scoping permission catalog |
| [docs/DATA_COLLECTION_CHECKLIST.md](docs/DATA_COLLECTION_CHECKLIST.md) | Official Salugu GP facts to verify before publishing |
| [docs/LEGAL_CONTENT_SOURCES.md](docs/LEGAL_CONTENT_SOURCES.md) | Primary-source registry & verification rules for Tribal Rights content |
| [.env.example](.env.example) | Environment variable template (never commit real `.env` files!) |

## Current Release Status (`v1.0.0-rc.1`)

**Phase 20 Complete — Release Candidate `v1.0.0-rc.1` Ready for Owner Acceptance & Grand Reveal!**

- **Platform Modules:** Public civic profile, Wards (`KI-01` pending), Smart Grievances, Tribal Constitutional & Legal Rights (`12` guides / `14` official `.gov.in` sources), Gram Sabha & Governance, Schemes (`18`) & Citizen Services (`15`), Development & Financial Transparency (exact integer paise, native MongoDB `session.withTransaction`), Community Development Hubs (`21` guides / `7` domains), Heritage Museum (`10` regional guides), Festivals, Tourism, Gallery, Interactive Leaflet GIS (`OSM ODbL`), Unified `/admin` Console, Grand Launch Welcome, Bilingual Global Search, In-App Notifications, **SALUGU AI SAHAYAKUDU** (`kb_search_only` default), and Official Mana Salugu Anthem player architecture (`KI-12` awaiting owner assets).
- **Verified Quality:** `0` lint errors · `76/76` backend tests · `1/1` client locale parity · `16/16` live-Atlas Playwright E2E · **`100/100` Lighthouse Accessibility** (`93–100` Desktop Perf, `86–92` Mobile Perf) · `0` `axe-core` WCAG 2.2 AA violations · `0` horizontal overflow (`320px`–`1920px`) · `0` production dependency vulnerabilities.
- **Infrastructure Ready:** Multi-stage Dockerfiles, Nginx reverse proxy + `X-Robots-Tag`, `docker-compose.yml` (`COMPOSE_EXIT=0`), SHA-pinned `.github/workflows/ci.yml`. *(Live Docker image builds await Docker Desktop startup — `KI-13`; hosted CI awaits GitHub push approval.)*
- **Open External Items (Honestly Preserved):** `KI-01`, `KI-08`, `KI-09`, `KI-10`, `KI-12`, `KI-13`.

## Quick Local Commands

```powershell
npm --prefix server run dev          # Express 5 API (http://localhost:5000/api/v1)
npm --prefix client run dev          # React 19 Vite app (http://localhost:5173)
npm --prefix server run test         # 15 isolated backend test suites (76 tests)
npm --prefix client run test         # EN/TE translation key parity
npm --prefix client run build        # Production bundle -> client/dist
npm --prefix client run test:e2e     # 16 real-Chrome Playwright tests
docker compose up --build -d         # Containerized stack (requires Docker Desktop)
```

## Learner Quick-Start Note (తెలుగు)

ఈ ప్రాజెక్ట్‌ను ఒకేసారి మొత్తం కాకుండా **చిన్న పూర్తి భాగాలుగా (Vertical Slices)** నిర్మిస్తాము. మొదట Phase 2 లో `client/` (React) మరియు `server/` (Express + MongoDB) ఫోల్డర్లను సృష్టిస్తాము. **ముఖ్య నియమం:** `.env` ఫైల్‌ను ఎప్పుడూ GitHub కు push చేయకండి!
