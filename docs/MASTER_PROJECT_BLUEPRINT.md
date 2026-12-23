# Master Project Blueprint (Repository Summary) — SALUGU 360°

> **Approved Phase 0 Master Document.** Full 48-deliverable planning artifact was reviewed and approved on December 22, 2026. This file keeps the core contract synchronized inside the repository.

## Identity & Boundaries

- **Name:** SALUGU 360° — _Every Home. Every Voice. Every Ward._
- **Location:** Salugu Gram Panchayat _(Paderu Mandal, ASR District, AP — pending official verification)_
- **Initiative Type:** Independent digital governance initiative (not an official govt site)
- **Languages:** Telugu (`te`) & English (`en`); extensible for community-consulted local tribal languages

## MVP Scope (Release 1 — Vertical Slices)

1. Bilingual design system + WCAG 2.2 AA toolbar (Tailwind v4 `@theme`: Forest `#123524`, Terracotta `#B84A2D`, Ivory `#FAF7F2`, Gold `#9A7426`, `Noto Sans Telugu` + `Plus Jakarta Sans`/`Inter`)
2. 12–14 Core Public Pages (Home, About, Profile, Demographics, Wards + Detail, Representatives/Officials, Grievance Portal, Tribal Rights Centre, Schemes Directory, Gram Sabha Notices, Development Projects, Emergency, Data Sources & Verification, Legal Pages)
3. Auth & RBAC (JWT 15m + HttpOnly refresh cookie + 12-role schema + ward scoping)
4. Smart Grievance Lifecycle (Guest `trackingCode + PIN` + Registered + SLA + Attachments + Audit Timeline + Feedback/Reopen)
5. Admin & Verification Console (Maker-Checker legal/data approval, real DB analytics, audit logs)
6. Unified bilingual search + optional transactional email notifications (Resend/Brevo)

## Post-MVP Expansion

- **V2:** Agriculture/Coffee/Millets/MFP, Education/Youth/Jobs, Women/Children/Senior/PwD, Healthcare awareness, Culture/Heritage (consent-gated), Galleries, Events, Downloads, Citizen Services tracker, Advisory eligibility checker, Community proposals.
- **V2.5:** Verified Leaflet GIS boundaries, lazy Three.js/R3F v9 Eastern Ghats visualization (static fallback), cached Open-Meteo weather, PWA offline public cache.
- **V3:** Salugu AI Sahayak (Gemini `@google/genai` grounded on verified public KB only — zero PII on free tier), TRAI DLT SMS / WhatsApp Business API, optional Socket.IO, Docker Compose + CI/CD, multi-Panchayat expansion.

## Companion Documents

- [ARCHITECTURE_DECISIONS.md](ARCHITECTURE_DECISIONS.md)
- [DATABASE_SCHEMA.md](DATABASE_SCHEMA.md)
- [ROLE_PERMISSION_MATRIX.md](ROLE_PERMISSION_MATRIX.md)
- [DATA_COLLECTION_CHECKLIST.md](DATA_COLLECTION_CHECKLIST.md)
- [LEGAL_CONTENT_SOURCES.md](LEGAL_CONTENT_SOURCES.md)
- [PROJECT_STATUS.md](PROJECT_STATUS.md)
