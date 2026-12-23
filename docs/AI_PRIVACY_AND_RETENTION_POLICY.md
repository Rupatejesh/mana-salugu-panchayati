# AI Privacy & Data Retention Policy — SALUGU 360°

- **Zero conversation persistence by default:** `persistsConversations: false` — questions and replies are not stored in MongoDB or logged in plaintext.
- **Automatic PII scrubbing:** Aadhaar-like 12-digit numbers, Indian 10-digit mobile numbers, emails, and IFSC codes are replaced with `[REDACTED]` before retrieval or any optional external provider call.
- **User warning:** When PII is detected, the UI prominently displays `ai.piiRedacted` reminding visitors never to share personal/sensitive details.
- **DPDP readiness:** External provider integration stays **disabled by default** until explicitly authorized and reviewed.
