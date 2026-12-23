# Monitoring & Operations Guide — SALUGU 360°

- **Liveness / Readiness:** `GET /api/v1/health` (DB connection state, uptime) & `GET /api/v1/status` (version `0.19.0`, readiness flags).
- **Structured Logging:** `pino-http` JSON logs with credential redaction (`req.id` correlation ID on every request).
- **Admin Dashboard:** `/admin` → Overview displays live DB connectivity, pending verification counts, open grievances, and read-only audit activity.
- **Log Rotation:** Configure Docker `json-file` log limits or host `journald`/cloud log retention in Phase 20.
- **Atlas IP Monitoring:** If dynamic IP rotates (`SSL alert 80`), update restricted `/32` entry in Atlas **Security → Network Access** (never `0.0.0.0/0`).
