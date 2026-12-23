# Content Moderation Policy — SALUGU 360°

- **Informal citizen proposals:** Always marked `isBindingGramSabhaDecision: false` and queued with `moderationStatus: 'pending'`.
- **Draft-first media:** Uploaded/submitted media metadata enters `editorialStatus: 'draft'`, undergoes magic-byte/MIME/size/SVG/SSRF validation, EXIF GPS stripping, license attribution check, and guardian consent check (`involvesMinor: true`).
- **Sensitive data prohibition:** Never approve Aadhaar numbers, private phone numbers, bank details, medical/genetic reports, identifiable children's photos without guardian consent, or private residence coordinates.
- **Instant withdrawal:** Authorized reviewers immediately withdraw contested or consent-revoked cultural/media records with a logged reason in `audit_logs`.
