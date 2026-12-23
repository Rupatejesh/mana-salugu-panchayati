# SEO & Metadata Audit — SALUGU 360° (Phase 18)

- **Added in Phase 18:**
  - `client/index.html`: `theme-color` (`#123524`), rich bilingual description, Open Graph (`og:type`, `og:title`, `og:description`, `og:locale: te_IN`, `og:locale:alternate: en_IN`), and `twitter:card`.
  - Dynamic unique `document.title` per route inside `AppShell.jsx`.
  - `client/public/robots.txt`: Explicitly blocks indexing of `/admin`, `/portal`, `/ward-admin`, `/notifications`, `/login`, `/register`, `/forgot-password`, and `/reset-password`.
  - `client/public/sitemap.xml`: Lists all `30` public informational routes _(placeholder base URL `https://salugu360.example` — replace with approved production domain before public launch)_.
- **Honesty:** Meta tags explicitly identify SALUGU 360° as an **independent initiative**, never misrepresenting it as an official government website.
- **Staging Note:** Add `X-Robots-Tag: noindex, nofollow` at hosting layer for preview/staging environments.
