# Voice Lab v4 — Local Offline Piper Telugu TTS & Hybrid Speech Report

**Date:** 2026-12-23  
**Project:** SALUGU 360° — Mana Salugu Panchayati  
**Mode:** Isolated Local Offline Telugu TTS (`piper_local_offline`) + Browser English TTS (`speechSynthesis`)  
**Paid APIs / Billing:** **Disabled (`0` cost, `0` Gemini quota used for speech synthesis)**

---

## 1. Installed Isolated Runtime & Verified Models

Everything lives inside **`server/tts-runtime/`** (strictly **excluded in `.gitignore`** — never committed to Git, zero global PATH changes, zero changes to other users' software or accounts):

- **Piper Engine:** `rhasspy/piper` release **`2023.11.14-2`** (`piper_windows_amd64.zip`, `21.43 MB`, archive removed after extraction)
  - `piper.exe` SHA-256: `96F3DA3811151580073E40BB4DD20EB0FB8115F5F5F76E2FB54282B3EDFA5C1F`
- **Female Telugu Model (`padmavathi`):**
  - Source: `https://huggingface.co/rhasspy/piper-voices/resolve/main/te/te_IN/padmavathi/medium/`
  - File size: `60.57 MB` | Sample rate: `22,050 Hz` | Quality: `medium`
  - `.onnx` SHA-256: `414AA5960D91CEB6E45BBDF8C27FDC71AF09F205130D7BE4E99470F3C2CFA57D`
- **Male Telugu Model (`venkatesh`):**
  - Source: `https://huggingface.co/rhasspy/piper-voices/resolve/main/te/te_IN/venkatesh/medium/`
  - File size: `60.57 MB` | Sample rate: `22,050 Hz` | Quality: `medium`
  - `.onnx` SHA-256: `DFAA5B7833CD48D946F3FE18C9C934AAA4E8590AAC6922FDDF34783A694C3C87`

---

## 2. Verified Licenses & Attribution Requirements

| Component | License | Commercial Use | Attribution Requirement |
| --- | --- | --- | --- |
| **Voice Models (`padmavathi`, `venkatesh`)** | **CC-BY-4.0** *(per official `MODEL_CARD`)* | Yes, with attribution | Credit **AI4Bharat IndicVoices-R** dataset (`https://huggingface.co/datasets/ai4bharat/indicvoices_r`) & trainer **PravalX** (`https://github.com/PravalX`) |
| **Piper Engine (`2023.11.14-2`)** | **MIT License** *(note: newer OHF `piper1-gpl` moved to GPL-3.0)* | Yes | Retain MIT copyright notice (`rhasspy/piper`) |
| **Bundled `espeak-ng` phonemizer** | **GPL-3.0** | Yes, under GPL-3.0 terms | Preserve license / source disclosure if redistributing binary bundle |
| **Bundled `onnxruntime.dll`** | **MIT License** (Microsoft) | Yes | Retain Microsoft MIT notice |

> **Important Legal Note:** Model binaries, runtime DLLs, and generated `.wav` audio samples are **excluded from the Git repository**.

---

## 3. Measured Performance (Real Host Benchmarks)

Host: **Windows 11/10 x64 · 13th Gen Intel Core i5-13420H (12 logical cores) · 15.7 GB RAM**

### A. Continuous Multi-Sentence Telugu Benchmark (`10.40s` audio)
- **Model load time:** `0.466 s`
- **Inference time:** `0.603 s` (**inference RTF = `0.058`, ~17× faster than real time**)
- **Total wall-clock time (spawn + load + synthesis + WAV write):** `1,209 ms`
- **Total CPU time (multi-threaded ONNX):** `5,578.1 ms`
- **Peak Working Set (RAM):** **`172.0 MB`**
- **WAV Output:** `482.5 KB` (`22,050 Hz`, 16-bit mono PCM)

### B. Per-Sample Latency Across All 4 Owner Telugu Test Sentences

| Voice | Sample | Audio Duration | Wall Latency | Real-Time Factor (RTF) | WAV Size |
| --- | --- | --- | --- | --- | --- |
| Padmavathi (F) | #1 నమస్కారం! మన సలుగు... | `3.80 s` | `1,012 ms` | `0.27` | `167.7 KB` |
| Padmavathi (F) | #2 నేను మీ సలుగు AI... | `3.04 s` | `903 ms` | `0.30` | `134.3 KB` |
| Padmavathi (F) | #3 గ్రామసభ గురించి... | `4.32 s` | `859 ms` | `0.20` | `190.6 KB` |
| Padmavathi (F) | #4 మన ఊరు, మన మూలాలు... | `3.32 s` | `775 ms` | `0.23` | `146.6 KB` |
| Venkatesh (M) | #1 నమస్కారం! మన సలుగు... | `3.13 s` | `754 ms` | `0.24` | `138.0 KB` |
| Venkatesh (M) | #2 నేను మీ సలుగు AI... | `2.22 s` | `668 ms` | `0.30` | `98.0 KB` |
| Venkatesh (M) | #3 గ్రామసభ గురించి... | `3.32 s` | `752 ms` | `0.23` | `146.6 KB` |
| Venkatesh (M) | #4 మన ఊరు, మన మూలాలు... | `2.94 s` | `718 ms` | `0.24` | `129.7 KB` |

All 8 generated `.wav` files are stored locally (Git-ignored) under `server/tts-runtime/samples/`.

---

## 4. Security Controls on `/api/v1/ai/tts/synthesize`

- **Safe Execution:** `child_process.spawn` with `shell: false`, fixed executable path, allowlisted voice registry (`padmavathi` | `venkatesh`), **no user input in CLI arguments**, text passed strictly via **UTF-8 stdin**.
- **Strict Validation:** Zod schema (`text` trimmed `1..600` chars, `voice` enum, `speed` `0.7..1.4`, `.strict()`).
- **Rate Limit:** `25` requests per `5` minutes per IP (`express-rate-limit`).
- **Concurrency Limit:** Hard cap of **`2` simultaneous Piper processes** (excess requests return `429 TTS_BUSY`).
- **Timeout & Size Caps:** `15,000 ms` hard kill (`SIGKILL` → `504 TTS_TIMEOUT`), `8 MB` WAV output cap, RIFF/WAVE header verification, temp WAV always deleted in `finally`.
- **Headers:** `Content-Type: audio/wav`, `Cache-Control: no-store`, `X-Content-Type-Options: nosniff`.
- **Cross-Script Sanitizer:** `sanitizeUnexpectedScriptChars()` repairs stray single non-Telugu Indic lookalikes inside Telugu words (e.g., Bengali `নమస్తే` → Telugu `నమస్తే`) without altering English, digits, punctuation, or standalone multilingual citations.

---

## 5. Future Vercel + Render Production Deployment Architecture

**Critical Reality:** This local Windows `piper.exe` runtime inside `server/tts-runtime/` is **NOT** automatically available on Vercel (serverless) or Render (Linux containers, free-tier `512 MB` RAM limit).

Recommended production options (when approved later):
1. **Option 1 — Dedicated Linux TTS Sidecar Container (Recommended for Self-Hosted Free/Low-Cost Control):**
   - Package Linux `piper` binary + both `te_IN` `.onnx` models (~`150 MB` total) inside an isolated Docker worker (≥ `512 MB`–`1 GB` RAM recommended because peak RSS is ~`172 MB` per concurrent job + Node overhead).
   - Point `server/.env` to it via a future configurable `PIPER_SERVICE_URL` adapter while Vercel serves the React SPA and Render runs the core MERN API.
2. **Option 2 — Render Free Web Service Fallback (Honest Graceful Degradation):**
   - If deployed to Render free tier **without** the Linux Piper sidecar, `/api/v1/ai/tts/status` honestly returns `available: false` (`reason: "piper_runtime_not_installed"`), `/api/v1/ai/tts/synthesize` returns `503`, English uses browser TTS, and Telugu displays cleanly as text (never faking Telugu with an English voice).
3. **Option 3 — Official Government Bhashini ULCA API (MeitY):**
   - Free/subsidized developer onboarding at `https://bhashini.gov.in/ulca/user/register` once owner registration is completed.
