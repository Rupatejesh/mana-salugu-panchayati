# Gemini AI Integration Guide — SALUGU AI SAHAYAKUDU

> **Current Status:** **DISABLED by default** (`kb_search_only` mode). Zero API calls and zero costs until you explicitly configure a private key in `server/.env`.

## Recommended Model & Pricing Reality (Verified 2026)

- **Verified Active Free-Tier Model:** **`gemini-3.5-flash-lite`** *(live tested `200` on owner's key in Telugu, English, mixed TE-EN, and Romanized follow-up; `gemini-3.8-flash` experienced `503` high demand on free tier)*.
- **Automatic Transient Fallback:** On `503`/`429` overload, `aiProvider.js` automatically tries `gemini-3.1-flash-lite`, then falls back gracefully to **`kb_search_fallback`** (zero broken UX!).
- **Google AI Studio Free Tier:** Available with strict RPM/TPM rate limits; **important privacy caveat:** content sent on the Free Tier *may* be used by Google to improve models. Never send citizen PII (Aadhaar, phone, bank details, medical records).
- **Paid Pay-As-You-Go Tier:** Intro rate `$0.75 / 1M input` & `$3.75 / 1M output` (through Dec 31, 2026; standard `$1.50 / $7.50` from Jan 1, 2027); paid tier keeps prompts private from model training.

## Safe Server-Side Setup (Never Put Keys in `client/` or Chat!)

1. Generate an API key in **Google AI Studio** (`https://aistudio.google.com/`).
2. Add these variables **privately in `server/.env`** (excluded from Git via `.gitignore`):
   ```env
   AI_PROVIDER=gemini
   GEMINI_API_KEY=your_private_key_here
   GEMINI_MODEL=gemini-3.8-flash
   AI_DAILY_LIMIT=100
   AI_MAX_OUTPUT_TOKENS=400
   AI_TIMEOUT_MS=8000
   ```
3. Restart the backend server. `GET /api/v1/ai/status` automatically flips to `mode: "gemini_enabled"`.

## Built-In Safety & Cost Guards

- Strictly server-side API key (`x-goog-api-key` header)
- Hard request timeout (`8s` default) + `maxOutputTokens` cap (`400`)
- Daily usage quota cap (`AI_DAILY_LIMIT`, resets UTC midnight) + Express rate limit (`40 / 15m`)
- Prompt-injection blocking, PII scrubbing, untrusted `<REFERENCE_DATA>` framing
- Automatic graceful fallback to `kb_search_fallback` on HTTP errors, timeouts, or quota exhaustion
