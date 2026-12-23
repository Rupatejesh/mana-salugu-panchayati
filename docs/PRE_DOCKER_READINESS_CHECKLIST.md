# Pre-Docker Readiness Checklist — SALUGU 360° (Phase 17)

- [x] Clean separation of `client/` (static Vite build → `client/dist`) and `server/` (Express 5 ESM API)
- [x] Node.js `>=20` declared in `server/package.json` (`engines.node`)
- [x] Environment validation via `server/src/config/env.js` & complete `.env.example` templates
- [x] Private `server/.env` excluded via `.gitignore` (verified)
- [x] Graceful shutdown handlers (`SIGTERM`/`SIGINT`) close HTTP server & MongoDB connection cleanly
- [x] Dedicated liveness/readiness endpoint: `GET /api/v1/health`
- [x] Explicit strict production Helmet CSP (`KI-04`) enabled automatically when `NODE_ENV=production`
- [x] `/api-docs` automatically disabled in production
- [x] Zero large binary uploads inside MongoDB (Cloudinary adapter stub ready)
- [x] Production dependency audits pass with `0` vulnerabilities (`server` & `client`)
- [ ] Phase 19: Create multi-stage `Dockerfile`s, `docker-compose.yml`, and GitHub Actions CI workflow (awaiting approval)
