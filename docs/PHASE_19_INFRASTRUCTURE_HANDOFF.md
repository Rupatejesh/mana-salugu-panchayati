# Phase 19 Infrastructure Handoff — Docker, Compose & CI/CD

Ready to implement immediately upon user approval for **Phase 19**:

1. **Multi-stage `server/Dockerfile`:** Node `20-alpine` (or `22-alpine`), non-root user, `npm ci --omit=dev`, `HEALTHCHECK` against `GET /api/v1/health`.
2. **Multi-stage `client/Dockerfile`:** Build `client/dist` via Vite, serve via hardened `nginx:alpine` with SPA fallback (`try_files $uri /index.html`), gzip/brotli headers, and `robots.txt`/`sitemap.xml`.
3. **`docker-compose.yml`:** Local reproducible stack (`client`, `server`, optional isolated `mongo` replica-set profile for testing native transactions without touching Atlas).
4. **`.github/workflows/ci.yml`:** Automated lint, `server` tests, `client` locale parity, production `vite build`, and `npm audit --omit=dev` gate on every push/PR.
5. **`.dockerignore` files** guaranteeing `server/.env` and `node_modules` are never baked into container images.
