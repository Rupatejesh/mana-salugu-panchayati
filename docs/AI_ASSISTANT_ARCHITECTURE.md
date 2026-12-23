# SALUGU AI SAHAYAKUDU Architecture (`v0.16.0`)

**Name:** SALUGU AI SAHAYAKUDU — సలుగు AI సహాయకుడు  
**Tagline:** Your Village Knowledge Companion — మన గ్రామ సమాచార సహాయకుడు

## KB-Only RAG Pipeline (`server/src/modules/ai/`)

1. Receive question (`min 2`, `max 400` chars, `30` req / `15m` rate limit).
2. Detect language (`en` / `te` Unicode range).
3. Scrub sensitive PII (`Aadhaar`, 10-digit mobile, email, IFSC) before retrieval/LLM.
4. Refuse prompt-injection & unauthorized-action attempts (`safety_refusal`).
5. Retrieve **only** eligible public records via `runGlobalSearch()`.
6. Abstain honestly when `0` reliable matches exist.
7. Optionally call server-side Gemini REST API ONLY when `AI_PROVIDER=gemini` AND `GEMINI_API_KEY` are set (default: **`kb_search_only`**).
8. Attach domain safety guard notices (Health `104`/`108`, Legal `15100`, Schemes portal check) + grounded source citations + verification pills.
9. Never persist conversations by default (`persistsConversations: false`).
