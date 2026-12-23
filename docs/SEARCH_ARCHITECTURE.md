# Unified Search Architecture — SALUGU 360°

> **Phase:** Phase 16 (`v0.16.0`) · **Engine:** `mongodb_indexed_bilingual_fallback` (zero paid Atlas Search tier required)

- **Endpoint:** `GET /api/v1/search?q=<term>&category=<optional>&page=1&limit=15` (`120` req / `15m` rate limit)
- **Suggestions:** `GET /api/v1/search/suggestions`
- **Eligible Public Collections (9):** `legal_articles`, `schemes`, `citizen_services`, `community_resources`, `heritage_articles` (`isRestricted: false`, `withdrawalRequested: false`, consent ≠ `restricted`/`withdrawn`), `development_projects`, `gram_sabha_meetings`, `resolutions`, `geographic_features` (`publicVisibility: true`, `isSensitive: false`), `announcements`.
- **Permanently Excluded:** `grievances`, `users`, `audit_logs`, `notifications`, unpublished `draft` records, sacred/restricted cultural records, and withdrawn media.
- **Safety:** Unicode NFC normalization, max query length `120`, `escapeRegex()` prevents ReDoS/regex injection, zero raw `$where` or user-supplied MongoDB operators.
