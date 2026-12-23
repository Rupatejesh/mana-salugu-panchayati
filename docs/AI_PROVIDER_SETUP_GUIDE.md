# AI Provider Setup Guide (Optional — Disabled by Default)

By default, **SALUGU AI SAHAYAKUDU** runs in **`kb_search_only`** mode — zero external API calls, zero billing, zero cost!

To optionally enable server-side Gemini RAG later (never share keys in chat):

1. Set privately in `server/.env`:
   - `AI_PROVIDER=gemini`
   - `GEMINI_API_KEY=<your key>`
   - `GEMINI_MODEL=gemini-2.5-flash` (optional)
   - `AI_DAILY_LIMIT=100` (optional hard daily cap)
2. Restart the backend. `GET /api/v1/ai/status` will report `mode: "gemini_enabled"`.
3. Never place API keys in `client/.env*` or frontend bundles.
4. Timeout is capped at `8000ms` with graceful automatic fallback to `kb_search_fallback` on any provider failure.
