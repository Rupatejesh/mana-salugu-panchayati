# Architecture Decision Records (ADRs) — SALUGU 360°

All foundational architectural decisions agreed upon after Phase 0 review. Changes require an explicit new ADR approved by the project owner.

---

## ADR-001: Modular Monolith Over Microservices

- **Status:** Accepted
- **Context:** Single Gram Panchayat civic platform maintained initially by a solo learner-builder with free-tier hosting constraints.
- **Decision:** Build one `client/` SPA and one `server/` Express 5 API organized by domain modules (`modules/wards`, `modules/grievances`, etc.) with clean `route -> controller -> service -> model` separation.
- **Consequences:** Fast local dev, easy debugging, zero inter-service network overhead, and clean future extraction if needed. No Kubernetes or microservices.

## ADR-002: JavaScript ES6+ Paired With Zod v4 & JSDoc

- **Status:** Accepted
- **Context:** Project owner is learning MERN Stack; stack mandates JavaScript ES6+. Untyped JS risks contract drift across 28 API domains.
- **Decision:** Use pure JavaScript ES6+ (`"type": "module"`), paired with **Zod v4** for strict runtime validation on all API inputs/forms and **JSDoc** comments on shared services/utilities for IDE IntelliSense.
- **Consequences:** Preserves beginner clarity while giving strong runtime safety against malformed payloads and mass-assignment attacks.

## ADR-003: Strict Vertical-Slice MVP Before Full 45-Route Ecosystem

- **Status:** Accepted
- **Context:** Building all 45 public pages, 32 collections, GIS, 3D, AI, and Socket.IO simultaneously risks incomplete stubs and burnout.
- **Decision:** Release **MVP Core** first: bilingual shell, 12–14 core public routes, Wards, Smart Grievances, foundational Tribal Rights, Schemes, basic Projects, Announcements, Emergency, Legal/Verification pages, Admin console, and Auth/RBAC. Expand to V2/V3 in phases.
- **Consequences:** Earlier working, secure, community-testable software.

## ADR-004: Express 5 + Mongoose 9 + Node.js LTS

- **Status:** Accepted
- **Context:** Current stable MERN runtime versions as of Dec 2026.
- **Decision:** Use **Node.js LTS** (min v18+; Node 24/26 LTS preferred), **Express 5** (native rejected-promise handling), and **Mongoose 9**. Note: avoid mutating read-only `req.query` directly inside sanitization middleware in Express 5.
- **Consequences:** Modern security/runtime support and reduced async boilerplate.

## ADR-005: Tailwind CSS v4 (CSS-First `@theme`) + Editorial Civic Palette

- **Status:** Accepted
- **Context:** Tailwind v4 eliminates `tailwind.config.js` in favor of `@import "tailwindcss"; @theme { ... }`.
- **Decision:** Adopt Deep Forest Green (`#123524`), Terracotta (`#B84A2D`), Warm Ivory (`#FAF7F2`), Muted Gold (`#9A7426`), and `Noto Sans Telugu` paired with `Plus Jakarta Sans`/`Inter`.
- **Consequences:** Accessible, calm, culturally grounded UI without generic template fatigue.

## ADR-006: Auth & Guest Grievance Tracking Without Paid SMS OTP in MVP

- **Status:** Accepted
- **Context:** Commercial SMS in India requires TRAI DLT registration (~₹5,000–5,900/yr + per-SMS fees + GST).
- **Decision:** Support **email + password** (bcrypt cost 12, 15m JWT access token + rotating HttpOnly refresh cookie) for registered users/staff, and **no-login guest grievance submission** returning a unique `trackingCode` (`SLG-YYYY-NNNNNN`) + one-time `lookupToken` (hashed in DB).
- **Consequences:** ₹0/month messaging cost in MVP while preserving citizen privacy and rural accessibility. SMS/WhatsApp deferred to V3.

## ADR-007: Verified-First Provenance Sub-Schema & Multi-GP Root

- **Status:** Accepted
- **Context:** Trust depends on never presenting unverified numbers, village-only data as GP-wide totals, or sample data as fact.
- **Decision:** Embed `verification` (`status`, `sourceTitle`, `sourceUrl`, `lastVerifiedDate`, `reviewerId`, `nextReviewDate`) across all public civic collections. Include indexed `panchayatId` on tenant-scoped collections from Day 1.
- **Consequences:** Honest provenance badges everywhere in UI and clean future multi-Panchayat expansion.

## ADR-008: Strict AI Privacy Firewall (Zero Free-Tier PII)

- **Status:** Accepted
- **Context:** Google Gemini API free-tier terms permit prompts to be used for model improvement.
- **Decision:** Defer **Salugu AI Sahayak** to V3. When enabled, ground answers _only_ in Verified/Published public KB docs via RAG with a PII scrubber blocking phone/email/ID patterns. Never send citizen grievances or personal data to free-tier AI endpoints.
- **Consequences:** Protects vulnerable citizens while keeping core app 100% functional without AI.

## ADR-009: Privacy by Design Aligned With DPDP Act 2023 & DPDP Rules 2025

- **Status:** Accepted
- **Context:** MeitY notified DPDP Rules 2025 on Nov 13, 2025; full substantive compliance deadline is May 13, 2027.
- **Decision:** Collect minimum data (no Aadhaar, bank details, caste certificates, or medical records); provide bilingual unbundled consent checkboxes; implement self-service account deletion/anonymization and defined retention policies.
- **Consequences:** Ready ahead of India's statutory enforcement window.

## ADR-010: Progressive Enhancement for Heavy Visuals & Defer Socket.IO

- **Status:** Accepted
- **Context:** Rural Android devices have limited RAM/bandwidth, and Render free-tier web services sleep after 15 min idle.
- **Decision:** Defer Socket.IO (use REST polling/in-app + email). Defer Leaflet GIS until verified GeoJSON exists. Defer **Three.js / React Three Fiber v9+** (strictly v9 for React 19!) as an isolated lazy chunk with static fallback and `prefers-reduced-motion` support.
- **Consequences:** Fast initial load (`< 200 KB` JS budget target) and reliable mobile usability.
