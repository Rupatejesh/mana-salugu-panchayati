# Voice Lab v5 — Advanced Telugu Pronunciation & Natural Speech Engine Report

**Date:** 2026-12-23  
**Project:** SALUGU 360° — Mana Salugu Panchayati  
**Mode:** Offline Piper Telugu TTS (`padmavathi` & `venkatesh`) + Dedicated Telugu Speech Normalization Engine  
**Paid APIs / Billing:** **Disabled (`0` cost, `0` Gemini quota used for speech or normalization)**

---

## 1. Key Upgrades Implemented

1. **Dedicated Telugu Speech Normalization Engine** ([teluguSpeechNormalizer.js](file:///c:/Users/YTC%20CHINTAPALLI/Desktop/mana-salugu-panchayati/server/src/modules/ai/teluguSpeechNormalizer.js))
   - Always preserves **original display text, legal citations, and AI responses untouched** (`originalText` vs `normalizedText`).
   - Strict ordered pipeline: cross-script sanitizer → markdown/URL/pause cleanup → legal Articles/Sections/Rules/Schedules → dates (ISO, DMY, named EN/TE) → currency (`₹`, `Rs.`, lakh/crore) → percentages & `24x7` → measurements (`km`, `kg`, `ml`, `litres`, `acres`, `ha`, `m`) → longest-first extensible dictionary → Telugu ordinals (`1వ`..`18వ`) → years (`1900–2099`) → decimals & Indian cardinal numbers.
2. **Context-Aware Telugu Number-to-Word Converter** ([teluguNumbers.js](file:///c:/Users/YTC%20CHINTAPALLI/Desktop/mana-salugu-panchayati/server/src/modules/ai/teluguNumbers.js))
   - Indian numbering (`వంద`, `వెయ్యి`, `లక్ష`, `కోటి`), natural oblique rupees (`₹1,500` → `వెయ్యి ఐదు వందల రూపాయలు`), dates, years, ordinals, and legal sub-clause refs (`Article 244(1)`, `Section 3(1)(a)`).
3. **Extensible Editable Pronunciation Dictionary** ([pronunciationDictionary.json](file:///c:/Users/YTC%20CHINTAPALLI/Desktop/mana-salugu-panchayati/server/src/modules/ai/pronunciationDictionary.json))
   - Covers constitutional terms, PESA/FRA/LTR/1-70/PoA/RTI/MGNREGA/RTE/RFCTLARR, schemes, administrative roles, local village/mandal names, tech acronyms, and all **13 owner-requested difficult Telugu words**.
   - Exposed via `GET /api/v1/ai/tts/dictionary`, `POST /api/v1/ai/tts/preview-normalization`, and **local-dev-only** `PUT /api/v1/ai/tts/dictionary` (strict Zod validation, `403` blocked in `production`).
4. **Verified Piper Engine Flags (No Invented Flags)**
   - Checked directly against `piper.exe --help` (`2023.11.14-2`): supports `--length_scale`, `--sentence_silence` (default tuned to **`0.35s`** for civic clarity), `--noise_scale`, `--noise_w`.
   - Inline SSML/IPA tags are **not** supported by plain-text input in Piper `2023.11.14-2` (`phoneme_map` is empty); prosody is handled honestly through word/pause normalization and supported CLI flags.
5. **Honest Before / After Comparison Mode**
   - `POST /api/v1/ai/tts/synthesize` now supports `rawMode: true` (unnormalized before) vs `rawMode: false` (normalized after), `sentenceSilence` (`0.0–1.0s`), and `maxChars: 1200` for long paragraphs.

---

## 2. Objective Model Comparison (`padmavathi` vs `venkatesh`)

*Measured at `speed=0.92`, `sentenceSilence=0.35s` on Intel Core i5-13420H (12 cores), 15.7 GB RAM:*

| Category | Voice | Mode | Duration | Latency | RMS | Peak | Clips |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Legal | Padmavathi (F) | Raw | `18.06 s` | `3,789 ms` | `4,486` | `32,767` | `1` |
| Legal | Padmavathi (F) | Normalized (8 rules) | `20.20 s` | `6,967 ms` | `5,123` | `32,767` | `1` |
| Legal | Venkatesh (M) | Raw | `13.35 s` | `3,828 ms` | `4,170` | `32,767` | `1` |
| Legal | Venkatesh (M) | Normalized (8 rules) | `14.83 s` | `3,706 ms` | `4,401` | `32,767` | `1` |
| Difficult (13) | Padmavathi (F) | Raw | `21.48 s` | `6,070 ms` | `5,121` | `32,767` | `13` |
| Difficult (13) | Padmavathi (F) | Normalized (11 rules) | `23.38 s` | `3,781 ms` | `5,338` | `32,767` | `13` |
| Difficult (13) | Venkatesh (M) | Raw | `17.56 s` | `2,946 ms` | `4,546` | `32,767` | `13` |
| Difficult (13) | Venkatesh (M) | Normalized (11 rules) | `18.40 s` | `3,035 ms` | `4,789` | `32,767` | `13` |
| Numbers/Dates | Padmavathi (F) | Raw | `16.50 s` | `2,470 ms` | `4,707` | `32,767` | `2` |
| Numbers/Dates | Padmavathi (F) | Normalized (6 rules) | `19.87 s` | `2,731 ms` | `4,629` | `32,767` | `2` |
| Numbers/Dates | Venkatesh (M) | Raw | `11.16 s` | `1,884 ms` | `4,526` | `32,767` | `2` |
| Numbers/Dates | Venkatesh (M) | Normalized (6 rules) | `14.10 s` | `2,003 ms` | `4,357` | `32,767` | `2` |

- **Objective summary:** `Venkatesh` synthesizes **faster** with tighter cadence; `Padmavathi` delivers slightly **louder, slower** phrasing which can help legal clarity. Micro-clipping (`1–13` samples out of `~300k–500k` samples, `<0.003%`) is negligible.
- **Human listening required:** Actual pronunciation quality must be judged by the owner listening side-by-side in **Voice Lab v5**.

---

## 3. Better Free & Legal Telugu Model Research

- **AI4Bharat IndicF5 (MIT License):** Near-human native Telugu prosody (1,417 hours), zero commercial restrictions, reference-prompt cloning — however requires Python/PyTorch and is significantly heavier than Piper on CPU-only hardware (GPU strongly recommended).
- **Piper / sherpa-onnx (`padmavathi` / `venkatesh`, CC-BY-4.0 / MIT):** Remains the **best fast offline CPU option** on ordinary laptops and future Docker sidecars without a GPU.
- **Kokoro (Apache 2.0, 82M):** Base release lacks native Telugu.
- **Decision:** Keep Piper offline right now while evaluating human listening after v5 normalization; revisit **IndicF5** only if GPU hosting or acceptable CPU latency is later approved.

---

## 4. Test & Quality Summary

- **120 Representative Pronunciation Cases:** [pronunciationCases.json](file:///c:/Users/YTC%20CHINTAPALLI/Desktop/mana-salugu-panchayati/server/tests/pronunciationCases.json) + [phase25.normalizer.test.js](file:///c:/Users/YTC%20CHINTAPALLI/Desktop/mana-salugu-panchayati/server/tests/phase25.normalizer.test.js)
- **ESLint:** Server & Client **`0` errors, `0` warnings**
- **Frontend Production Build:** Vite build succeeded (`11.19s`)
- **Security Audit:** `npm audit --omit=dev` → **`0` vulnerabilities** (server & client)
