# Phase 24 Voice Acceptance Report — SALUGU AI SAHAYAKUDU

> **Date:** December 23, 2026 · **Status:** **IN PROGRESS — AUTOMATED & LIVE GEMINI CHECKS COMPLETE; AWAITING PHYSICAL MIC/SPEAKER OWNER TESTS**

## 1. Automated & Live Backend Verification (Completed)

- **Per-Attempt Quota Guard Fixed (`server/src/modules/ai/aiProvider.js`):** Moved `checkAndConsumeDailyQuota()` inside the model-retry loop so transient `503`/`429` fallback attempts count accurately toward `AI_DAILY_LIMIT`.
- **Official Gemini TTS Deprecation Check (`ai.google.dev`):**
  - `gemini-2.5-flash-preview-tts` is **deprecated (shuts down January 30, 2027)**.
  - Current successors: `gemini-3.8-flash-tts` / `gemini-3.8-flash-lite-tts` (native `te-IN` support; metered paid audio output ~$9–$18 per 1M audio tokens, restricted free tier). **NOT activated** — requires explicit owner billing approval.
- **Live Prompt Verification (Atlas `salugu360` + `gemini-3.5-flash-lite`):**
  - **Prompt #3 (English):** *"What government schemes are available for tribal students?"* → **`mode: "gemini_enabled"`** (`5.0s`, `5` citations — verifies **actual English Gemini generation**, not fallback!).
  - **Prompt #5 (Telugu Voice Cmd):** *"గ్రామసభ వివరాలు చూపించు"* → **`mode: "voice_command"`**, target **`/gram-sabha`**, `3ms` (**0 API quota used**).
  - **Prompt #6 (Telugu Anthem Cmd):** *"మన సలుగు పాటను ప్లే చెయ్యి"* → **`mode: "voice_command"`**, action **`play`**, `2ms` (**0 API quota used**). Honestly notes anthem audio is not yet configured (`KI-12`).
- **Spoiler-Free Voice Test Lab Prepared:** Standalone developer harness in artifact `scratch/voice-lab.html` (zero homepage, zero logo, zero Grand Reveal preview) so owner can run physical mic & speaker tests safely!

## 2. Physical Device Testing Matrix (Owner Pending — Separate From Automated Tests)

| Prompt | Physical Mic STT | Real Gemini Reply | Physical Speaker TTS |
| :--- | :---: | :---: | :---: |
| 1. మన సలుగు పంచాయతీ గురించి చెప్పు. | ⏸ Pending | ⏸ Pending | ⏸ Pending |
| 2. గిరిజనులకు 1/70 చట్టం ఎందుకు ముఖ్యమైనది? | ⏸ Pending | ✅ Verified backend | ⏸ Pending |
| 3. What government schemes are available for tribal students? | ⏸ Pending | ✅ Verified backend (`5.0s`) | ⏸ Pending |
| 4. నాకు coffee cultivation గురించి చెప్పు. | ⏸ Pending | ✅ Verified backend (`5.9s`) | ⏸ Pending |
| 5. గ్రామసభ వివరాలు చూపించు. | ⏸ Pending | ✅ Verified (`voice_command` `/gram-sabha`) | ⏸ Pending |
| 6. మన సలుగు పాటను ప్లే చెయ్యి. | ⏸ Pending | ✅ Verified (`anthem: play`, `KI-12` honest note) | ⏸ Pending |

## 3. Recommended Security Action (Precaution)

Because the initial Gemini key was briefly placed inside `server/.env.example` (though caught & moved to `server/.env` **before any Git commit or push**), rotate it at your convenience in **https://aistudio.google.com/apikey** (delete old key → create new free key → paste into `server/.env` only).
