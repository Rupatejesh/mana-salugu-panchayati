# CI/CD Pipeline Guide — SALUGU 360°

- **Workflow:** `.github/workflows/ci.yml`
- **Status:** Prepared locally — **hosted GitHub Actions execution has NOT run yet** (requires owner approval before pushing to GitHub!).
- **Permissions:** Minimum `contents: read`.
- **Action Pinning:** `actions/checkout` and `actions/setup-node` pinned to full commit SHAs.
- **Jobs:**
  1. `server-ci`: `npm ci`, `npm run lint`, `npm test` (isolated synthetic env, zero live Atlas secrets!), `npm audit --omit=dev --audit-level=high`.
  2. `client-ci`: `npm ci`, `npm run lint`, `npm test` (`locales.test.js`), `npm run build`, `npm audit --omit=dev --audit-level=high`.
  3. `docker-build-check`: Verifies both `server/Dockerfile` and `client/Dockerfile` build cleanly (zero image push!).
