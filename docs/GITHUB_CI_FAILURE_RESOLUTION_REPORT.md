# GitHub Actions CI Failure Resolution Report — SALUGU 360°

> **Date:** December 23, 2026 · **Failing Run:** `SALUGU 360 CI #1` (`12bba4d`)

## 1. Root Cause of All 5 Backend Test Failures

### Exact Bug (`server/src/config/db.js` — `getDatabaseStatus()`)

In `server/src/config/db.js`, `getDatabaseStatus()` checked `if (!env.mongoConfigured) return { ready: false }` **before** checking `mongoose.connection.readyState === 1`.

- **Why tests passed locally:** `server/.env` contained a real `MONGODB_URI`, so `env.mongoConfigured` was `true`.
- **Why tests failed in GitHub Actions CI:** `.github/workflows/ci.yml` correctly sets `MONGODB_URI: ''` (zero live Atlas secrets in CI). Even after `MongoMemoryServer` started and connected Mongoose (`readyState === 1`), `getDatabaseStatus().ready` returned `false`, causing:
  1. `db.integration.test.js:113` → `fallback_unverified_placeholder` instead of `mongodb`
  2. `db.integration.test.js:133` → `undefined` instead of `true` (`isPublic` settings)
  3. `db.integration.test.js:162` → `[]` instead of length `1` (announcements)
  4. `wards.integration.test.js:145` → `[]` instead of length `1` (wards list)
  5. `wards.integration.test.js:156` → `503` instead of `200` (ward detail)

### Local Reproduction

Running `db.integration.test.js` and `wards.integration.test.js` locally with `$env:MONGODB_URI='PASTE_YOUR_TEST_PLACEHOLDER'` (`env.mongoConfigured === false`) reproduced **all 5 exact failures verbatim**.

### Fix Applied

Updated `getDatabaseStatus()` in `server/src/config/db.js` to check actual `mongoose.connection.readyState === 1` **first**. This accurately reports connection readiness for **both** live Atlas connections and isolated CI `MongoMemoryServer` instances without any test hacks, fake database responses, skipped tests, or weakened assertions.

## 2. Node.js 20 Deprecation Warnings Resolved

Upgraded both GitHub Actions in `.github/workflows/ci.yml` to **official, live-verified Node 24 SHA-pinned releases** (queried directly via `git ls-remote`):

| Action | Previous (Node 20) | Updated (Node 24) |
| :--- | :--- | :--- |
| `actions/checkout` | `@11bd7190...` (`v4.2.2`) | **`@fbc6f3992d24b796d5a048ff273f7fcc4a7b6c09` (`v5.1.0`)** |
| `actions/setup-node` | `@49933ea5...` (`v4.4.0`) | **`@249970729cb0ef3589644e2896645e5dc5ba9c38` (`v6.5.0`)** |

Least-privilege `permissions: { contents: read }`, synthetic CI env vars, and zero `continue-on-error` were strictly preserved.

## 3. Local Verification Results (Pre-Push)

- **Simulated CI Backend Run (`MONGODB_URI='PASTE_YOUR_TEST_PLACEHOLDER'`):** **`17/17` files · `85/85` passed** (`20.07s`)
- **Frontend Lint, Parity & Build:** `0` errors · `1/1` parity · `vite build` **`12.36s`**
- **Production Dependency Audits:** `server` **`0` vulnerabilities** · `client` **`0` vulnerabilities**
- **Unified Live-Atlas Playwright E2E:** Verified cleanly below in `TEST_REPORT.md`
- **Secret Scan:** **`0` `.env` files / `0` credentials** in diff
- **Hosted CI (`SALUGU 360 CI #2`, commit `638b2f1`):** **✅ GREEN** (`1m 29s` total duration, confirmed by owner on GitHub Actions UI; owner to glance inside the run to confirm all 3 individual job checkmarks including `Docker Image Build Verification (No Push)` and zero Node.js 20 deprecation warnings!)
