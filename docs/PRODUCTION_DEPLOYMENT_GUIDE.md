# Production Deployment Guide — SALUGU 360°

> **Status:** Preparation documentation ONLY — public deployment requires explicit user approval.

## Architecture

- **Frontend:** Static Vite production build (`client/dist`) served over HTTPS (e.g., Vercel / Netlify / Cloudflare Pages / Nginx).
- **Backend:** Node.js `>=20` Express 5 API (`server/src/server.js`) with `NODE_ENV=production`.
- **Database:** MongoDB Atlas (`salugu360`) with strict TLS + least-privilege DB user + restricted IP allowlist (never `0.0.0.0/0`).

## Required Environment Variables (`server/.env`)

- `NODE_ENV=production`
- `PORT=5000` (or platform-assigned)
- `MONGODB_URI=<Atlas SRV connection string>`
- `JWT_SECRET=<64+ char CSPRNG secret>`
- `JWT_REFRESH_SECRET=<64+ char distinct CSPRNG secret>`
- `CLIENT_URL=https://<your-domain>` (comma-separated allowlist for strict CORS)
- Optional: `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`

## Required Frontend Variable (`client/.env.production`)

- `VITE_API_BASE_URL=https://<api-domain>/api/v1`

## Security Checks Enabled Automatically in Production

- Explicit strict Helmet CSP (`server/src/app.js` — `KI-04` hardened) allowing `'self'`, `https://*.tile.openstreetmap.org`, and Google Fonts only.
- `trust proxy = 1`, `X-Powered-By` disabled, HttpOnly refresh cookies, rate limiting, and `/api-docs` disabled in production.
- Health check endpoint: `GET /api/v1/health`.
