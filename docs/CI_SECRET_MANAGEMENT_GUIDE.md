# CI Secret Management Guide — SALUGU 360°

- **CI Principle:** Pull-request & CI workflows run strictly against isolated `mongodb-memory-server` with synthetic test JWT secrets (`ci-only-synthetic-...`) — **never** connect untrusted PRs to live Atlas `salugu360` or production secrets.
- **Git Hygiene:** `server/.env` is excluded via `.gitignore:10:server/.env` and excluded from Docker via `server/.dockerignore`.
- **Future Production Deploy Secrets (GitHub Environments / Host Secret Store Only):** `MONGODB_URI`, `JWT_SECRET`, `JWT_REFRESH_SECRET`, optional `CLOUDINARY_*`, optional `SMTP_*`, optional `GEMINI_API_KEY`.
- Never echo or print secret values in CI logs or chat.
