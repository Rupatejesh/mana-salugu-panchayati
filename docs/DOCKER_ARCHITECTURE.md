# Docker Architecture — SALUGU 360° (Phase 19)

- **Backend (`server/Dockerfile`):** Multi-stage `node:22-alpine` (`deps` → `runtime`), `npm ci --omit=dev`, **non-root `USER node`**, zero `.env`/tests/devDeps, native `fetch` healthcheck on `GET /api/v1/health`, graceful shutdown on `SIGTERM`/`SIGINT`.
- **Frontend (`client/Dockerfile` + `client/nginx.conf`):** Multi-stage `node:22-alpine` build → `nginx:1.27-alpine` runtime. Reverse-proxies `/api/v1/` to `http://server:5000/api/v1/`, serves gzip-compressed static assets (`1y` immutable cache on `/assets/`), `no-cache` on `index.html`, SPA deep-link fallback, security headers, and explicit **`X-Robots-Tag: noindex, nofollow`** on private/auth/admin routes.
- **Database:** Connects securely to existing **MongoDB Atlas `salugu360`** (strict TLS). Optional isolated `--profile test-db` (`mongo:8.0` `tmpfs` replica set) is included strictly for native transaction testing and never touches live Atlas.
