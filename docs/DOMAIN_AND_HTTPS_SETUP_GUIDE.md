# Domain, HTTPS & SEO Production Setup Guide — SALUGU 360°

1. Choose & approve a real domain name (do **not** purchase until approved).
2. Replace placeholder `https://salugu360.example` inside `client/public/sitemap.xml`.
3. Provision automatic HTTPS TLS certificates (Cloudflare / Vercel / Netlify / Let's Encrypt via Certbot or Caddy).
4. Set `CLIENT_URL=https://<your-domain>` in production `server/.env` and rebuild frontend with `VITE_API_BASE_URL=/api/v1` (same-origin proxy) or `https://api.<your-domain>/api/v1`.
5. Keep private/auth/admin routes protected by **both** server-side RBAC and `X-Robots-Tag: noindex, nofollow` (Nginx) + dynamic `<meta name="robots" content="noindex, nofollow">` (`AppShell.jsx`).
6. Keep staging environments behind Basic Auth or `X-Robots-Tag: noindex, nofollow`.
