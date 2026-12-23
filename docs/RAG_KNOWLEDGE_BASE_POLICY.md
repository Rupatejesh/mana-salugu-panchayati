# RAG Knowledge-Base Eligibility Policy — SALUGU 360°

Only **public, published, non-sensitive, non-restricted, and non-withdrawn** records enter the retrieval index for `GET /api/v1/search` and `POST /api/v1/ai/ask`.

- **Excluded permanently:** `grievances`, `users`, `audit_logs`, `notifications`, unpublished `draft` records, sacred/restricted cultural items (`isRestricted: true`), and withdrawn media/heritage (`withdrawalRequested: true` or `consentStatus: 'withdrawn'`).
- **Pending-verification transparency:** Retrieved records flagged `pending_verification` carry their exact verification status badge into both Search results and AI citations — the assistant never presents pending drafts as settled government fact.
