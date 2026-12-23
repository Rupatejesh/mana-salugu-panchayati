# Production Environment Guide — SALUGU 360°

| Variable                                      |      Side       | Required | Purpose                                                         |
| :-------------------------------------------- | :-------------: | :------: | :-------------------------------------------------------------- |
| `NODE_ENV`                                    |     Server      |   Yes    | `production` (enables strict Helmet CSP & disables `/api-docs`) |
| `PORT`                                        |     Server      |   Yes    | `5000` (internal behind reverse proxy)                          |
| `MONGODB_URI`                                 |     Server      |   Yes    | MongoDB Atlas SRV string (strict TLS)                           |
| `JWT_SECRET`                                  |     Server      |   Yes    | `64+` char CSPRNG access token secret                           |
| `JWT_REFRESH_SECRET`                          |     Server      |   Yes    | Distinct `64+` char CSPRNG refresh secret                       |
| `CLIENT_URL`                                  |     Server      |   Yes    | Strict CORS origin allowlist (comma-separated HTTPS origins)    |
| `VITE_API_BASE_URL`                           | Client (Public) |   Yes    | `/api/v1` (Docker/same-origin) or `https://api.<domain>/api/v1` |
| `AI_PROVIDER` / `GEMINI_API_KEY`              |     Server      | Optional | Disabled by default (`kb_search_only`)                          |
| `CLOUDINARY_*`                                |     Server      | Optional | Unconfigured adapter stub until set                             |
| `SMTP_*` / `SMS_*` / `WHATSAPP_*` / `VAPID_*` |     Server      | Optional | Unconfigured adapters (zero paid gateways)                      |
