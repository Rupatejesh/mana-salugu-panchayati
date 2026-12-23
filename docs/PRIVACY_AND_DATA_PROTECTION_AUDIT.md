# Privacy & Data Protection Audit — SALUGU 360°

> **Disclaimer:** This is an engineering readiness review aligned with DPDP principles — **not** formal legal compliance certification.

- **Consent & Withdrawal:** Unbundled signup consents (`privacyAccepted`, `emailUpdates`); cultural & media consent tracked separately from factual verification; instant `/withdraw` immediately hides records from public APIs (`404`).
- **Account Deletion:** Self-service `DELETE /api/v1/auth/me` anonymizes PII, revokes refresh sessions, and logs action.
- **Grievance Confidentiality:** Public tracking requires `trackingCode + CSPRNG lookupToken`; internal staff notes stripped from public tracking; permanently excluded from search & AI.
- **Minor Safeguards:** Heritage & media records involving minors require documented `guardianConsentRef`.
- **Notification Privacy:** Strict `userId` ownership (`404` cross-user); previews exclude sensitive grievance notes/phones/emails.
- **GIS Privacy:** `isSensitive: true` permanently excluded from public maps; zero continuous location tracking.
- **AI Privacy:** Zero conversation persistence by default; Aadhaar/mobile/email/IFSC redacted prior to retrieval/LLM.
