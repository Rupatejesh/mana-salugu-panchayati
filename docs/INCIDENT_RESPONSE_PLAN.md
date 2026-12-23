# Incident Response Plan — SALUGU 360°

## Severity Levels & First Steps

1. **Critical (Data leak / Compromised secret / Unauthorized admin action):**
   - Immediately rotate `JWT_SECRET`, `JWT_REFRESH_SECRET`, and MongoDB credentials in Atlas.
   - Suspend affected account via `/api/v1/users/:id/status` (auto-revokes refresh tokens).
   - Inspect `/api/v1/admin/audit-logs` and preserve exported evidence.
   - Disable affected public endpoint or roll back deployment to last verified tag.
2. **High (Consent withdrawal / Minor privacy complaint / Misleading health or legal claim):**
   - Call `POST /api/v1/heritage/articles/:id/withdraw` or `POST /api/v1/media/assets/:id/withdraw` immediately (takes effect synchronously).
   - Record reason in `audit_logs` and notify project owner.
3. **Medium (Atlas dynamic IP rotation / Tile outage):**
   - Verify outbound IP (`api.ipify.org`), add restricted `/32` entry in Atlas **Security → Network Access** (never `0.0.0.0/0`).
   - OpenStreetMap tile outages automatically display the accessible list fallback on `/map`.
