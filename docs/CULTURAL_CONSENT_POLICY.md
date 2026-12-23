# Cultural Consent & Oral History Policy — SALUGU 360°

> **Phase:** Phase 14 (`v0.14.0`)

## Core Principles

Government sources alone **do not** establish community consent for publishing traditional, sacred, or community-owned knowledge. SALUGU 360° strictly separates three independent statuses on every `HeritageArticle` and `MediaAsset`:

1. **Source Verification (`verification.status`)** — `pending_verification` | `verified` | `outdated` | `archived`
2. **Cultural Consent (`culturalConsentStatus`)** — `not_applicable` | `pending` | `obtained` | `restricted` | `withdrawn`
3. **Editorial Publication (`editorialStatus`)** — `draft` | `in_review` | `verified` | `published` | `withdrawn` | `archived`

## Mandatory Safeguards

- **Zero auto-publication:** Contributed elder interviews, village memories, songs, and photographs always enter as `draft`.
- **Sacred & restricted knowledge:** Records flagged `isRestricted: true` are permanently hidden from public APIs and blocked from publication.
- **Minors:** Any oral history or media record with `involvesMinor: true` **requires** a documented `guardianConsentRef`.
- **Right to withdraw:** Calling `POST /api/v1/heritage/articles/:id/withdraw` or `POST /api/v1/media/assets/:id/withdraw` immediately removes the record from public endpoints and records an append-only `AuditLog` entry.
- **Attribution:** Contributors, elders, and photographers are credited accurately unless anonymity is requested.
- **Official Mana Salugu Anthem:** Only rights-cleared audio, lyrics, and artwork provided by the project owner will be enabled. Autoplay is permanently disabled.
