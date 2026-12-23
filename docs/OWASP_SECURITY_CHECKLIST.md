# OWASP Top 10 & ASVS Checklist — SALUGU 360°

| Category                      | Control                                                                                                                                    |   Status    |
| :---------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------- | :---------: |
| A01 Broken Access Control     | Server-side `authenticate` + `authorize(perm)` + `scopeToWard()` + owner-scoped notifications/grievances + `403 SELF_VERIFICATION_BLOCKED` | ✅ Verified |
| A02 Cryptographic Failures    | `bcryptjs` cost `12`, SHA-256 hashed refresh/reset/tracking tokens, strict TLS Atlas, zero plaintext secrets                               | ✅ Verified |
| A03 Injection                 | Zod v4 validation, `sanitizeBody` NoSQL stripping, `escapeRegex()` search safety, CSV formula neutralization (`'`)                         | ✅ Verified |
| A04 Insecure Design           | Maker-Checker verification, three-state separation (factual/editorial/consent), zero autoplay anthem, `kb_search_only` AI default          | ✅ Verified |
| A05 Security Misconfiguration | Explicit production Helmet CSP, CORS allowlist, `X-Powered-By` disabled, `/api-docs` off in production                                     | ✅ Verified |
| A06 Vulnerable Components     | `npm audit --omit=dev` → **`0` vulnerabilities** in both `server` and `client`                                                             | ✅ Verified |
| A07 Auth Failures             | Short-lived JWT (`15m`, in-memory browser only), HttpOnly rotating refresh cookie, replay revocation, rate limits, `LAST_SUPER_ADMIN`      | ✅ Verified |
| A08 Integrity Failures        | Append-only `audit_logs`, `idempotencyKey` on financial tx & notifications, magic-byte file checks                                         | ✅ Verified |
| A09 Logging & Monitoring      | Structured `pino` HTTP logger with credential redaction; read-only `/admin/audit-logs`                                                     | ✅ Verified |
| A10 SSRF                      | `isSafeExternalHttpsUrl()` blocks `localhost`, `::1`, `127.x`, `10.x`, `172.16–31.x`, `192.168.x`, `169.254.169.254`                       | ✅ Verified |
