# Verification Workflow Guide (Maker-Checker) — SALUGU 360°

## Three Strictly Separated Statuses

1. **Factual / Source Verification (`verification.status`):** `pending_verification` | `verified` | `outdated` | `archived`
2. **Editorial Publication (`editorialStatus`):** `draft` | `in_review` | `verified` | `published` | `withdrawn` | `archived`
3. **Cultural Consent (`culturalConsentStatus`):** `not_applicable` | `pending` | `obtained` | `restricted` | `withdrawn`

## Non-Negotiable Rules

- **No self-verification:** The creator (`authorId`) of a legal article, scheme, community guide, development project, heritage record, or GIS feature receives `403 SELF_VERIFICATION_BLOCKED` if they attempt to verify their own record.
- **No auto-verification of AI content:** Generated summaries or drafts always begin as `pending_verification`.
- **Specialist sign-off:** Medical/health, agricultural, and legal guides stay `pending_verification` until qualified subject-matter reviewers sign off.
- **Consent withdrawal overrides publication:** Withdrawing consent immediately removes cultural or media items from public APIs (`404`).
