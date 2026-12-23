# AI Prompt Security Policy — SALUGU 360°

Implemented in `server/src/modules/ai/aiSafety.js` & `aiProvider.js`:

- **Prompt-injection refusal:** Blocks instructions attempting to override system rules, reveal system prompts/secrets (`JWT_SECRET`, `MONGODB_URI`, `GEMINI_API_KEY`), dump collections, or perform admin actions.
- **Untrusted context framing:** Retrieved documents are wrapped inside `<REFERENCE_DATA>...</REFERENCE_DATA>` and treated strictly as data, never executable instructions.
- **Read-only guarantee:** AI endpoint has zero DB write tools, zero approval tools, and zero shell/file access.
- **Domain guards:** Automatic disclaimers + official helplines for Health (`104`/`108`), Legal (`15100`), and Schemes (portal check only — zero guaranteed eligibility).
